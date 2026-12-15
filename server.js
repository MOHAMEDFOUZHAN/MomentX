const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PORT = process.env.PORT || 3001;
const PUBLIC_DIR = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.js': 'application/javascript; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
};

// Only front-end assets may be served. Data, source and config files stay private.
const PUBLIC_EXTENSIONS = new Set([
  '.html', '.css', '.js', '.json',
  '.png', '.jpg', '.jpeg', '.svg', '.webp', '.gif', '.ico',
  '.woff', '.woff2', '.ttf', '.otf',
]);
const BLOCKED_PATHS = new Set(['/vercel.json']);

// Retrieve prioritized network IPv4 addresses (Wi-Fi first)
function getNetworkIps() {
  const interfaces = os.networkInterfaces();
  const list = [];
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        const lower = name.toLowerCase();
        const isVirtual = lower.includes('virtual') || lower.includes('vbox') || lower.includes('vmware') || iface.address.startsWith('192.168.56.');
        const isWifi = lower.includes('wi-fi') || lower.includes('wireless') || lower.includes('wlan');
        list.push({ name, address: iface.address, isVirtual, isWifi });
      }
    }
  }

  // Sort Wi-Fi first, then physical Ethernet, then virtual
  list.sort((a, b) => {
    if (a.isWifi && !b.isWifi) return -1;
    if (!a.isWifi && b.isWifi) return 1;
    if (!a.isVirtual && b.isVirtual) return -1;
    if (a.isVirtual && !b.isVirtual) return 1;
    return 0;
  });

  return list;
}

const server = http.createServer((req, res) => {
  let parsedUrl;
  try {
    parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  } catch (e) {
    res.writeHead(400, { 'Content-Type': 'text/plain' });
    res.end('400 Bad Request');
    return;
  }

  let rawPathname = parsedUrl.pathname;
  let pathname = rawPathname;
  try {
    pathname = decodeURIComponent(rawPathname);
  } catch (e) {
    pathname = rawPathname;
  }

  // Studio Background Removal API (extracted nadermx/backgroundremover Python engine)
  if (pathname === '/api/remove-bg' && req.method === 'POST') {
    const chunks = [];
    let totalBytes = 0;
    const MAX_BODY = 20 * 1024 * 1024;
    let aborted = false;

    req.on('data', (chunk) => {
      totalBytes += chunk.length;
      if (totalBytes > MAX_BODY) {
        aborted = true;
        res.writeHead(413, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'error', message: 'Image too large (max 20MB)' }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      if (aborted) return;
      const bodyStr = Buffer.concat(chunks).toString('utf8');
      const pyScript = path.join(__dirname, 'bg_remover_engine.py');
      const py = spawn('python', [pyScript], { cwd: __dirname });

      let out = '';
      let errOut = '';
      py.stdout.on('data', d => { out += d.toString(); });
      py.stderr.on('data', d => { errOut += d.toString(); });
      py.on('error', (err) => {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ status: 'error', message: err.message }));
      });
      py.on('close', (code) => {
        try {
          const parsed = JSON.parse(out.trim());
          res.writeHead(parsed.status === 'ok' ? 200 : 400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify(parsed));
        } catch (e) {
          res.writeHead(500, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ status: 'error', message: errOut || 'Background removal failed' }));
        }
      });

      py.stdin.write(bodyStr);
      py.stdin.end();
    });
    return;
  }

  // Admin surfaces require the Flask server, which enforces authentication.
  if (['/admin', '/admin.html', '/analytics', '/analytics.html'].includes(pathname)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('403 Forbidden - run "python server.py" for the authenticated admin studio.');
    return;
  }

  // SPA Route Rewrites
  if (pathname.startsWith('/q/') || pathname === '/' || pathname === '/index.html') {
    pathname = '/index.html';
  }

  // Block data, source and config files (this static server has no auth layer).
  const requestedExt = path.extname(pathname).toLowerCase();
  if (!PUBLIC_EXTENSIONS.has(requestedExt) ||
      BLOCKED_PATHS.has(pathname.toLowerCase()) ||
      pathname.startsWith('/.') || pathname.includes('/.')) {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('404 Not Found');
    return;
  }

  let filePath = path.join(PUBLIC_DIR, pathname);
  const resolvedPublicDir = path.resolve(PUBLIC_DIR).toLowerCase();
  const resolvedFilePath = path.resolve(filePath).toLowerCase();

  // Security check: ensure filePath is within PUBLIC_DIR
  if (!resolvedFilePath.startsWith(resolvedPublicDir)) {
    res.writeHead(403, { 'Content-Type': 'text/plain' });
    res.end('403 Forbidden');
    return;
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      // Fallback to index.html ONLY for navigation routes without static extension
      if (!requestedExt || requestedExt === '.html') {
        filePath = path.join(PUBLIC_DIR, 'index.html');
      } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('404 Not Found');
        return;
      }
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (readErr, content) => {
      if (readErr) {
        console.error('Read error:', readErr, filePath);
        res.writeHead(500, { 'Content-Type': 'text/plain' });
        res.end(`500 Internal Server Error: ${readErr.message}`);
        return;
      }

      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'no-cache',
        'Access-Control-Allow-Origin': '*',
      });
      res.end(content);
    });
  });
});

server.listen(PORT, '0.0.0.0', () => {
  const ips = getNetworkIps();
  const primaryIp = ips.length > 0 ? ips[0].address : 'localhost';

  console.log(`\n================================================================`);
  console.log(`🌿 m'POSE (powered by Maple Pro) - Pure HTML/CSS/JS Experience Running`);
  console.log(`================================================================`);
  console.log(`💻 Local Computer:     http://localhost:${PORT}`);
  console.log(`📱 Mobile (Wi-Fi):     http://${primaryIp}:${PORT}`);
  console.log(`----------------------------------------------------------------`);
  console.log(`🌸 Rose Garden Frame:    http://${primaryIp}:${PORT}/q/rose-garden`);
  console.log(`🏭 Factory & Museum:     http://${primaryIp}:${PORT}/q/factory-museum`);
  console.log(`🍃 Emerald & Gold:       http://${primaryIp}:${PORT}/q/emerald-gold`);
  console.log(`☕ Dark Roast Noir:       http://${primaryIp}:${PORT}/q/dark-roast`);
  console.log(`⚙️  Admin Studio:         http://${primaryIp}:${PORT}/admin`);
  console.log(`================================================================`);
  console.log(`📱 TO USE ON YOUR MOBILE PHONE:`);
  console.log(`1. Ensure your phone and PC are connected to the same Wi-Fi.`);
  console.log(`2. Open Safari or Chrome on your phone.`);
  console.log(`3. Type in the address: http://${primaryIp}:${PORT}`);
  console.log(`   (Or open http://localhost:${PORT} on your PC and click "📱 QR" to scan it straight off your monitor!)\n`);
});

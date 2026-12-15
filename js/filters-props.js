/**
 * m'POSE · Photo Filters & Interactive Props/Stickers Registry
 * Pure client-side, high-DPI SVG & Canvas 2D compatible assets.
 */

window.MPOSE_FILTERS = [
  { id: 'none',    label: 'Original',     css: 'none',                                                        swatch: 'linear-gradient(135deg, #e7e2d4, #cbc3b0)' },
  { id: 'golden',  label: 'Golden Hour',  css: 'sepia(0.28) saturate(1.38) brightness(1.06) contrast(1.05)',  swatch: 'linear-gradient(135deg, #f3a65e, #c46a2b)' },
  { id: 'vintage', label: 'Vintage 1920', css: 'sepia(0.52) contrast(0.95) brightness(1.03) saturate(0.82)',  swatch: 'linear-gradient(135deg, #d8c3a5, #8e735b)' },
  { id: 'emerald', label: 'Tea Mist',     css: 'saturate(1.24) hue-rotate(-8deg) contrast(1.08) brightness(1.02)', swatch: 'linear-gradient(135deg, #4b8a64, #1e4d32)' },
  { id: 'noir',    label: 'Studio B&W',   css: 'grayscale(1) contrast(1.24) brightness(1.04)',                swatch: 'linear-gradient(135deg, #555555, #181818)' },
  { id: 'vivid',   label: 'Vivid Pop',    css: 'saturate(1.45) contrast(1.10) brightness(1.03)',              swatch: 'linear-gradient(135deg, #ff7e5f, #feb47b)' },
  { id: 'soft',    label: 'Soft Glow',    css: 'brightness(1.08) contrast(0.92) saturate(1.12)',              swatch: 'linear-gradient(135deg, #f8d9e0, #e6b8c5)' },
  { id: 'chai',    label: 'Masala Chai',  css: 'sepia(0.22) contrast(1.14) saturate(1.28) brightness(0.98)',  swatch: 'linear-gradient(135deg, #b87333, #6b3e1b)' }
];

window.MPOSE_BACKDROPS = [
  { id: 'estate',   label: 'Tea Mist',    css: 'linear-gradient(160deg, #1b4332 0%, #2d6a4f 45%, #74c69d 100%)', colors: ['#1b4332', '#2d6a4f', '#74c69d'] },
  { id: 'sunset',   label: 'Sunset',      css: 'linear-gradient(160deg, #582f0e 0%, #bc6c25 50%, #f4a261 100%)', colors: ['#582f0e', '#bc6c25', '#f4a261'] },
  { id: 'ivory',    label: 'Studio Cream',css: 'linear-gradient(160deg, #f5f0e4 0%, #e6dec8 100%)',              colors: ['#f5f0e4', '#e6dec8'] },
  { id: 'obsidian', label: 'Noir Studio', css: 'linear-gradient(160deg, #121614 0%, #262e29 100%)',              colors: ['#121614', '#262e29'] }
];

// Helper to encode SVG strings into crisp data URLs
function svgToDataUrl(svgString) {
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svgString.trim());
}

window.MPOSE_PROPS = [
  {
    id: 'safari-hat',
    label: 'Explorer Hat',
    category: 'Headwear',
    src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120">
      <ellipse cx="100" cy="84" rx="92" ry="22" fill="#8b6339" stroke="#4a3118" stroke-width="4"/>
      <ellipse cx="100" cy="80" rx="88" ry="18" fill="#a87b4b"/>
      <path d="M46 76 C46 32, 72 22, 100 22 C128 22, 154 32, 154 76 Z" fill="#b88b58" stroke="#4a3118" stroke-width="4"/>
      <path d="M47 64 Q100 76 153 64 L154 74 Q100 86 46 74 Z" fill="#3a5a40" stroke="#223826" stroke-width="2"/>
      <circle cx="100" cy="72" r="5" fill="#d4af37"/>
    </svg>`)
  },
  {
    id: 'crown',
    label: 'Royal Crown',
    category: 'Headwear',
    src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 120">
      <path d="M20 92 L15 32 L58 62 L90 18 L122 62 L165 32 L160 92 Z" fill="#f3c64f" stroke="#8a5a12" stroke-width="5" stroke-linejoin="round"/>
      <rect x="20" y="90" width="140" height="16" rx="6" fill="#d9a426" stroke="#8a5a12" stroke-width="4"/>
      <circle cx="90" cy="18" r="8" fill="#e63946" stroke="#8a5a12" stroke-width="3"/>
      <circle cx="15" cy="32" r="7" fill="#2a9d8f" stroke="#8a5a12" stroke-width="3"/>
      <circle cx="165" cy="32" r="7" fill="#2a9d8f" stroke="#8a5a12" stroke-width="3"/>
      <circle cx="90" cy="98" r="5" fill="#e63946"/>
      <circle cx="55" cy="98" r="4" fill="#ffffff"/>
      <circle cx="125" cy="98" r="4" fill="#ffffff"/>
    </svg>`)
  },
  {
    id: 'tea-garland',
    label: 'Leaf Crown',
    category: 'Headwear',
    src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 100">
      <path d="M25 70 Q100 22 175 70" fill="none" stroke="#3a5a40" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="45" cy="52" rx="16" ry="8" transform="rotate(-35 45 52)" fill="#588157" stroke="#283d27" stroke-width="2"/>
      <ellipse cx="75" cy="40" rx="17" ry="8" transform="rotate(-15 75 40)" fill="#6a994e" stroke="#283d27" stroke-width="2"/>
      <ellipse cx="125" cy="40" rx="17" ry="8" transform="rotate(15 125 40)" fill="#6a994e" stroke="#283d27" stroke-width="2"/>
      <ellipse cx="155" cy="52" rx="16" ry="8" transform="rotate(35 155 52)" fill="#588157" stroke="#283d27" stroke-width="2"/>
      <circle cx="100" cy="34" r="10" fill="#ffb703" stroke="#b5651d" stroke-width="2"/>
      <circle cx="62" cy="46" r="7" fill="#f28482" stroke="#9d4edd" stroke-width="1.5"/>
      <circle cx="138" cy="46" r="7" fill="#f28482" stroke="#9d4edd" stroke-width="1.5"/>
    </svg>`)
  },
  {
    id: 'sunglasses',
    label: 'Cool Shades',
    category: 'Eyewear',
    src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 80">
      <rect x="14" y="16" width="76" height="48" rx="14" fill="#18181b" stroke="#d4af37" stroke-width="5"/>
      <rect x="110" y="16" width="76" height="48" rx="14" fill="#18181b" stroke="#d4af37" stroke-width="5"/>
      <path d="M90 28 Q100 20 110 28" fill="none" stroke="#d4af37" stroke-width="6" stroke-linecap="round"/>
      <line x1="24" y1="26" x2="46" y2="50" stroke="rgba(255,255,255,0.45)" stroke-width="4" stroke-linecap="round"/>
      <line x1="120" y1="26" x2="142" y2="50" stroke="rgba(255,255,255,0.45)" stroke-width="4" stroke-linecap="round"/>
    </svg>`)
  },
  {
    id: 'round-glasses',
    label: 'Vintage Specs',
    category: 'Eyewear',
    src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 80">
      <circle cx="56" cy="40" r="30" fill="rgba(255,245,220,0.22)" stroke="#b8860b" stroke-width="5"/>
      <circle cx="144" cy="40" r="30" fill="rgba(255,245,220,0.22)" stroke="#b8860b" stroke-width="5"/>
      <path d="M86 38 Q100 30 114 38" fill="none" stroke="#b8860b" stroke-width="5"/>
      <line x1="10" y1="36" x2="26" y2="38" stroke="#b8860b" stroke-width="5" stroke-linecap="round"/>
      <line x1="174" y1="38" x2="190" y2="36" stroke="#b8860b" stroke-width="5" stroke-linecap="round"/>
    </svg>`)
  },
  {
    id: 'mustache',
    label: 'Handlebar',
    category: 'Face',
    src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 70">
      <path d="M90 28 C72 10, 42 18, 22 36 C10 46, 8 28, 18 24 C2 28, 4 56, 32 54 C58 52, 78 40, 90 36 C102 40, 122 52, 148 54 C176 56, 178 28, 162 24 C172 28, 170 46, 158 36 C138 18, 108 10, 90 28 Z" fill="#3b2618" stroke="#1f120a" stroke-width="3"/>
    </svg>`)
  },
  {
    id: 'tea-cup',
    label: 'Hot Chai',
    category: 'Nilgiris',
    src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140">
      <path d="M48 32 Q42 20 50 10 M70 28 Q64 16 72 6 M92 32 Q86 20 94 10" fill="none" stroke="#ffffff" stroke-width="4" stroke-linecap="round" opacity="0.85"/>
      <path d="M28 48 L104 48 L96 98 C94 108, 84 114, 66 114 C48 114, 38 108, 36 98 Z" fill="#faf7f0" stroke="#5c4033" stroke-width="4"/>
      <path d="M102 58 C122 58, 122 92, 98 92" fill="none" stroke="#5c4033" stroke-width="5" stroke-linecap="round"/>
      <ellipse cx="66" cy="50" rx="34" ry="7" fill="#c46a2b"/>
      <ellipse cx="66" cy="118" rx="48" ry="8" fill="#e6dec8" stroke="#5c4033" stroke-width="3"/>
    </svg>`)
  },
  {
    id: 'ooty-stamp',
    label: 'Ooty Stamp',
    category: 'Nilgiris',
    src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 150">
      <circle cx="75" cy="75" r="66" fill="rgba(255,252,245,0.9)" stroke="#9e2a2b" stroke-width="5" stroke-dasharray="10 5"/>
      <circle cx="75" cy="75" r="54" fill="none" stroke="#9e2a2b" stroke-width="2"/>
      <text x="75" y="55" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="16" fill="#9e2a2b">NILGIRIS</text>
      <text x="75" y="84" text-anchor="middle" font-family="Georgia,serif" font-weight="bold" font-size="26" fill="#1b4332">OOTY</text>
      <text x="75" y="108" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="11" fill="#9e2a2b">2,240M ELEV.</text>
    </svg>`)
  },
  {
    id: 'sparkles',
    label: 'Sparkles',
    category: 'Fun',
    src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140">
      <path d="M60 12 L70 48 L106 58 L70 68 L60 104 L50 68 L14 58 L50 48 Z" fill="#ffd166" stroke="#c98a18" stroke-width="3" stroke-linejoin="round"/>
      <path d="M110 82 L115 98 L131 103 L115 108 L110 124 L105 108 L89 103 L105 98 Z" fill="#fff3b0" stroke="#c98a18" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="28" cy="108" r="6" fill="#ffd166"/>
    </svg>`)
  },
  {
    id: 'heart-badge',
    label: 'Love Heart',
    category: 'Fun',
    src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 130">
      <path d="M70 116 C70 116, 14 78, 14 42 C14 22, 30 10, 48 10 C59 10, 67 16, 70 24 C73 16, 81 10, 92 10 C110 10, 126 22, 126 42 C126 78, 70 116, 70 116 Z" fill="#e63946" stroke="#ffffff" stroke-width="6"/>
      <path d="M36 32 C32 38, 32 46, 36 52" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="5" stroke-linecap="round"/>
    </svg>`)
  },
  {
    id: 'tea-leaf',
    label: 'Tea Leaves',
    category: 'Nilgiris',
    src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140">
      <path d="M70 120 Q70 70 115 28 C82 28, 52 52, 56 96 Z" fill="#40916c" stroke="#1b4332" stroke-width="4"/>
      <path d="M68 118 Q50 80 20 58 C46 46, 70 62, 70 96 Z" fill="#52b788" stroke="#1b4332" stroke-width="4"/>
      <line x1="70" y1="120" x2="96" y2="48" stroke="#d8f3dc" stroke-width="3" stroke-linecap="round"/>
    </svg>`)
  },
  {
    id: 'compass',
    label: 'Compass',
    category: 'Nilgiris',
    src: svgToDataUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140">
      <circle cx="70" cy="70" r="56" fill="#f5ebe0" stroke="#b08968" stroke-width="8"/>
      <circle cx="70" cy="70" r="46" fill="none" stroke="#7f5539" stroke-width="2"/>
      <polygon points="70,26 82,70 70,64 58,70" fill="#d62828"/>
      <polygon points="70,114 82,70 70,76 58,70" fill="#1d3557"/>
      <circle cx="70" cy="70" r="6" fill="#d4af37" stroke="#5c4033" stroke-width="2"/>
    </svg>`)
  }
];

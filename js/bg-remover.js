/**
 * m'POSE · Studio Background Remover Client
 * Primary Engine: Server-side extracted nadermx/backgroundremover module
 *   (U^2-Net deep saliency + PyMatting closed-form alpha matting) via POST /api/remove-bg.
 * Fallback Engine: Client-side MediaPipe Selfie Segmentation (only if backend unavailable).
 */

(function () {
  let segmenterInstance = null;
  let scriptLoadPromise = null;

  function loadMediaPipeScript() {
    if (window.SelfieSegmentation) return Promise.resolve();
    if (scriptLoadPromise) return scriptLoadPromise;

    scriptLoadPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@0.1/selfie_segmentation.js';
      script.crossOrigin = 'anonymous';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Could not load fallback segmentation library.'));
      document.head.appendChild(script);
    });

    return scriptLoadPromise;
  }

  async function prepareCompactUpload(imageDataUrl, maxDim = 1280) {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.crossOrigin = 'anonymous';
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('Failed to load photo'));
      i.src = imageDataUrl;
    });

    let w = img.naturalWidth || img.width;
    let h = img.naturalHeight || img.height;
    if (w > maxDim || h > maxDim) {
      const ratio = Math.min(maxDim / w, maxDim / h);
      w = Math.round(w * ratio);
      h = Math.round(h * ratio);
    }

    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    return {
      canvas,
      width: w,
      height: h,
      jpegUrl: canvas.toDataURL('image/jpeg', 0.92)
    };
  }

  async function fallbackMediaPipeRemove(prepared) {
    await loadMediaPipeScript();
    if (!segmenterInstance) {
      segmenterInstance = new window.SelfieSegmentation({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@0.1/${file}`
      });
      segmenterInstance.setOptions({ modelSelection: 1, selfieMode: false });
    }

    return new Promise((resolve, reject) => {
      let resolved = false;
      const timeout = setTimeout(() => {
        if (!resolved) reject(new Error('Background removal timed out'));
      }, 20000);

      segmenterInstance.onResults((results) => {
        if (resolved) return;
        resolved = true;
        clearTimeout(timeout);
        try {
          const outCanvas = document.createElement('canvas');
          outCanvas.width = prepared.width;
          outCanvas.height = prepared.height;
          const outCtx = outCanvas.getContext('2d');
          outCtx.drawImage(prepared.canvas, 0, 0);
          outCtx.save();
          outCtx.globalCompositeOperation = 'destination-in';
          if ('filter' in outCtx) outCtx.filter = 'blur(1.5px)';
          outCtx.drawImage(results.segmentationMask, 0, 0, prepared.width, prepared.height);
          outCtx.restore();
          resolve(outCanvas.toDataURL('image/png'));
        } catch (err) {
          reject(err);
        }
      });

      segmenterInstance.send({ image: prepared.canvas }).catch((err) => {
        if (!resolved) {
          resolved = true;
          clearTimeout(timeout);
          reject(err);
        }
      });
    });
  }

  /**
   * Removes background using the studio U^2-Net + PyMatting backend (/api/remove-bg),
   * falling back to on-device MediaPipe only when running without a backend.
   * @param {string} imageDataUrl
   * @returns {Promise<string>} Transparent PNG data URL
   */
  window.removePhotoBackground = async function (imageDataUrl) {
    const prepared = await prepareCompactUpload(imageDataUrl, 1280);

    // 1. Primary: Extracted nadermx/backgroundremover backend (U^2-Net + PyMatting)
    try {
      const response = await fetch('/api/remove-bg', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          image: prepared.jpegUrl,
          alpha_matting: true
        })
      });

      if (response.ok) {
        const result = await response.json();
        if (result && result.status === 'ok' && result.image) {
          return result.image;
        }
      }
    } catch (err) {
      console.warn('Backend /api/remove-bg unavailable, trying client fallback:', err.message);
    }

    // 2. Graceful fallback for pure static hosting without backend
    return fallbackMediaPipeRemove(prepared);
  };
})();

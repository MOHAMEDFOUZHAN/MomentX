/**
 * m'POSE · In-Browser AI Background Remover
 * Lazy-loads Google MediaPipe Selfie Segmentation only when requested by user.
 * Zero server cost, 100% private on-device processing.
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
      script.onerror = () => reject(new Error('Could not load AI segmentation library. Check internet connection.'));
      document.head.appendChild(script);
    });

    return scriptLoadPromise;
  }

  async function getSegmenter() {
    await loadMediaPipeScript();
    if (!segmenterInstance) {
      segmenterInstance = new window.SelfieSegmentation({
        locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation@0.1/${file}`
      });
      segmenterInstance.setOptions({
        modelSelection: 1, // Landscape/general model (faster & accurate for portraits)
        selfieMode: false
      });
    }
    return segmenterInstance;
  }

  /**
   * Removes the background from an image data URL and returns a transparent PNG data URL.
   * @param {string} imageDataUrl
   * @returns {Promise<string>}
   */
  window.removePhotoBackground = async function (imageDataUrl) {
    const segmenter = await getSegmenter();

    // Load source image
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.crossOrigin = 'anonymous';
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('Failed to load photo for background removal'));
      i.src = imageDataUrl;
    });

    // Limit working dimension to 1080px max for fast mobile execution
    const maxDim = 1080;
    let w = img.naturalWidth || img.width;
    let h = img.naturalHeight || img.height;
    if (w > maxDim || h > maxDim) {
      const ratio = Math.min(maxDim / w, maxDim / h);
      w = Math.round(w * ratio);
      h = Math.round(h * ratio);
    }

    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = w;
    srcCanvas.height = h;
    const srcCtx = srcCanvas.getContext('2d');
    srcCtx.drawImage(img, 0, 0, w, h);

    return new Promise((resolve, reject) => {
      let resolved = false;
      const timeout = setTimeout(() => {
        if (!resolved) reject(new Error('Background removal timed out'));
      }, 20000);

      segmenter.onResults((results) => {
        if (resolved) return;
        resolved = true;
        clearTimeout(timeout);

        try {
          const outCanvas = document.createElement('canvas');
          outCanvas.width = w;
          outCanvas.height = h;
          const outCtx = outCanvas.getContext('2d');

          // Draw original image
          outCtx.drawImage(srcCanvas, 0, 0, w, h);

          // Apply feathered mask using destination-in
          outCtx.save();
          outCtx.globalCompositeOperation = 'destination-in';
          if ('filter' in outCtx) {
            outCtx.filter = 'blur(1.5px)';
          }
          outCtx.drawImage(results.segmentationMask, 0, 0, w, h);
          outCtx.restore();

          resolve(outCanvas.toDataURL('image/png'));
        } catch (err) {
          reject(err);
        }
      });

      segmenter.send({ image: srcCanvas }).catch((err) => {
        if (!resolved) {
          resolved = true;
          clearTimeout(timeout);
          reject(err);
        }
      });
    });
  };
})();

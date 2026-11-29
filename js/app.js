/**
 * m'POSE - Main Application Controller
 * Connects UI Flow, Multi-Frame Selection, Camera Capture, Touch Photo Adjuster, and Compositor.
 */

(function () {
  // Application State
  let activeCampaign = resolveCurrentCampaign();
  let currentStep = 'portal'; // 'portal' | 'landing' | 'camera' | 'adjust' | 'compositing' | 'preview'
  let capturedPhoto = null;
  let compositeResult = null;
  let portalFilter = 'all';

  // Adjuster state
  let adjustScale = 1.0;
  let adjustOffsetX = 0;
  let adjustOffsetY = 0;
  let adjustMirrored = false;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let initialOffsetX = 0;
  let initialOffsetY = 0;

  // Studio Editor & Scratch Card state
  let activeFilterId = 'none';
  let placedStickers = [];
  let selectedStickerId = null;
  let bgRemoved = false;
  let activeBackdropId = 'estate';
  let revealedFortuneQuote = '';
  let scratchController = null;

  // Analytics Tracker (logs events to Python/Node backend)
  function trackEvent(eventType) {
    try {
      fetch('/api/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_type: eventType,
          campaign_id: activeCampaign ? activeCampaign.id : 'nilgiri-valley'
        })
      }).catch(() => {});
    } catch (e) {}
  }

  // DOM Elements
  const screenPortal = document.getElementById('screen-portal');
  const screenLanding = document.getElementById('screen-landing');
  const screenCamera = document.getElementById('screen-camera');
  const screenAdjust = document.getElementById('screen-adjust');
  const screenCompositing = document.getElementById('screen-compositing');
  const screenPreview = document.getElementById('screen-preview');
  const screenScratch = document.getElementById('screen-scratch');

  const cameraVideo = document.getElementById('camera-video');
  const cameraFrameOverlayImg = document.getElementById('camera-frame-overlay-img');
  const fileInput = document.getElementById('file-input');
  const cameraErrorBanner = document.getElementById('camera-error-banner');
  const cameraErrorText = document.getElementById('camera-error-text');

  const adjusterImg = document.getElementById('adjuster-img');
  const adjusterStage = document.getElementById('adjuster-stage');
  const adjusterOverlayImg = document.getElementById('adjuster-frame-overlay-img');
  const adjustFrameLabel = document.getElementById('adjust-frame-label');
  const zoomSlider = document.getElementById('zoom-slider');
  const zoomValText = document.getElementById('zoom-val-text');

  const landingTeaserImg = document.getElementById('landing-teaser-frame-img');
  const landingTeaserWindow = document.getElementById('landing-teaser-window');
  const landingFrameCounter = document.getElementById('landing-frame-counter');

  const finalCompositeImg = document.getElementById('final-composite-img');
  const shareModal = document.getElementById('share-modal');
  const qrModal = document.getElementById('qr-modal');
  const flashOverlay = document.getElementById('flash-overlay');

  // Screen Switcher
  function setStep(step) {
    currentStep = step;
    const screens = [screenPortal, screenLanding, screenCamera, screenAdjust, screenCompositing, screenPreview, screenScratch];
    screens.forEach(s => {
      if (s) s.classList.remove('active');
    });

    const target = {
      'portal': screenPortal,
      'landing': screenLanding,
      'camera': screenCamera,
      'adjust': screenAdjust,
      'compositing': screenCompositing,
      'preview': screenPreview,
      'scratch': screenScratch
    }[step];

    if (target) {
      target.classList.add('active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  // Set & Synchronize Active Frame
  function setActiveFrame(frameOrId, options = {}) {
    const frame = typeof frameOrId === 'string' ? getFrameById(frameOrId) : frameOrId;
    if (!frame) return;

    activeCampaign = frame;
    saveSelectedFrameId(frame.id);

    // Update Document & Brand Headers
    document.title = `${frame.name} | Nilgiris Branded Photo Experience`;

    const elements = {
      'brand-client-name': frame.clientName,
      'brand-campaign-title': frame.campaignTitle,
      'brand-tagline': frame.brandTagline,
      'brand-subtitle-badge': `✦ ${frame.campaignSubtitle.toUpperCase()} ✦`,
      'camera-client-label': `${frame.badgeIcon || '✦'} ${frame.name.toUpperCase()}`,
      'preview-title': frame.campaignTitle,
      'caption-text-preview': `${frame.suggestedShareText}\n\n${frame.defaultHashtags.join(' ')}`
    };

    for (const [id, val] of Object.entries(elements)) {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    }

    if (adjustFrameLabel) {
      adjustFrameLabel.textContent = frame.name;
    }

    const ctaLink = document.getElementById('cta-brand-link');
    if (ctaLink) {
      ctaLink.href = frame.ctaUrl;
      const ctaText = document.getElementById('cta-brand-text');
      if (ctaText) ctaText.textContent = frame.ctaText;
    }

    // Update Landing Teaser Frame
    if (landingTeaserImg && frame.frameImage) {
      landingTeaserImg.src = frame.frameImage;
    }

    // Update Live Camera Frame Overlay
    if (cameraFrameOverlayImg && frame.frameImage) {
      cameraFrameOverlayImg.src = frame.frameImage;
    }

    // Update landing teaser window geometry
    if (landingTeaserWindow && frame.template && frame.template.stageAreaPct) {
      const pct = frame.template.stageAreaPct;
      landingTeaserWindow.style.left = `${pct.left}%`;
      landingTeaserWindow.style.top = `${pct.top}%`;
      landingTeaserWindow.style.width = `${pct.width}%`;
      landingTeaserWindow.style.height = `${pct.height}%`;
    }

    const allFrames = getAllFrames();
    const frameIndex = allFrames.findIndex(f => f.id === frame.id);
    if (landingFrameCounter && frameIndex >= 0) {
      landingFrameCounter.textContent = `Frame ${frameIndex + 1} of ${allFrames.length}`;
    }

    // Update Adjuster Stage & Overlay
    if (adjusterOverlayImg && frame.frameImage) {
      adjusterOverlayImg.src = frame.frameImage;
    }
    if (adjusterStage && frame.template && frame.template.stageAreaPct) {
      const pct = frame.template.stageAreaPct;
      adjusterStage.style.left = `${pct.left}%`;
      adjusterStage.style.top = `${pct.top}%`;
      adjusterStage.style.width = `${pct.width}%`;
      adjusterStage.style.height = `${pct.height}%`;
    }

    // Update Active CSS Classes across all selectors
    document.querySelectorAll('[data-frame-id]').forEach(el => {
      const fid = el.getAttribute('data-frame-id');
      const isMatch = (fid === frame.id) || (frame.aliases && frame.aliases.includes(fid));
      el.classList.toggle('active', isMatch);
    });

    // If switching from preview screen, trigger instant high-resolution re-compositing
    if (options.recomputePreview && currentStep === 'preview' && capturedPhoto) {
      runCompositor();
    }
  }

  // Coarse style group for the portal filter row:
  // "Feminine / Aesthetic" -> "Feminine", "Adventure & Rugged" -> "Adventure"
  function frameGroup(frame) {
    return (frame.category || 'Other').split('/')[0].split('&')[0].trim();
  }

  // 1. Portal Frames Grid (respects the active category filter)
  function renderPortalGrid() {
    const portalGrid = document.getElementById('portal-frames-grid');
    if (!portalGrid) return;
    const frames = getAllFrames().filter(f => portalFilter === 'all' || frameGroup(f) === portalFilter);
    portalGrid.innerHTML = frames.map(f => `
      <div class="frame-card ${f.id === activeCampaign.id ? 'active' : ''}" data-frame-id="${f.id}">
        <div class="frame-card-badge">${f.badgeIcon || '✦'} ${f.tag || f.category}</div>
        <div class="frame-card-img-wrap">
          <img src="${f.thumbImage || f.frameImage}" alt="${f.name}" loading="lazy" />
        </div>
        <div class="frame-card-info">
          <h4 class="frame-card-title">${f.name}</h4>
          <p class="frame-card-sub">${f.campaignSubtitle}</p>
        </div>
        <div class="frame-card-actions">
          <button class="card-btn-action card-btn-launch" data-launch-frame="${f.id}" title="Launch ${f.name}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
            <span>Use frame</span>
          </button>
          <button class="card-btn-action card-btn-qr" data-show-qr="${f.id}" title="Scan QR to open on phone">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
            <span>QR</span>
          </button>
        </div>
      </div>
    `).join('');
  }

  // Category filter chips, derived from the frames themselves
  function renderPortalFilters() {
    const wrap = document.getElementById('portal-frame-filters');
    if (!wrap) return;

    const groups = [];
    getAllFrames().forEach(f => {
      const group = frameGroup(f);
      if (group && !groups.includes(group)) groups.push(group);
    });
    if (portalFilter !== 'all' && !groups.includes(portalFilter)) portalFilter = 'all';

    wrap.innerHTML = ['all', ...groups].map(group => `
      <button type="button" class="filter-chip${group === portalFilter ? ' active' : ''}"
              data-portal-filter="${group}" aria-pressed="${group === portalFilter}">
        ${group === 'all' ? 'All frames' : group}
      </button>
    `).join('');
  }

  // Populate Dynamic Multi-Frame Selectors in UI
  function renderAllFrameSelectors() {
    const frames = getAllFrames();

    renderPortalGrid();
    renderPortalFilters();

    // 2. Landing Frame Carousel
    const landingCarousel = document.getElementById('landing-frame-carousel');
    if (landingCarousel) {
      landingCarousel.innerHTML = frames.map(f => `
        <div class="landing-frame-item ${f.id === activeCampaign.id ? 'active' : ''}" data-frame-id="${f.id}" data-select-frame="${f.id}">
          <div class="landing-frame-thumb">
            <img src="${f.thumbImage || f.frameImage}" alt="${f.name}" />
          </div>
          <div class="landing-frame-name">${f.name}</div>
          <div class="landing-frame-tag">${f.badgeIcon || '✦'} ${f.tag || 'Luxury'}</div>
        </div>
      `).join('');
    }

    // 3. Adjuster Frame Switcher Bar
    const adjustBar = document.getElementById('adjust-frame-bar');
    if (adjustBar) {
      adjustBar.innerHTML = frames.map(f => `
        <div class="adjust-frame-pill ${f.id === activeCampaign.id ? 'active' : ''}" data-frame-id="${f.id}" data-select-frame="${f.id}">
          <div class="adjust-frame-pill-thumb">
            <img src="${f.thumbImage || f.frameImage}" alt="${f.name}" />
          </div>
          <span>${f.badgeIcon || '✦'} ${f.name}</span>
        </div>
      `).join('');
    }

    // 4. Preview Screen Quick Re-frame Strip
    const previewStrip = document.getElementById('preview-frame-strip');
    if (previewStrip) {
      previewStrip.innerHTML = frames.map(f => `
        <div class="preview-frame-chip ${f.id === activeCampaign.id ? 'active' : ''}" data-frame-id="${f.id}" data-preview-switch-frame="${f.id}">
          <div class="preview-frame-chip-thumb">
            <img src="${f.thumbImage || f.frameImage}" alt="${f.name}" />
          </div>
          <span>${f.badgeIcon || '✦'} ${f.name}</span>
        </div>
      `).join('');
    }
  }

  // Visual Flash & Haptic Feedback
  function triggerShutterFlash() {
    if (flashOverlay) {
      flashOverlay.classList.add('flashing');
      setTimeout(() => flashOverlay.classList.remove('flashing'), 180);
    }
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      try { navigator.vibrate(40); } catch (e) {}
    }
  }

  // Camera Management
  async function launchCamera() {
    trackEvent('camera_open');
    setStep('camera');
    if (cameraErrorBanner) cameraErrorBanner.style.display = 'none';

    try {
      await cameraController.startStream(cameraVideo);
    } catch (err) {
      console.warn('Camera stream warning:', err.message);
      if (cameraErrorBanner && cameraErrorText) {
        cameraErrorText.textContent = err.message;
        cameraErrorBanner.style.display = 'flex';
      }
    }
  }

  // Helper to build share caption (automatically includes scratched fortune quote if revealed)
  function getDynamicShareText() {
    const baseText = activeCampaign.suggestedShareText || '';
    const tags = (activeCampaign.defaultHashtags || []).join(' ');
    if (revealedFortuneQuote) {
      return `"${revealedFortuneQuote}"\n\n${baseText}\n\n${tags}`.trim();
    }
    return `${baseText}\n\n${tags}`.trim();
  }

  function updateCaptionPreviewWithFortune() {
    const captionPreview = document.getElementById('caption-text-preview');
    if (captionPreview) {
      captionPreview.textContent = getDynamicShareText();
    }
  }

  // Render Studio Filter Swatches
  function renderStudioFilters() {
    const container = document.getElementById('filter-swatch-list');
    if (!container || !window.MPOSE_FILTERS) return;
    container.innerHTML = window.MPOSE_FILTERS.map(f => `
      <button type="button" class="filter-swatch ${f.id === activeFilterId ? 'active' : ''}" data-filter-id="${f.id}">
        <span class="filter-swatch__dot" style="background: ${f.swatch};"></span>
        <span class="filter-swatch__label">${f.label}</span>
      </button>
    `).join('');
  }

  // Render Studio Props
  function renderStudioProps() {
    const container = document.getElementById('prop-picker-list');
    if (!container || !window.MPOSE_PROPS) return;
    container.innerHTML = window.MPOSE_PROPS.map(p => `
      <button type="button" class="prop-item" data-prop-id="${p.id}" title="Add ${p.label}">
        <img src="${p.src}" alt="${p.label}" />
        <span>${p.label}</span>
      </button>
    `).join('');
  }

  // Render Backdrop Swatches for BG Removal
  function renderBackdropSwatches() {
    const container = document.getElementById('backdrop-swatch-list');
    if (!container || !window.MPOSE_BACKDROPS) return;
    container.innerHTML = window.MPOSE_BACKDROPS.map(b => `
      <button type="button" class="backdrop-dot ${b.id === activeBackdropId ? 'active' : ''}" data-backdrop-id="${b.id}" style="background: ${b.css};" title="${b.label}"></button>
    `).join('');
  }

  function applyStageBackdrop() {
    if (!adjusterStage) return;
    if (bgRemoved && window.MPOSE_BACKDROPS) {
      const bd = window.MPOSE_BACKDROPS.find(b => b.id === activeBackdropId);
      adjusterStage.style.background = bd ? bd.css : '#1b4332';
    } else {
      adjusterStage.style.background = '';
    }
  }

  function applyLiveFilterToAdjuster() {
    if (!adjusterImg || !window.MPOSE_FILTERS) return;
    const fObj = window.MPOSE_FILTERS.find(f => f.id === activeFilterId);
    adjusterImg.style.filter = (fObj && fObj.css) ? fObj.css : 'none';
  }

  // Render Placed Stickers inside #adjuster-sticker-layer
  function renderPlacedStickers() {
    const layer = document.getElementById('adjuster-sticker-layer');
    const controls = document.getElementById('sticker-controls');
    if (!layer) return;

    layer.innerHTML = '';
    placedStickers.forEach(st => {
      const el = document.createElement('div');
      el.className = 'placed-sticker' + (st.id === selectedStickerId ? ' selected' : '');
      el.dataset.stickerId = st.id;
      el.style.left = `${st.xPct}%`;
      el.style.top = `${st.yPct}%`;
      el.style.width = `${28 * st.scale}%`;
      el.style.transform = `translate(-50%, -50%) rotate(${st.rotation}deg)`;
      el.innerHTML = `<img src="${st.src}" alt="" />`;

      // Dragging per sticker
      let stDragging = false;
      let startX = 0, startY = 0, initXPct = st.xPct, initYPct = st.yPct;

      const onStart = (cx, cy, e) => {
        if (e) e.stopPropagation();
        selectedStickerId = st.id;
        document.querySelectorAll('.placed-sticker').forEach(node => {
          node.classList.toggle('selected', node.dataset.stickerId === st.id);
        });
        if (controls) controls.style.display = 'flex';
        stDragging = true;
        startX = cx;
        startY = cy;
        initXPct = st.xPct;
        initYPct = st.yPct;
      };

      const onMove = (cx, cy) => {
        if (!stDragging) return;
        const rect = layer.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        st.xPct = Math.max(5, Math.min(95, initXPct + ((cx - startX) / rect.width) * 100));
        st.yPct = Math.max(5, Math.min(95, initYPct + ((cy - startY) / rect.height) * 100));
        el.style.left = `${st.xPct}%`;
        el.style.top = `${st.yPct}%`;
      };

      const onEnd = () => { stDragging = false; };

      el.addEventListener('mousedown', (e) => { e.preventDefault(); onStart(e.clientX, e.clientY, e); });
      window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY));
      window.addEventListener('mouseup', onEnd);

      el.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
          onStart(e.touches[0].clientX, e.touches[0].clientY, e);
        }
      }, { passive: true });
      window.addEventListener('touchmove', (e) => {
        if (stDragging && e.touches.length === 1) {
          onMove(e.touches[0].clientX, e.touches[0].clientY);
        }
      }, { passive: true });
      window.addEventListener('touchend', onEnd);

      layer.appendChild(el);
    });

    if (controls) {
      controls.style.display = selectedStickerId && placedStickers.some(s => s.id === selectedStickerId) ? 'flex' : 'none';
    }
  }

  // Proceed to Adjuster with captured photo
  function setupAdjuster(photo) {
    trackEvent('photo_snap');
    cameraController.stopStream();
    capturedPhoto = photo;
    adjustScale = 1.0;
    adjustOffsetX = 0;
    adjustOffsetY = 0;
    adjustMirrored = photo.mirrored || false;

    // Reset Studio Editor state for fresh photo
    activeFilterId = 'none';
    placedStickers = [];
    selectedStickerId = null;
    bgRemoved = false;
    activeBackdropId = 'estate';

    const toggleBgBtn = document.getElementById('btn-toggle-bg');
    const toggleBgLbl = document.getElementById('btn-toggle-bg-label');
    const backdropPicker = document.getElementById('bg-backdrop-picker');
    const bgHint = document.getElementById('bg-status-hint');
    if (toggleBgBtn) toggleBgBtn.classList.remove('is-active');
    if (toggleBgLbl) toggleBgLbl.textContent = 'Remove BG';
    if (backdropPicker) backdropPicker.style.display = 'none';
    if (bgHint) bgHint.style.display = 'none';

    if (zoomSlider) zoomSlider.value = '1.0';
    if (zoomValText) zoomValText.textContent = '1.0x';

    adjusterImg.src = photo.dataUrl;
    applyLiveFilterToAdjuster();
    applyStageBackdrop();
    renderStudioFilters();
    renderStudioProps();
    renderBackdropSwatches();
    renderPlacedStickers();
    updateAdjusterTransform();
    setStep('adjust');
  }

  // Update Photo Position & Zoom on the adjust screen
  function updateAdjusterTransform() {
    if (!adjusterImg) return;
    const mirrorScale = adjustMirrored ? -1 : 1;
    adjusterImg.style.transform = `translate(${adjustOffsetX}px, ${adjustOffsetY}px) scale(${adjustScale * mirrorScale}, ${adjustScale})`;
  }

  // Initialize / Reset Golden Scratch Card on Preview Screen
  function setupPreviewScratchCard() {
    const canvas = document.getElementById('scratch-card-canvas');
    const quoteEl = document.getElementById('scratch-quote-text');
    const statusBadge = document.getElementById('scratch-status-badge');
    if (!canvas || !window.initScratchCard) return;

    revealedFortuneQuote = '';
    if (statusBadge) statusBadge.textContent = 'Scratch to reveal';

    // Wait a tick for screen-preview layout to compute dimensions
    requestAnimationFrame(() => {
      scratchController = window.initScratchCard(canvas, {
        textEl: quoteEl,
        onReveal: (quote) => {
          revealedFortuneQuote = quote;
          if (statusBadge) statusBadge.textContent = 'Fortune unlocked!';
          updateCaptionPreviewWithFortune();
        }
      });
    });
  }

  // Generate Final 1080x1350 High-Res Composite
  async function runCompositor() {
    setStep('compositing');
    try {
      // Add a slight micro-delay for smooth cinematic feedback
      await new Promise(r => setTimeout(r, 600));

      // Calculate exact scaling from adjuster stage to canvas photo area
      const stageRect = adjusterStage ? adjusterStage.getBoundingClientRect() : { width: 262, height: 242 };
      const stageW = stageRect.width || 262;
      const stageH = stageRect.height || 242;

      const photoArea = (activeCampaign.template && activeCampaign.template.photoArea) || { width: 908, height: 844 };
      const scaleFactorX = photoArea.width / stageW;
      const scaleFactorY = photoArea.height / stageH;

      const adjustedPhoto = {
        ...capturedPhoto,
        scale: adjustScale,
        offsetX: adjustOffsetX * scaleFactorX,
        offsetY: adjustOffsetY * scaleFactorY,
        mirrored: adjustMirrored,
        filterId: activeFilterId,
        bgRemoved: bgRemoved,
        backdropId: activeBackdropId,
        stickers: placedStickers
      };

      compositeResult = await composeBrandedCanvas(adjustedPhoto, activeCampaign);
      finalCompositeImg.src = compositeResult.dataUrl;
      setStep('preview');
      setupPreviewScratchCard();
    } catch (err) {
      console.error('Compositing error:', err);
      alert('Failed to compose photo: ' + err.message);
      setStep('adjust');
    }
  }

  // Setup Touch and Mouse Dragging for Photo Adjuster
  function setupDraggableAdjuster() {
    const dragTarget = document.getElementById('adjuster-frame-wrapper') || adjusterStage;
    if (!dragTarget) return;

    function handleStart(clientX, clientY) {
      isDragging = true;
      dragStartX = clientX;
      dragStartY = clientY;
      initialOffsetX = adjustOffsetX;
      initialOffsetY = adjustOffsetY;
      dragTarget.style.cursor = 'grabbing';
    }

    function handleMove(clientX, clientY) {
      if (!isDragging) return;
      adjustOffsetX = initialOffsetX + (clientX - dragStartX);
      adjustOffsetY = initialOffsetY + (clientY - dragStartY);
      updateAdjusterTransform();
    }

    function handleEnd() {
      isDragging = false;
      dragTarget.style.cursor = 'grab';
    }

    // Mouse events
    dragTarget.addEventListener('mousedown', (e) => {
      e.preventDefault();
      handleStart(e.clientX, e.clientY);
    });

    window.addEventListener('mousemove', (e) => {
      if (isDragging) handleMove(e.clientX, e.clientY);
    });
    window.addEventListener('mouseup', handleEnd);

    // Touch events (mobile)
    dragTarget.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        handleStart(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (isDragging && e.touches.length === 1) {
        handleMove(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    window.addEventListener('touchend', handleEnd);
  }

  // Flash status banner inside share modal
  function showShareStatus(text, duration = 3000) {
    const pill = document.getElementById('share-status-pill');
    if (!pill) return;
    pill.textContent = text;
    pill.style.display = 'block';
    setTimeout(() => {
      pill.style.display = 'none';
    }, duration);
  }

  // Trigger Native System Share Sheet (iOS / Android sheet with all installed apps)
  async function triggerNativeShare() {
    if (!compositeResult || !navigator.share) return false;

    const shareTitle = activeCampaign.campaignTitle || "m'POSE";
    const shareText = getDynamicShareText();

    // 1. Try sharing with the high-res 1080x1350 JPEG file
    if (compositeResult.blob) {
      try {
        const file = new File([compositeResult.blob], `${activeCampaign.id}-photo-1080x1350.jpg`, { type: 'image/jpeg' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: shareTitle,
            text: shareText,
            files: [file]
          });
          return true;
        }
      } catch (err) {
        if (err.name === 'AbortError') return true; // User tapped cancel
        console.warn('Native file share error:', err);
      }
    }

    // 2. Fallback: try sharing text & link
    try {
      await navigator.share({
        title: shareTitle,
        text: shareText,
        url: window.location.href
      });
      return true;
    } catch (err) {
      if (err.name === 'AbortError') return true;
      console.warn('Native text share error:', err);
    }

    return false;
  }

  // Open Share Hub Modal
  function openShareModal() {
    if (shareModal) {
      shareModal.classList.add('active');
    }
  }

  // Native Share Handler (attempts OS sheet or opens App Share Hub)
  async function handleShare() {
    if (!compositeResult) return;
    trackEvent('photo_share');

    // Attempt Native System Share Menu first (works when browser allows it)
    if (navigator.share) {
      const shared = await triggerNativeShare();
      if (shared) return;
    }

    // Otherwise, open the interactive Mobile App Share Hub Modal
    openShareModal();
  }

  // 1-Click Download of High-Res 1080x1350 JPEG
  function downloadPhoto(options = {}) {
    if (!compositeResult || !compositeResult.dataUrl) return;
    if (!options.silent) {
      trackEvent('photo_download');
    }
    const a = document.createElement('a');
    a.href = compositeResult.dataUrl;
    a.download = `${activeCampaign.id}-photo-1080x1350.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  // Mobile Origin Resolver (replaces localhost with actual LAN Wi-Fi IP for phones)
  let cachedMobileOrigin = null;

  async function resolveMobileOrigin() {
    if (cachedMobileOrigin) return cachedMobileOrigin;
    const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
    if (!isLocal) {
      cachedMobileOrigin = window.location.origin;
      return cachedMobileOrigin;
    }
    try {
      const res = await fetch('/api/network-info');
      const data = await res.json();
      if (data && data.mobile_url) {
        cachedMobileOrigin = data.mobile_url;
        return cachedMobileOrigin;
      }
    } catch (e) {}
    // Fallback to detected Wi-Fi IP
    cachedMobileOrigin = `http://10.43.118.113:${window.location.port || '3001'}`;
    return cachedMobileOrigin;
  }

  // Display QR Code Modal for Scanning with Mobile
  async function openQrModal(frameId) {
    const origin = await resolveMobileOrigin();
    const frame = (frameId && frameId !== 'app') ? getFrameById(frameId) : null;
    const qrContainer = document.getElementById('qr-code-display');
    const qrLabel = document.getElementById('qr-modal-title');
    const qrSub = document.getElementById('qr-modal-sub');
    const qrDirectLink = document.getElementById('qr-direct-link');

    let targetUrl;
    if (frame) {
      if (qrLabel) qrLabel.textContent = `${frame.badgeIcon || '✦'} ${frame.name}`;
      if (qrSub) qrSub.textContent = `Scan with your phone to launch the ${frame.name} camera experience!`;
      targetUrl = `${origin}/q/${frame.id}`;
    } else {
      if (qrLabel) qrLabel.textContent = `Open m'POSE Experience`;
      if (qrSub) qrSub.textContent = `Scan with your smartphone camera to operate m'POSE on your phone!`;
      targetUrl = `${origin}/`;
    }

    if (qrDirectLink) {
      qrDirectLink.href = targetUrl;
      qrDirectLink.textContent = targetUrl;
    }

    if (qrContainer && typeof QRCode !== 'undefined') {
      qrContainer.innerHTML = '';
      new QRCode(qrContainer, {
        text: targetUrl,
        width: 220,
        height: 220,
        colorDark: '#081c15',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.H
      });
    }

    if (qrModal) qrModal.classList.add('active');
  }

  // Wire Event Listeners
  function initEvents() {
    // Overall App QR Triggers
    const appQrBtns = ['btn-open-mobile-qr', 'btn-banner-scan-qr', 'btn-landing-phone-qr'];
    appQrBtns.forEach(id => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          if (id === 'btn-landing-phone-qr' && activeCampaign) {
            openQrModal(activeCampaign.id);
          } else {
            openQrModal(null);
          }
        });
      }
    });

    // Portal Launch Buttons
    document.addEventListener('click', (e) => {
      const filterBtn = e.target.closest('[data-portal-filter]');
      if (filterBtn) {
        e.preventDefault();
        portalFilter = filterBtn.getAttribute('data-portal-filter') || 'all';
        renderPortalFilters();
        renderPortalGrid();
        return;
      }

      const launchBtn = e.target.closest('[data-launch-frame]');
      if (launchBtn) {
        e.preventDefault();
        const fId = launchBtn.getAttribute('data-launch-frame');
        setActiveFrame(fId);
        setStep('landing');
        return;
      }

      const qrBtn = e.target.closest('[data-show-qr]');
      if (qrBtn) {
        e.preventDefault();
        const fId = qrBtn.getAttribute('data-show-qr');
        openQrModal(fId);
        return;
      }

      // Frame selection on Landing or Adjuster
      const selectFrameItem = e.target.closest('[data-select-frame]');
      if (selectFrameItem) {
        e.preventDefault();
        const fId = selectFrameItem.getAttribute('data-select-frame');
        setActiveFrame(fId);
        return;
      }

      // Frame quick switch on Preview Screen
      const previewSwitchItem = e.target.closest('[data-preview-switch-frame]');
      if (previewSwitchItem) {
        e.preventDefault();
        const fId = previewSwitchItem.getAttribute('data-preview-switch-frame');
        setActiveFrame(fId, { recomputePreview: true });
        return;
      }
    });

    // Return to Portal Button
    const backToPortalBtn = document.getElementById('btn-back-to-portal');
    if (backToPortalBtn) {
      backToPortalBtn.addEventListener('click', () => {
        setStep('portal');
      });
    }

    // Landing Screen: Start Experience
    const startBtn = document.getElementById('btn-start-camera');
    if (startBtn) {
      startBtn.addEventListener('click', launchCamera);
    }
    if (landingTeaserWindow) {
      landingTeaserWindow.addEventListener('click', launchCamera);
    }

    // Viewfinder: Close / Back to Landing
    const closeCamBtn = document.getElementById('btn-close-camera');
    if (closeCamBtn) {
      closeCamBtn.addEventListener('click', () => {
        cameraController.stopStream();
        setStep('landing');
      });
    }

    // Viewfinder: Flip Front/Back Camera
    const flipCamBtn = document.getElementById('btn-flip-camera');
    if (flipCamBtn) {
      flipCamBtn.addEventListener('click', async () => {
        try {
          await cameraController.toggleFacingMode();
        } catch (e) {
          console.warn('Could not flip camera:', e);
        }
      });
    }

    // Viewfinder: Shutter Button Click
    const shutterBtn = document.getElementById('btn-shutter');
    if (shutterBtn) {
      shutterBtn.addEventListener('click', () => {
        triggerShutterFlash();
        const frame = cameraController.captureFrame();
        if (frame) {
          setupAdjuster(frame);
        } else {
          fileInput?.click();
        }
      });
    }

    // File Upload input & trigger buttons
    document.querySelectorAll('[data-action="upload-photo"]').forEach(btn => {
      btn.addEventListener('click', () => fileInput?.click());
    });

    if (fileInput) {
      fileInput.addEventListener('change', async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        try {
          const photo = await cameraController.loadFromFile(file);
          setupAdjuster(photo);
        } catch (err) {
          alert('Error loading photo: ' + err.message);
        }
        fileInput.value = '';
      });
    }

    // Demo Visitor Portrait Button
    document.querySelectorAll('[data-action="sample-portrait"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sample = cameraController.createSamplePortrait();
        if (sample) setupAdjuster(sample);
      });
    });

    // Adjuster: Zoom Slider
    if (zoomSlider) {
      zoomSlider.addEventListener('input', (e) => {
        adjustScale = parseFloat(e.target.value);
        if (zoomValText) zoomValText.textContent = `${adjustScale.toFixed(1)}x`;
        updateAdjusterTransform();
      });
    }

    // Adjuster: Mirror Flip
    const mirrorBtn = document.getElementById('btn-mirror-photo');
    if (mirrorBtn) {
      mirrorBtn.addEventListener('click', () => {
        adjustMirrored = !adjustMirrored;
        updateAdjusterTransform();
      });
    }

    // Adjuster: Retake Photo
    const retakeBtn = document.getElementById('btn-retake-photo');
    if (retakeBtn) {
      retakeBtn.addEventListener('click', launchCamera);
    }

    // Adjuster: Confirm & Frame
    const confirmBtn = document.getElementById('btn-confirm-adjust');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', runCompositor);
    }

    // Preview: Download HD
    const downloadBtn = document.getElementById('btn-download-hd');
    if (downloadBtn) {
      downloadBtn.addEventListener('click', downloadPhoto);
    }

    // Preview: Share Button
    const shareBtn = document.getElementById('btn-share');
    if (shareBtn) {
      shareBtn.addEventListener('click', handleShare);
    }

    // Preview: Take Another Photo
    const newPhotoBtn = document.getElementById('btn-take-another');
    if (newPhotoBtn) {
      newPhotoBtn.addEventListener('click', launchCamera);
    }

    // Share Modal: Copy Caption
    const copyCaptionBtn = document.getElementById('btn-copy-caption');
    if (copyCaptionBtn) {
      copyCaptionBtn.addEventListener('click', () => {
        const caption = getDynamicShareText();
        navigator.clipboard.writeText(caption).then(() => {
          copyCaptionBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px;"><polyline points="20 6 9 17 4 12"/></svg> <span>Copied!</span>';
          setTimeout(() => {
            copyCaptionBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:14px;height:14px;"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg> <span>Copy</span>';
          }, 2000);
        });
      });
    }

    // QR Modal: Copy Link
    const copyQrLinkBtn = document.getElementById('btn-copy-qr-link');
    if (copyQrLinkBtn) {
      copyQrLinkBtn.addEventListener('click', () => {
        const linkEl = document.getElementById('qr-direct-link');
        const url = linkEl ? linkEl.href : window.location.href;
        navigator.clipboard.writeText(url).then(() => {
          copyQrLinkBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px;"><polyline points="20 6 9 17 4 12"/></svg> <span>Copied to clipboard!</span>';
          setTimeout(() => {
            copyQrLinkBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg> <span>Copy link</span>';
          }, 2000);
        });
      });
    }

    // Share Modal: System Share Sheet Button
    const sysShareBtn = document.getElementById('btn-trigger-system-share');
    if (sysShareBtn) {
      sysShareBtn.addEventListener('click', async () => {
        if (navigator.share) {
          const success = await triggerNativeShare();
          if (success) return;
        }
        showShareStatus('✦ Tap WhatsApp or Instagram below to share directly!');
      });
    }

    // Share Modal: Save Photo to Device
    const modalDlBtn = document.getElementById('btn-modal-download-hd');
    if (modalDlBtn) {
      modalDlBtn.addEventListener('click', () => {
        downloadPhoto();
        showShareStatus('✓ 1080×1350 Photo saved to your device gallery!');
      });
    }

    // Share App 1: WhatsApp
    const waBtn = document.getElementById('share-btn-whatsapp');
    if (waBtn) {
      waBtn.addEventListener('click', (e) => {
        e.preventDefault();
        downloadPhoto({ silent: true });
        const caption = getDynamicShareText();
        navigator.clipboard?.writeText(caption);
        showShareStatus('✓ Photo saved! Opening WhatsApp...');
        const waUrl = `whatsapp://send?text=${encodeURIComponent(caption)}`;
        window.location.href = waUrl;
        setTimeout(() => {
          window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(caption)}`, '_blank');
        }, 1200);
      });
    }

    // Share App 2: Instagram
    const igBtn = document.getElementById('share-btn-instagram');
    if (igBtn) {
      igBtn.addEventListener('click', (e) => {
        e.preventDefault();
        downloadPhoto({ silent: true });
        const caption = getDynamicShareText();
        navigator.clipboard?.writeText(caption);
        showShareStatus('✓ Caption copied & Photo saved! Opening Instagram...');
        window.location.href = 'instagram://app';
        setTimeout(() => {
          window.open('https://www.instagram.com', '_blank');
        }, 1200);
      });
    }

    // Share App 3: Telegram
    const tgBtn = document.getElementById('share-btn-telegram');
    if (tgBtn) {
      tgBtn.addEventListener('click', (e) => {
        e.preventDefault();
        downloadPhoto({ silent: true });
        const caption = getDynamicShareText();
        navigator.clipboard?.writeText(caption);
        showShareStatus('✓ Photo saved! Opening Telegram...');
        window.location.href = `tg://msg?text=${encodeURIComponent(caption)}`;
        setTimeout(() => {
          window.open(`https://t.me/share/url?text=${encodeURIComponent(caption)}`, '_blank');
        }, 1200);
      });
    }

    // Share App 4: Messages / SMS
    const smsBtn = document.getElementById('share-btn-sms');
    if (smsBtn) {
      smsBtn.addEventListener('click', (e) => {
        e.preventDefault();
        downloadPhoto({ silent: true });
        const text = getDynamicShareText();
        showShareStatus('✓ Photo saved! Opening Messages...');
        window.location.href = `sms:?&body=${encodeURIComponent(text)}`;
      });
    }

    // Share App 5: Twitter / X
    const twBtn = document.getElementById('share-btn-twitter');
    if (twBtn) {
      twBtn.addEventListener('click', (e) => {
        e.preventDefault();
        downloadPhoto({ silent: true });
        const text = getDynamicShareText();
        showShareStatus('✓ Opening X / Twitter...');
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
      });
    }

    // Share App 6: Facebook
    const fbBtn = document.getElementById('share-btn-facebook');
    if (fbBtn) {
      fbBtn.addEventListener('click', (e) => {
        e.preventDefault();
        downloadPhoto({ silent: true });
        showShareStatus('✓ Opening Facebook...');
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.origin)}`, '_blank');
      });
    }

    // Modals Close
    document.querySelectorAll('[data-close-modal]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (shareModal) shareModal.classList.remove('active');
        if (qrModal) qrModal.classList.remove('active');
      });
    });

    // Initialize Draggable Adjuster
    setupDraggableAdjuster();

    // Studio Editor: Tab Switching
    document.querySelectorAll('[data-studio-tab]').forEach(tabBtn => {
      tabBtn.addEventListener('click', () => {
        const target = tabBtn.dataset.studioTab;
        document.querySelectorAll('[data-studio-tab]').forEach(b => {
          b.classList.toggle('active', b === tabBtn);
          b.setAttribute('aria-selected', b === tabBtn ? 'true' : 'false');
        });
        document.querySelectorAll('[data-studio-pane]').forEach(pane => {
          pane.classList.toggle('active', pane.dataset.studioPane === target);
        });
      });
    });

    // Studio Editor: Filter Swatch Selection
    const filterListEl = document.getElementById('filter-swatch-list');
    if (filterListEl) {
      filterListEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-filter-id]');
        if (!btn) return;
        activeFilterId = btn.dataset.filterId;
        renderStudioFilters();
        applyLiveFilterToAdjuster();
      });
    }

    // Studio Editor: Add Prop / Sticker
    const propListEl = document.getElementById('prop-picker-list');
    if (propListEl) {
      propListEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-prop-id]');
        if (!btn || !window.MPOSE_PROPS) return;
        const propDef = window.MPOSE_PROPS.find(p => p.id === btn.dataset.propId);
        if (!propDef) return;
        const newId = 'st_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
        placedStickers.push({
          id: newId,
          src: propDef.src,
          xPct: 50 + (Math.random() * 10 - 5),
          yPct: 40 + (Math.random() * 10 - 5),
          scale: 1.0,
          rotation: 0
        });
        selectedStickerId = newId;
        renderPlacedStickers();
      });
    }

    // Studio Editor: Selected Sticker Controls
    const btnSmaller = document.getElementById('btn-sticker-smaller');
    const btnBigger = document.getElementById('btn-sticker-bigger');
    const btnRotate = document.getElementById('btn-sticker-rotate');
    const btnDelete = document.getElementById('btn-sticker-delete');

    if (btnSmaller) {
      btnSmaller.addEventListener('click', () => {
        const st = placedStickers.find(s => s.id === selectedStickerId);
        if (st) { st.scale = Math.max(0.4, +(st.scale - 0.15).toFixed(2)); renderPlacedStickers(); }
      });
    }
    if (btnBigger) {
      btnBigger.addEventListener('click', () => {
        const st = placedStickers.find(s => s.id === selectedStickerId);
        if (st) { st.scale = Math.min(2.6, +(st.scale + 0.15).toFixed(2)); renderPlacedStickers(); }
      });
    }
    if (btnRotate) {
      btnRotate.addEventListener('click', () => {
        const st = placedStickers.find(s => s.id === selectedStickerId);
        if (st) { st.rotation = (st.rotation + 15) % 360; renderPlacedStickers(); }
      });
    }
    if (btnDelete) {
      btnDelete.addEventListener('click', () => {
        placedStickers = placedStickers.filter(s => s.id !== selectedStickerId);
        selectedStickerId = null;
        renderPlacedStickers();
      });
    }

    // Studio Editor: AI Background Removal Toggle
    const toggleBgBtn = document.getElementById('btn-toggle-bg');
    const toggleBgLbl = document.getElementById('btn-toggle-bg-label');
    const backdropPicker = document.getElementById('bg-backdrop-picker');
    const bgHint = document.getElementById('bg-status-hint');

    if (toggleBgBtn) {
      toggleBgBtn.addEventListener('click', async () => {
        if (!capturedPhoto) return;
        if (bgRemoved) {
          bgRemoved = false;
          toggleBgBtn.classList.remove('is-active');
          if (toggleBgLbl) toggleBgLbl.textContent = 'Remove BG';
          if (backdropPicker) backdropPicker.style.display = 'none';
          if (bgHint) bgHint.style.display = 'none';
          adjusterImg.src = capturedPhoto.dataUrl;
          applyStageBackdrop();
          return;
        }

        // Turn ON Background Removal
        if (capturedPhoto.bgRemovedDataUrl) {
          bgRemoved = true;
          toggleBgBtn.classList.add('is-active');
          if (toggleBgLbl) toggleBgLbl.textContent = 'BG Removed ✓';
          if (backdropPicker) backdropPicker.style.display = 'flex';
          adjusterImg.src = capturedPhoto.bgRemovedDataUrl;
          applyStageBackdrop();
          return;
        }

        if (typeof window.removePhotoBackground !== 'function') return;
        try {
          toggleBgBtn.disabled = true;
          if (toggleBgLbl) toggleBgLbl.textContent = 'Cutting out...';
          if (bgHint) {
            bgHint.textContent = 'Cutting out portrait with U²-Net Alpha Matting...';
            bgHint.style.display = 'block';
          }
          const cutoutUrl = await window.removePhotoBackground(capturedPhoto.dataUrl);
          capturedPhoto.bgRemovedDataUrl = cutoutUrl;
          bgRemoved = true;
          toggleBgBtn.classList.add('is-active');
          if (toggleBgLbl) toggleBgLbl.textContent = 'BG Removed ✓';
          if (backdropPicker) backdropPicker.style.display = 'flex';
          if (bgHint) bgHint.style.display = 'none';
          adjusterImg.src = cutoutUrl;
          applyStageBackdrop();
        } catch (err) {
          console.warn('BG removal error:', err);
          if (toggleBgLbl) toggleBgLbl.textContent = 'Remove BG';
          if (bgHint) {
            bgHint.textContent = 'Could not remove background on this device.';
            bgHint.style.display = 'block';
            setTimeout(() => { if (bgHint) bgHint.style.display = 'none'; }, 3500);
          }
        } finally {
          toggleBgBtn.disabled = false;
        }
      });
    }

    // Studio Editor: Backdrop Swatch Selection
    const backdropSwatchesEl = document.getElementById('backdrop-swatch-list');
    if (backdropSwatchesEl) {
      backdropSwatchesEl.addEventListener('click', (e) => {
        const dot = e.target.closest('[data-backdrop-id]');
        if (!dot) return;
        activeBackdropId = dot.dataset.backdropId;
        renderBackdropSwatches();
        applyStageBackdrop();
      });
    }

    // Scratch Card helpers for Standalone + Receiver + Preview modes
    let standaloneController = null;
    let scratchReturnStep = 'portal';

    function showScratchLinkStatus(msg) {
      const el = document.getElementById('scratch-link-status');
      if (!el) return;
      el.textContent = msg;
      el.style.display = 'block';
      setTimeout(() => { el.style.display = 'none'; }, 3500);
    }

    async function buildScratchCardShareUrl(quoteText, senderName) {
      const origin = await resolveMobileOrigin();
      const token = window.encodeScratchCardPayload ? window.encodeScratchCardPayload(quoteText, senderName) : '';
      return token ? `${origin}/?sc=${encodeURIComponent(token)}` : origin;
    }

    function openScratchScreen(mode = 'sender', payload = null, returnTo = 'portal') {
      scratchReturnStep = returnTo;
      setStep('scratch');

      const topBackBtn = document.getElementById('btn-scratch-back');
      const eyebrowEl = document.getElementById('standalone-scratch-eyebrow');
      const titleEl = document.getElementById('standalone-scratch-title');
      const subEl = document.getElementById('standalone-scratch-sub');
      const tagEl = document.getElementById('standalone-scratch-tag');
      const quoteEl = document.getElementById('standalone-scratch-quote');
      const canvasEl = document.getElementById('standalone-scratch-canvas');
      const senderControls = document.getElementById('scratch-sender-controls');
      const receiverControls = document.getElementById('scratch-receiver-controls');
      const receiverMakeOwn = document.getElementById('btn-receiver-make-own');
      const receiverHint = document.getElementById('receiver-reveal-hint');

      if (mode === 'receiver' && payload && payload.quote) {
        // Receiver-only experience: hide back button and photo frames clutter
        if (topBackBtn) topBackBtn.style.visibility = 'hidden';
        if (senderControls) senderControls.style.display = 'none';
        if (receiverControls) receiverControls.style.display = 'block';
        if (receiverMakeOwn) receiverMakeOwn.style.display = 'none';

        const who = payload.from ? payload.from : 'A friend';
        if (eyebrowEl) eyebrowEl.innerHTML = '<span class="dot"></span> Secret Scratch Card For You';
        if (titleEl) titleEl.textContent = `${who} thought of you!`;
        if (subEl) subEl.textContent = 'Rub the golden foil below with your finger to see why they sent you this card.';
        if (tagEl) tagEl.textContent = payload.from ? `From ${payload.from}` : 'Sent To You';
        if (receiverHint) receiverHint.style.display = 'block';

        requestAnimationFrame(() => {
          if (window.initScratchCard && canvasEl) {
            standaloneController = window.initScratchCard(canvasEl, {
              fixedQuote: payload.quote,
              textEl: quoteEl,
              foilTitle: 'SCRATCH TO SEE WHY',
              foilSub: `${who} sent you this secret card`,
              onReveal: () => {
                if (receiverHint) receiverHint.style.display = 'none';
                if (receiverMakeOwn) receiverMakeOwn.style.display = 'inline-flex';
              }
            });
          }
        });
      } else {
        // Sender experience (works standalone with ZERO photos!)
        if (topBackBtn) topBackBtn.style.visibility = 'visible';
        if (senderControls) senderControls.style.display = 'block';
        if (receiverControls) receiverControls.style.display = 'none';

        if (eyebrowEl) eyebrowEl.innerHTML = '<span class="dot"></span> Secret Friend Card';
        if (titleEl) titleEl.textContent = 'Scratch & send to a friend';
        if (subEl) subEl.textContent = 'Rub the gold foil to reveal a funny prompt, then send the scratch card link to that exact friend!';
        if (tagEl) tagEl.textContent = 'Send This Card To A Friend';

        const preloadedQuote = payload && payload.quote ? payload.quote : null;
        requestAnimationFrame(() => {
          if (window.initScratchCard && canvasEl) {
            standaloneController = window.initScratchCard(canvasEl, {
              fixedQuote: preloadedQuote,
              textEl: quoteEl,
              foilTitle: 'SCRATCH WITH YOUR FINGER',
              foilSub: 'Reveal your friend challenge card',
              onReveal: (q) => {
                revealedFortuneQuote = q;
              }
            });
            if (preloadedQuote) {
              standaloneController.reveal();
              revealedFortuneQuote = preloadedQuote;
            }
          }
        });
      }
    }

    // Wire Portal & Landing entry buttons for Standalone Scratch Card (No Photo Required!)
    const btnOpenScratchPortal = document.getElementById('btn-open-scratch-portal');
    if (btnOpenScratchPortal) {
      btnOpenScratchPortal.addEventListener('click', () => openScratchScreen('sender', null, 'portal'));
    }
    const btnOpenScratchLanding = document.getElementById('btn-open-scratch-landing');
    if (btnOpenScratchLanding) {
      btnOpenScratchLanding.addEventListener('click', () => openScratchScreen('sender', null, 'landing'));
    }

    // Standalone Scratch Screen Navigation & Actions
    const btnScratchBack = document.getElementById('btn-scratch-back');
    if (btnScratchBack) {
      btnScratchBack.addEventListener('click', () => setStep(scratchReturnStep || 'portal'));
    }

    const btnStandaloneNew = document.getElementById('btn-standalone-new-card');
    if (btnStandaloneNew) {
      btnStandaloneNew.addEventListener('click', () => {
        if (standaloneController) {
          standaloneController.reset();
        }
      });
    }

    async function sendStandaloneCard(via) {
      if (!standaloneController) return;
      if (!standaloneController.isRevealed()) {
        standaloneController.reveal();
      }
      const quote = standaloneController.getQuote();
      const senderInput = document.getElementById('scratch-sender-name');
      const senderName = senderInput ? senderInput.value.trim() : '';
      const shareUrl = await buildScratchCardShareUrl(quote, senderName);
      const teaserMsg = senderName
        ? `${senderName} scratched a secret m'POSE card and immediately thought of YOU! Scratch it here to see why: ${shareUrl}`
        : `I scratched a secret m'POSE card and immediately thought of YOU! Scratch it here to see why: ${shareUrl}`;

      if (via === 'whatsapp') {
        const waUrl = `whatsapp://send?text=${encodeURIComponent(teaserMsg)}`;
        window.location.href = waUrl;
        setTimeout(() => {
          window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(teaserMsg)}`, '_blank');
        }, 900);
        showScratchLinkStatus('Opening WhatsApp with your scratch card link...');
      } else if (via === 'native') {
        if (navigator.share) {
          try {
            await navigator.share({
              title: "You got a secret m'POSE Scratch Card!",
              text: senderName
                ? `${senderName} scratched a secret card and thought of YOU! Scratch it to see why:`
                : "I scratched a secret card and thought of YOU! Scratch it to see why:",
              url: shareUrl
            });
            return;
          } catch (e) {}
        }
        await navigator.clipboard?.writeText(teaserMsg);
        showScratchLinkStatus('Card link copied! Paste in any chat to send.');
      } else {
        await navigator.clipboard?.writeText(teaserMsg);
        showScratchLinkStatus('✓ Secret scratch card link copied! Send it to your friend.');
      }
    }

    const btnSendCardWa = document.getElementById('btn-send-card-wa');
    if (btnSendCardWa) btnSendCardWa.addEventListener('click', () => sendStandaloneCard('whatsapp'));

    const btnSendCardNative = document.getElementById('btn-send-card-native');
    if (btnSendCardNative) btnSendCardNative.addEventListener('click', () => sendStandaloneCard('native'));

    const btnCopyCardLink = document.getElementById('btn-copy-card-link');
    if (btnCopyCardLink) btnCopyCardLink.addEventListener('click', () => sendStandaloneCard('copy'));

    // Receiver Controls: Make own card or subtly browse portal
    const btnReceiverMakeOwn = document.getElementById('btn-receiver-make-own');
    if (btnReceiverMakeOwn) {
      btnReceiverMakeOwn.addEventListener('click', () => {
        // Clear ?sc= from URL bar cleanly
        try { window.history.replaceState({}, '', '/'); } catch (e) {}
        openScratchScreen('sender', null, 'portal');
      });
    }
    const btnReceiverOpenPortal = document.getElementById('btn-receiver-open-portal');
    if (btnReceiverOpenPortal) {
      btnReceiverOpenPortal.addEventListener('click', () => {
        try { window.history.replaceState({}, '', '/'); } catch (e) {}
        setStep('portal');
      });
    }

    // Preview Screen: Send Scratch Card Link to Friend (opens Standalone Sender with that card ready!)
    const btnShareFortune = document.getElementById('btn-share-fortune');
    if (btnShareFortune) {
      btnShareFortune.addEventListener('click', () => {
        if (scratchController && !scratchController.isRevealed()) {
          scratchController.reveal();
        }
        const quote = scratchController ? scratchController.getQuote() : revealedFortuneQuote;
        openScratchScreen('sender', { quote }, 'preview');
      });
    }

    const btnNewScratch = document.getElementById('btn-new-scratch');
    if (btnNewScratch) {
      btnNewScratch.addEventListener('click', () => {
        if (scratchController) {
          revealedFortuneQuote = '';
          const statusBadge = document.getElementById('scratch-status-badge');
          if (statusBadge) statusBadge.textContent = 'Scratch to reveal';
          scratchController.reset();
        }
      });
    }

    // Expose openers for init() when ?sc= or ?scratch= is in URL
    window._openReceivedScratchCard = (payload) => openScratchScreen('receiver', payload, 'portal');
    window._openSenderScratchCard = () => openScratchScreen('sender', null, 'portal');

    // Secret Admin Access via Brand Crest (Tap 5 times rapidly)
    let crestClicks = 0;
    let crestClickTimer = null;
    const brandCrest = document.querySelector('.brand-crest');
    if (brandCrest) {
      brandCrest.style.cursor = 'pointer';
      brandCrest.addEventListener('click', () => {
        crestClicks++;
        clearTimeout(crestClickTimer);
        crestClickTimer = setTimeout(() => { crestClicks = 0; }, 2000);
        if (crestClicks >= 5) {
          crestClicks = 0;
          window.location.href = 'analytics.html';
        }
      });
    }

    // Secret Admin Access via Keyboard Shortcut (Alt + A)
    window.addEventListener('keydown', (e) => {
      if ((e.altKey && (e.key === 'a' || e.key === 'A')) || (e.ctrlKey && e.shiftKey && (e.key === 'a' || e.key === 'A'))) {
        window.location.href = 'analytics.html';
      }
    });
  }

  // Initialize Application
  function init() {
    trackEvent('page_view');

    // Populate frame selectors
    renderAllFrameSelectors();

    // Set active frame state & theme
    setActiveFrame(activeCampaign);

    initEvents();

    // Check URL routing:
    // 1. ?sc=... -> Receiver-only Scratch Card mode (NO frames shown, ONLY the card!)
    // 2. ?scratch=1 -> Standalone Scratch Card sender mode (no photo needed)
    // 3. /q/... or ?frame=... -> Frame landing screen
    // 4. Default -> Main Portal
    const path = window.location.pathname.toLowerCase();
    const query = new URLSearchParams(window.location.search);

    if (query.has('sc') && window.decodeScratchCardPayload) {
      const payload = window.decodeScratchCardPayload(query.get('sc'));
      if (payload && window._openReceivedScratchCard) {
        window._openReceivedScratchCard(payload);
        return;
      }
    }

    if (query.has('scratch') && window._openSenderScratchCard) {
      window._openSenderScratchCard();
    } else if (path.startsWith('/q/') || query.has('frame') || query.has('q') || query.has('code') || query.has('campaign')) {
      setStep('landing');
    } else {
      setStep('portal');
    }
  }

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

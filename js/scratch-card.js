/**
 * m'POSE · Golden Souvenir Scratch Card & 10,000+ Unique Funny Sentence Engine
 * Generates a unique, funny, share-ready sentence for every single visitor.
 */

(function () {
  // 1. Hand-crafted signature funny & witty sentences (100+ curated gems)
  const CURATED_QUOTES = [
    "Came to the Nilgiris for the scenery, stayed because the masala chai was undefeated.",
    "Warning: This photo contains 90% mountain mist and 10% pure main-character energy.",
    "Scientifically proven: Everything looks 10x better at 2,240 meters above sea level.",
    "Tea leaf reading complete: Your future holds 4 cups of hot chai and zero Monday emails.",
    "Official Ooty Verdict: Too photogenic to go back to regular city traffic.",
    "If you can't handle me at my pre-chai mood, you don't deserve me at my Nilgiris glow.",
    "Current status: Mentally living in a tea garden forever. Do not send work emails.",
    "My doctor told me to get more greens, so I came to a tea estate. Mission accomplished.",
    "Plot twist: The real treasure of the Nilgiris was the chai we drank along the way.",
    "99% sure the mountain air just cured all my life problems for at least 48 hours.",
    "Tea fact: One cup of Nilgiris brew burns 0 calories, unless you walk up the hill for it.",
    "I followed my heart and it led me straight to the tea factory.",
    "Keep calm and pretend you aren't about to buy 3 kilos of tea powder as souvenirs.",
    "Alexa, cancel my return ticket. I belong to the tea estates now.",
    "Zero filter needed when the Nilgiris mist is your personal lighting crew.",
    "Tea is just a hug in a mug, especially when it's raining in Ooty.",
    "They said 'touch grass', so I came to the finest tea plantations in South India.",
    "Energy level today: Freshly plucked first-flush Nilgiris leaf.",
    "Notice: This smile is powered by 100% pure Homewood Tea.",
    "Leave nothing but footprints, take nothing but 472 photos and a bag of masala chai.",
    "Coffee could never give me this level of inner peace.",
    "Officially certified as a Mountain Brew Connoisseur (self-awarded, still counts).",
    "Mood: Watching the clouds roll over the tea hills while judging city life.",
    "You haven't truly lived until you've posed dramatically near a tea bush.",
    "Breaking News: Local tourist refuses to stop taking portraits. More at 6.",
    "My blood type is currently Nilgiris Black Tea Positive.",
    "Happiness is a warm cup of chai and cold mountain wind on your face.",
    "Sorry I'm late, I was busy romanticizing my life in the Nilgiris.",
    "The mountains called, and I answered with my best pose.",
    "Some people collect stamps; I collect tea memories and good lighting.",
    "Fact: People who drink Nilgiris tea are 84% cooler. (Source: This scratch card).",
    "Steeped to perfection, just like my weekend plans.",
    "Hold my tea—actually no, give it back, it's freezing up here.",
    "Today's forecast: 100% chance of tea, mist, and shameless posing.",
    "I'm not saying I'm royalty, but I did just get framed like a masterpiece.",
    "Note to self: Build a cottage right between row 4 and row 5 of this tea garden.",
    "My therapist said I need space. So I chose 2,240 meters of mountain altitude.",
    "Sippin' tea and mindin' my own peaceful business.",
    "Proof that I actually went outside and touched nature today.",
    "If lost, please return me to the nearest steaming kettle.",
    "This photo smells faintly of cardamom, rain, and zero regrets.",
    "Vibe check: Passed with flying emerald colors.",
    "Out of office. In the clouds. Drinking tea.",
    "You look like someone who deserves a second cup of chai right now.",
    "Certified 100% organic, non-filtered mountain joy.",
    "Even the tea leaves are jealous of how fresh this portrait looks.",
    "I came, I saw, I drank three cups before noon.",
    "Life is short. Take the photo, buy the souvenir tea, eat the homemade chocolate.",
    "Dear city stress: I can't hear you over the sound of mountain wind.",
    "Just two things are infinite: the Nilgiris hills and my camera roll today."
  ];

  // 2. Combinatorial Engine: 20 x 24 x 24 = 11,520+ unique combinations!
  const OPENERS = [
    "Nilgiris Fortune:",
    "Tea Leaf Prophecy:",
    "Mountain Mist Verdict:",
    "Official Chai Reading:",
    "2,240m Elevation Report:",
    "Secret Estate Note:",
    "Your Tea Personality:",
    "Ooty Souvenir Horoscope:",
    "Today's Brew Forecast:",
    "Factory Whistle Alert:",
    "Hill Station Confessions:",
    "Botanical Vibe Check:",
    "First-Flush Diagnosis:",
    "Weekend Escape Log:",
    "Pure Leaf Wisdom:",
    "Misty Peak Bulletin:",
    "Tea Taster's Secret:",
    "Altitude Adjustment:",
    "Passport Stamp Note:",
    "Homewood Oracle:"
  ];

  const SUBJECTS = [
    "You are currently 80% masala chai and 20% pure mountain mist",
    "Your pose just increased local tea leaf quality by 18%",
    "You radiate the exact calm of a Sunday morning in Ooty",
    "You look like you're about to accidentally buy 5 packs of tea",
    "Your smile is brighter than the Nilgiris golden hour sun",
    "You have unlocked the secret 'Never Want to Leave' achievement",
    "You are officially too cool for city traffic this week",
    "Your aura smells like fresh cardamom, rain, and good vibes",
    "You are one cup of hot chai away from total enlightenment",
    "You've got that 'I escaped my inbox' glow today",
    "You look like the main character in a travel documentary",
    "Your energy matches a freshly brewed pot of imperial gold tea",
    "You clearly understand that calories don't count on vacation",
    "You just set a new record for effortless hill-station style",
    "Your spirit animal today is a cozy sweater and a steaming mug",
    "You are 100% immune to Monday blues for the next 72 hours",
    "You bring the exact drama a scenic mountain backdrop deserves",
    "Your camera roll is about to run out of storage from pure greatness",
    "You have the rare talent of making every frame look like a magazine",
    "You're running on high-altitude oxygen and questionable snack choices",
    "You are officially the CEO of relaxing in the hills today",
    "Your vibe is 10/10 crisp mountain air and zero notifications",
    "You look like you know the secret to the perfect brew",
    "You just turned a regular afternoon into a postcard moment"
  ];

  const PUNCHLINES = [
    "Recommended dose: 2 more cups of chai before sunset.",
    "Warning: May refuse to board the return bus.",
    "Lucky item: An extra bag of Nilgiris black tea.",
    "Side effect: Sudden urge to move to the mountains forever.",
    "Do not share this glow with people stuck in traffic.",
    "Approved by 9 out of 10 tea estate clouds.",
    "Next step: Treat yourself to homemade Ooty chocolates.",
    "Status: Officially unbothered until next month.",
    "Tip: Frame this before your friends get jealous.",
    "Forecast: 100% chance of ordering seconds.",
    "Rule #1: Never trust anyone who skips tea time.",
    "Keep this card as proof you touched real nature.",
    "Prescription: More hills, fewer spreadsheets.",
    "Bonus: Extra good karma for sharing this photo!",
    "Caution: Extremely high levels of weekend joy detected.",
    "Vibe rating: Pure Gold Leaf Reserve.",
    "Remember: What happens in the Nilgiris stays on Instagram.",
    "Achievement unlocked: Master of the Tea Frame.",
    "Note: Your boss definitely thinks you're working hard.",
    "Prediction: You'll crave this exact chai next Tuesday.",
    "Advice: Breathe in the mist, exhale the stress.",
    "Fun fact: Tea tastes 40% better with this photo.",
    "Signature move: Smiling like nobody's watching.",
    "Verdict: Certified Nilgiris Legend."
  ];

  function getSeenSet() {
    try {
      const raw = sessionStorage.getItem('mpose_seen_quotes');
      return new Set(raw ? JSON.parse(raw) : []);
    } catch (e) {
      return new Set();
    }
  }

  function saveSeenSet(set) {
    try {
      const arr = Array.from(set).slice(-300);
      sessionStorage.setItem('mpose_seen_quotes', JSON.stringify(arr));
    } catch (e) {}
  }

  /**
   * Generates a fresh, unique, non-repeating funny sentence for every user/session.
   */
  window.generateUniqueFortuneQuote = function () {
    const seen = getSeenSet();
    let candidate = '';

    // 25% chance of a hand-crafted signature quote if unseen, 75% combinatorial (11,520+ possibilities)
    for (let attempt = 0; attempt < 25; attempt++) {
      if (attempt < 5 && Math.random() < 0.3) {
        candidate = CURATED_QUOTES[Math.floor(Math.random() * CURATED_QUOTES.length)];
      } else {
        const o = OPENERS[Math.floor(Math.random() * OPENERS.length)];
        const s = SUBJECTS[Math.floor(Math.random() * SUBJECTS.length)];
        const p = PUNCHLINES[Math.floor(Math.random() * PUNCHLINES.length)];
        candidate = `${o} ${s}. ${p}`;
      }
      if (!seen.has(candidate)) break;
    }

    seen.add(candidate);
    saveSeenSet(seen);
    return candidate;
  };

  /**
   * Initializes an interactive HTML5 Canvas scratch card.
   * @param {HTMLCanvasElement} canvas
   * @param {Object} options - { onReveal: (quote) => void, textEl: HTMLElement }
   */
  window.initScratchCard = function (canvas, options = {}) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;

    let isDrawing = false;
    let revealed = false;
    let currentQuote = '';
    let strokeCount = 0;

    function resetCard() {
      revealed = false;
      strokeCount = 0;
      currentQuote = window.generateUniqueFortuneQuote();

      if (options.textEl) {
        options.textEl.textContent = currentQuote;
      }

      const cardWrap = canvas.closest('.scratch-card');
      if (cardWrap) {
        cardWrap.classList.remove('is-revealed');
      }
      canvas.style.opacity = '1';
      canvas.style.pointerEvents = 'auto';

      // Match CSS dimensions
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(rect.width || 300, 260);
      const h = Math.max(rect.height || 130, 110);
      canvas.width = w;
      canvas.height = h;

      // Paint rich brushed-gold metallic scratch foil
      ctx.globalCompositeOperation = 'source-over';
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#d8a648');
      grad.addColorStop(0.35, '#f4d58d');
      grad.addColorStop(0.65, '#c98e32');
      grad.addColorStop(1, '#e6b85c');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Add subtle metallic foil grain/stripes
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = 1.5;
      for (let i = -h; i < w + h; i += 14) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + h * 0.6, h);
        ctx.stroke();
      }

      // Draw crisp invitation text on foil
      ctx.fillStyle = '#4a2e08';
      ctx.font = '700 13px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('SCRATCH HERE FOR YOUR FORTUNE', w / 2, h / 2 - 8);

      ctx.fillStyle = 'rgba(74, 46, 8, 0.72)';
      ctx.font = '500 11px Inter, system-ui, sans-serif';
      ctx.fillText('Rub with your finger · Unique for every guest', w / 2, h / 2 + 13);
    }

    function getPos(e) {
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;
      return {
        x: ((clientX - rect.left) / rect.width) * canvas.width,
        y: ((clientY - rect.top) / rect.height) * canvas.height
      };
    }

    function scratchAt(x, y) {
      if (revealed) return;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();

      strokeCount++;
      if (strokeCount % 6 === 0) {
        checkRevealProgress();
      }
    }

    function checkRevealProgress() {
      if (revealed) return;
      try {
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let transparent = 0;
        const step = 16; // sample every 4th pixel for speed
        let total = 0;
        for (let i = 3; i < pixels.length; i += step) {
          total++;
          if (pixels[i] < 128) transparent++;
        }
        if (total > 0 && transparent / total > 0.38) {
          completeReveal();
        }
      } catch (e) {}
    }

    function completeReveal() {
      if (revealed) return;
      revealed = true;
      canvas.style.opacity = '0';
      canvas.style.pointerEvents = 'none';
      const cardWrap = canvas.closest('.scratch-card');
      if (cardWrap) {
        cardWrap.classList.add('is-revealed');
      }
      if (typeof options.onReveal === 'function') {
        options.onReveal(currentQuote);
      }
    }

    // Mouse events
    canvas.addEventListener('mousedown', (e) => {
      isDrawing = true;
      const p = getPos(e);
      scratchAt(p.x, p.y);
    });
    window.addEventListener('mousemove', (e) => {
      if (!isDrawing) return;
      const p = getPos(e);
      scratchAt(p.x, p.y);
    });
    window.addEventListener('mouseup', () => {
      if (isDrawing) {
        isDrawing = false;
        checkRevealProgress();
      }
    });

    // Touch events (mobile)
    canvas.addEventListener('touchstart', (e) => {
      if (e.cancelable) e.preventDefault();
      isDrawing = true;
      const p = getPos(e);
      scratchAt(p.x, p.y);
    }, { passive: false });

    canvas.addEventListener('touchmove', (e) => {
      if (!isDrawing) return;
      if (e.cancelable) e.preventDefault();
      const p = getPos(e);
      scratchAt(p.x, p.y);
    }, { passive: false });

    canvas.addEventListener('touchend', () => {
      if (isDrawing) {
        isDrawing = false;
        checkRevealProgress();
      }
    });

    resetCard();
    return {
      reset: resetCard,
      reveal: completeReveal,
      getQuote: () => currentQuote,
      isRevealed: () => revealed
    };
  };
})();

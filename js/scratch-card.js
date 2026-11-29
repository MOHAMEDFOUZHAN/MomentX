/**
 * m'POSE · Viral "Send to a Friend" Scratch Card & 18,000+ Unique Sentence Engine
 * Supports both standalone scratching, URL-encoded friend-to-friend cards (?sc=...),
 * and post-photo sharing.
 */

(function () {
  // 1. Hand-crafted signature viral "Share with a friend" cards
  const CURATED_FRIEND_CARDS = [
    "Share this card to the friend who can live without air, but NOT without tea!",
    "Share this card with the friend you want to visit Ooty with next time!",
    "Send this to the friend who says 'one last cup of chai' and ends up drinking four.",
    "Share this with the friend who plans an Ooty trip in the group chat every month and cancels on Friday.",
    "Send this card to the friend who takes 100 photos and still says 'take one more, this angle isn't right'.",
    "Share this to the friend whose entire mood depends on whether they got their morning tea.",
    "Send this to the friend who always owes you a chai treat and pretends to have memory loss.",
    "Share this card with the friend who packs 4 suitcases for a 2-day hill station trip.",
    "Send this to the friend who says 'I am on the way' when they haven't even woken up yet.",
    "Share this with the friend who acts super calm, until someone forgets to order their masala chai.",
    "Send this card to the friend you'd happily get stuck in Ooty traffic with just for the tea stops.",
    "Share this to the friend who finishes half your snacks while claiming they're not hungry.",
    "Send this to the friend who needs 3 cups of tea just to say 'Good morning' properly.",
    "Share this card with the friend you trust with your worst secrets and your best tea spots.",
    "Send this to the friend who complains about the cold in Ooty, then still orders ice cream.",
    "Share this with the friend who turns every normal hangout into a 3-hour therapy + chai session.",
    "Send this card to the friend who is 90% tea, 10% pure drama, and 100% irreplaceable.",
    "Share this to the friend who refuses to take a trip unless there's good food and better chai.",
    "Send this to the friend who steals your jacket the second you enter a hill station.",
    "Share this card with the friend who laughs at serious moments and makes everyone else laugh too.",
    "Send this to the friend who says 'I don't drink much tea' and then finishes the whole flask.",
    "Share this with the friend who still hasn't sent the photos from your last trip together.",
    "Send this card to the friend who deserves an all-expenses-paid tea break in the Nilgiris right now.",
    "Share this to the friend who gives PhD-level life advice over a ₹15 cup of roadside chai.",
    "Send this with zero context to the friend who makes every boring day feel like a mini vacation.",
    "Send this to the friend who checks tea prices first and sightseeing spots second.",
    "Share this card with the friend who can fall asleep anywhere—except when fresh tea is brewing.",
    "Send this to the friend who buys 5 kg of tea powder and homemade chocolates for 'relatives' and eats it all.",
    "Share this with the friend who always picks the window seat and falls asleep in 10 minutes.",
    "Send this card to your certified partner-in-crime for the next misty Nilgiris road trip!",
    "Send this to the friend who is physically at work today, but mentally sipping hot tea in Ooty.",
    "Share this with the friend who gets unreasonably excited when it rains because 'weather demands chai'.",
    "Send this card to the friend who keeps saying 'next weekend pakka' for the past 2 years.",
    "Share this to the friend who poses for 20 minutes like a movie star in front of every scenic view.",
    "Send this to the friend who judges a restaurant purely by how strong their tea is.",
    "Share this card with the friend who always carries emergency snacks like a survival expert.",
    "Send this to the friend who would trade their Wi-Fi password before trading their evening chai.",
    "Share this with the friend whose laugh is louder than the Nilgiri mountain wind.",
    "Send this card to the friend you want beside you on a cold morning with two hot cups of tea.",
    "Send this to the friend who gets lost even with Google Maps open, yet still insists they know a shortcut.",
    "Share this with the friend who says 'just 5 minutes' and takes 45 minutes to get ready.",
    "Send this card to the friend who brings good vibes, bad jokes, and unlimited tea energy.",
    "Share this to the friend who stops at every viewpoint just to yell 'look at the mist!'",
    "Send this with love to the friend who makes even a ₹20 tea stall feel like a 5-star cafe.",
    "Share this card to the friend who is one rainy evening away from booking spontaneous Ooty tickets."
  ];

  // 2A. Group A Combinatorial Engine: 16 x 45 x 20 = 14,400 unique friend-trait prompts
  const A_STARTERS = [
    "Share this card with the friend who",
    "Send this secret card to the friend who",
    "Forward this right now to the friend who",
    "This card is 100% meant for the friend who",
    "Send this to your favorite person who",
    "Tag or send this to the bestie who",
    "Drop this in the chat of the friend who",
    "Share this with that one legend who",
    "Send this card to the tea lover who",
    "Pass this golden card to the friend who",
    "Only send this to the friend who",
    "Send this with zero explanation to the friend who",
    "This surprise card belongs to the friend who",
    "Share this card to the dramatic friend who",
    "Send this to your travel buddy who",
    "Send this instantly to the friend who"
  ];

  const A_HABITS = [
    "can live without air, but definitely NOT without tea",
    "needs two cups of masala chai before their brain turns on",
    "says 'let's do an Ooty trip' every month and cancels at the last minute",
    "finishes your fries while swearing they aren't hungry",
    "takes 78 selfies just to post one picture two weeks later",
    "cannot walk past a tea stall without stopping 'just for a small cup'",
    "owes you a tea treat from 2024 and keeps pretending they forgot",
    "treats cold mountain mist like an excuse to drink 6 cups of chai a day",
    "says 'I'm 5 minutes away' while still wearing pajamas at home",
    "carries half a pharmacy and 4 packs of biscuits in their travel bag",
    "talks about quitting caffeine and then orders a double strong tea",
    "makes every group trip 10x funnier just by showing up",
    "turns a simple 10-minute tea break into a 2-hour life-story session",
    "claims they hate posing, then spends 15 minutes picking their best angle",
    "gets more excited about roadside bhajji and chai than luxury hotels",
    "insists on taking a 'shortcut' that adds 45 minutes to the trip",
    "buys Ooty homemade chocolate 'for family' and finishes it before reaching home",
    "checks the weather app every time it drizzles just to demand hot chai",
    "always forgets their charger, wallet, or jacket on every single outing",
    "judges every city in the world solely by the taste of its tea",
    "starts packing 3 days early for a trip that hasn't even been confirmed",
    "cannot keep a straight face whenever the camera shutter clicks",
    "orders the exact same tea every day yet acts like it's a Michelin tasting",
    "promises to split the bill and mysteriously disappears near the counter",
    "gets lost inside a tea museum while looking for the souvenir shop",
    "stays awake at 2 AM just to share random reels and plan impossible trips",
    "needs a hot cup of tea in 40°C summer AND 10°C winter",
    "gives dramatic movie-level advice the moment they hold a tea cup",
    "always takes the window seat and sleeps through the entire scenic view",
    "says 'no budget issues' on Monday and 'I'm broke' on Friday",
    "steals your hoodie within 5 minutes of reaching a cold hill station",
    "makes you laugh so hard you almost spill your hot chai",
    "treats every mountain viewpoint like a personal photoshoot studio",
    "refuses to function until someone hands them a steaming glass of tea",
    "still owes everyone photos from the last road trip",
    "acts like a strict tour guide despite visiting the place for the first time",
    "would cancel a meeting just because 'the tea weather is too good today'",
    "always asks 'is there good chai there?' before agreeing to any plan",
    "collects souvenir fridge magnets and 500 blurry landscape shots",
    "starts singing old road-trip songs the moment the hills begin",
    "gets suspiciously quiet whenever good food arrives on the table",
    "can smell freshly brewed cardamom tea from three streets away",
    "says 'one cup won't hurt' at 11 PM before not sleeping all night",
    "deserves an award for surviving daily stress purely on chai power",
    "turns every random coffee-shop meetup into an unforgettable memory"
  ];

  const A_CLOSERS = [
    "— no excuses, they owe you a chai now!",
    "— tell them the next Ooty trip is officially on them!",
    "— make them scratch it and watch their reaction!",
    "— remind them it's their turn to pay the tea bill!",
    "— because we all know it's 100% true!",
    "— if they smile, they have to plan the next getaway!",
    "— valid for 1 free cup of tea from you (terms & conditions apply!).",
    "— screenshot their reply when they open this!",
    "— tell them not to deny it!",
    "— honestly, they probably have a cup in their hand right now.",
    "— demand a hill-station road trip immediately!",
    "— no refunds, no arguments, pure facts!",
    "— challenge them to send one back to someone else!",
    "— it's legally binding once scratched!",
    "— send them a tea emoji right after this!",
    "— time to book those Nilgiris tickets together!",
    "— they know who they are!",
    "— consider this your official trip invitation!",
    "— don't let them escape without replying!",
    "— bonus points if they're drinking tea right now!"
  ];

  // 2B. Group B Combinatorial Engine: 10 x 25 x 15 = 3,750 unique trip/invitation prompts
  const B_STARTERS = [
    "Share this card to the friend you want to",
    "Send this to the special person you want to",
    "Pass this golden card to someone you must",
    "Forward this to the buddy you're ready to",
    "Send this right now to the friend you'd love to",
    "Drop this in the chat of the friend you'd",
    "This card goes to the exact friend you want to",
    "Send this challenge to the friend you need to",
    "Share this invitation card with the friend you want to",
    "Give this secret card to the person you'd"
  ];

  const B_PLANS = [
    "visit Ooty and the Nilgiris tea gardens with next time",
    "drink 5 cups of hot masala chai with in the pouring rain",
    "take a spontaneous midnight road trip to the mountains with",
    "get lost in misty tea estates and click 200 silly photos with",
    "share a giant plate of hot snacks and piping hot chai with",
    "sit on a cold balcony watching the clouds roll over the hills with",
    "explore a vintage tea factory and taste fresh brews with",
    "escape boring Monday emails and disappear to the hills with",
    "argue about who pays for the chai bill in a cute hill cafe with",
    "watch the golden sunrise over the Nilgiris valley with",
    "take an unforgettable toy-train ride through the mist with",
    "taste 10 different specialty teas and buy way too many souvenirs with",
    "laugh at terrible jokes over a warm cup of cardamom tea with",
    "go on a cozy winter getaway without checking work phones with",
    "recreate iconic travel photos in front of the green tea slopes with",
    "split the last samosa and two cutting chais at a roadside stall with",
    "do absolutely nothing except sip tea and stare at mountains with",
    "spend an entire weekend hunting for the best chai spot with",
    "pack zero plans and maximum good vibes for a hill trip with",
    "celebrate good news (or survive a bad week) over hot tea with",
    "take the scenic route up the 36 hairpin bends of Ooty with",
    "enjoy fresh homemade chocolates and steaming tea pots with",
    "turn a regular Sunday into a mountain memory with",
    "sit by a bonfire sipping ginger tea under the stars with",
    "build a bucket list of hill stations to conquer together with"
  ];

  const B_CLOSERS = [
    "— if they scratch this, they can't say no!",
    "— tell them to pack their bags this weekend!",
    "— send this now and start picking dates!",
    "— they officially owe you this trip!",
    "— the mountains (and the tea) are calling both of you!",
    "— no flaking allowed once this card is scratched!",
    "— your next adventure starts with this link!",
    "— reply 'CHAI' if you're in!",
    "— seriously, stop waiting for 'next month'!",
    "— share it before they make another excuse!",
    "— tag them and lock in the plan today!",
    "— first cup of tea is on whoever sent this card!",
    "— consider this an official Nilgiris summons!",
    "— don't leave them out of the next memory!",
    "— pass the vibe check and send it!"
  ];

  function getSeenSet() {
    try {
      const raw = sessionStorage.getItem('mpose_seen_friend_cards');
      return new Set(raw ? JSON.parse(raw) : []);
    } catch (e) {
      return new Set();
    }
  }

  function saveSeenSet(set) {
    try {
      const arr = Array.from(set).slice(-400);
      sessionStorage.setItem('mpose_seen_friend_cards', JSON.stringify(arr));
    } catch (e) {}
  }

  /**
   * Generates a fresh, unique, non-repeating "Share to a friend" sentence (18,000+ combinations).
   */
  window.generateUniqueFortuneQuote = function () {
    const seen = getSeenSet();
    let candidate = '';

    for (let attempt = 0; attempt < 30; attempt++) {
      const roll = Math.random();
      if (attempt < 5 && roll < 0.25) {
        candidate = CURATED_FRIEND_CARDS[Math.floor(Math.random() * CURATED_FRIEND_CARDS.length)];
      } else if (roll < 0.72) {
        const s = A_STARTERS[Math.floor(Math.random() * A_STARTERS.length)];
        const h = A_HABITS[Math.floor(Math.random() * A_HABITS.length)];
        const c = A_CLOSERS[Math.floor(Math.random() * A_CLOSERS.length)];
        candidate = `${s} ${h} ${c}`;
      } else {
        const s = B_STARTERS[Math.floor(Math.random() * B_STARTERS.length)];
        const p = B_PLANS[Math.floor(Math.random() * B_PLANS.length)];
        const c = B_CLOSERS[Math.floor(Math.random() * B_CLOSERS.length)];
        candidate = `${s} ${p} ${c}`;
      }
      if (!seen.has(candidate)) break;
    }

    seen.add(candidate);
    saveSeenSet(seen);
    return candidate;
  };

  /**
   * Encode card payload into URL-safe Base64 (?sc=...) so receiver gets the exact card ONLY.
   */
  window.encodeScratchCardPayload = function (quote, senderName) {
    try {
      const payload = JSON.stringify({
        q: String(quote || ''),
        f: String(senderName || '').trim().slice(0, 32)
      });
      const utf8Bytes = new TextEncoder().encode(payload);
      let bin = '';
      utf8Bytes.forEach(b => { bin += String.fromCharCode(b); });
      return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    } catch (e) {
      return '';
    }
  };

  /**
   * Decode card payload from URL (?sc=...).
   */
  window.decodeScratchCardPayload = function (token) {
    try {
      let b64 = String(token || '').replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      const bin = atob(b64);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const jsonStr = new TextDecoder().decode(bytes);
      const parsed = JSON.parse(jsonStr);
      if (parsed && typeof parsed.q === 'string' && parsed.q.length > 0) {
        return { quote: parsed.q, from: parsed.f || '' };
      }
      return null;
    } catch (e) {
      return null;
    }
  };

  /**
   * Initializes an interactive HTML5 Canvas scratch card.
   * @param {HTMLCanvasElement} canvas
   * @param {Object} options - { onReveal: (quote) => void, textEl: HTMLElement, fixedQuote?: string, foilTitle?: string, foilSub?: string }
   */
  window.initScratchCard = function (canvas, options = {}) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return null;

    let isDrawing = false;
    let revealed = false;
    let currentQuote = '';
    let strokeCount = 0;

    function resetCard(overrideQuote) {
      revealed = false;
      strokeCount = 0;
      currentQuote = overrideQuote || options.fixedQuote || window.generateUniqueFortuneQuote();

      if (options.textEl) {
        options.textEl.textContent = currentQuote;
      }

      const cardWrap = canvas.closest('.scratch-card');
      if (cardWrap) {
        cardWrap.classList.remove('is-revealed');
      }
      canvas.style.opacity = '1';
      canvas.style.pointerEvents = 'auto';

      const rect = canvas.getBoundingClientRect();
      const w = Math.max(rect.width || 320, 260);
      const h = Math.max(rect.height || 165, 130);
      canvas.width = w;
      canvas.height = h;

      // Paint rich brushed-gold metallic scratch foil
      ctx.globalCompositeOperation = 'source-over';
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#d8a648');
      grad.addColorStop(0.35, '#f5d78e');
      grad.addColorStop(0.65, '#c78c2e');
      grad.addColorStop(1, '#e8ba5d');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Metallic foil stripes
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
      ctx.lineWidth = 1.5;
      for (let i = -h; i < w + h; i += 14) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + h * 0.6, h);
        ctx.stroke();
      }

      // Foil border ring
      ctx.strokeStyle = 'rgba(92, 56, 10, 0.22)';
      ctx.lineWidth = 2;
      ctx.strokeRect(8, 8, w - 16, h - 16);

      const title = options.foilTitle || 'SCRATCH WITH YOUR FINGER';
      const sub = options.foilSub || 'Reveal the secret friend card inside';

      ctx.fillStyle = '#4a2e08';
      ctx.font = '700 14px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(title, w / 2, h / 2 - 10);

      ctx.fillStyle = 'rgba(74, 46, 8, 0.78)';
      ctx.font = '500 11.5px Inter, system-ui, sans-serif';
      ctx.fillText(sub, w / 2, h / 2 + 12);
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
      ctx.arc(x, y, 24, 0, Math.PI * 2);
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
        const step = 16;
        let total = 0;
        for (let i = 3; i < pixels.length; i += step) {
          total++;
          if (pixels[i] < 128) transparent++;
        }
        if (total > 0 && transparent / total > 0.36) {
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
      reset: (newQuote) => resetCard(newQuote),
      reveal: completeReveal,
      getQuote: () => currentQuote,
      isRevealed: () => revealed
    };
  };
})();

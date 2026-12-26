/* ==========================================================================
   Happy New Year 2027 — Interactive Twilight Experience
   ========================================================================== */

(() => {
  'use strict';

  /* ---------- 1. Personalization from URL params (safe textContent) ---------- */
  const params = new URLSearchParams(window.location.search);
  const sanitize = (str, max = 260) => (str || '').trim().slice(0, max);

  let recipient = sanitize(params.get('to'), 40);
  let sender = sanitize(params.get('from'), 40);
  let customNote = sanitize(params.get('note'), 260);

  const heroForEl = document.getElementById('hero-for');
  const salutationEl = document.getElementById('letter-salutation');
  const signatureEl = document.getElementById('letter-signature');
  const letterBodyEl = document.getElementById('letter-body');
  const envelopeSubEl = document.getElementById('envelope-sub');

  function applyPersonalization() {
    if (recipient) {
      document.title = `Happy New Year 2027, ${recipient} ✨`;
      heroForEl.textContent = `For you, ${recipient} ✨`;
      salutationEl.textContent = `Dearest ${recipient},`;
      envelopeSubEl.textContent = `Sealed just for ${recipient}`;
    } else {
      document.title = 'Happy New Year 2027 ✨';
      heroForEl.textContent = 'Made with love for you';
      salutationEl.textContent = 'My dearest friend,';
      envelopeSubEl.textContent = 'A personal wish for 2027';
    }

    if (sender) {
      signatureEl.textContent = `${sender} ♥`;
    } else {
      signatureEl.textContent = 'Always cheering for you ♥';
    }

    const existingCustom = document.getElementById('custom-note-paragraph');
    if (existingCustom) existingCustom.remove();

    if (customNote) {
      const p = document.createElement('p');
      p.id = 'custom-note-paragraph';
      p.style.fontStyle = 'italic';
      p.style.borderLeft = '3px solid #c93d47';
      p.style.paddingLeft = '14px';
      p.textContent = `“${customNote}”`;
      letterBodyEl.appendChild(p);
    }
  }

  applyPersonalization();

  /* ---------- 2. Procedural Pine Tree Silhouettes (matches reference art) ---------- */
  function buildPineForest() {
    const farGroup = document.getElementById('trees-far');
    const midGroup = document.getElementById('trees-mid');
    const foreGroup = document.getElementById('trees-fore');
    if (!farGroup || !midGroup || !foreGroup) return;

    const svgNS = 'http://www.w3.org/2000/svg';
    const addTree = (group, cx, baseY, width, height, fill, opacity = 1) => {
      const poly = document.createElementNS(svgNS, 'polygon');
      const half = width / 2;
      poly.setAttribute('points', `${cx},${baseY - height} ${cx - half},${baseY} ${cx + half},${baseY}`);
      poly.setAttribute('fill', fill);
      if (opacity < 1) poly.setAttribute('opacity', String(opacity));
      group.appendChild(poly);
    };

    // Distant ridge pines
    const farPines = [
      [510, 390, 26, 95], [545, 398, 22, 78], [580, 405, 28, 108], [618, 412, 24, 82],
      [655, 418, 22, 72], [790, 406, 26, 86], [835, 398, 30, 105], [880, 392, 26, 88],
      [930, 385, 32, 118], [978, 378, 28, 96], [1025, 375, 24, 80], [1072, 372, 32, 112],
      [1116, 368, 26, 92]
    ];
    farPines.forEach(([x, y, w, h]) => addTree(farGroup, x, y, w, h, '#3a334b', 0.85));

    // Left dense dark slope pine ridge
    for (let x = 20; x <= 620; x += 24) {
      const slopeY = 285 + (x / 650) * 230;
      const h = 88 + Math.sin(x * 0.13) * 44 + ((x * 7) % 38);
      const w = 26 + ((x * 3) % 18);
      addTree(midGroup, x, slopeY + 18, w, h, '#141223');
    }

    // Right dense dark slope pine ridge
    for (let x = 760; x <= 1430; x += 28) {
      const slopeY = 510 - ((x - 720) / 720) * 165;
      const h = 82 + Math.cos(x * 0.11) * 42 + ((x * 11) % 36);
      const w = 28 + ((x * 5) % 18);
      addTree(midGroup, x, slopeY + 24, w, h, '#262138');
    }

    // Tall signature framing cones (foreground) matching the uploaded illustration
    const foreLeft = [
      [110, 480, 74, 210, '#36344a'],
      [215, 505, 62, 185, '#46435a'],
      [68, 430, 56, 165, '#19172a']
    ];
    const foreRight = [
      [1135, 515, 86, 235, '#4d4a61'],
      [1265, 488, 72, 196, '#3f3b52'],
      [1355, 470, 68, 182, '#4a465d']
    ];
    [...foreLeft, ...foreRight].forEach(([x, y, w, h, color]) => {
      addTree(foreGroup, x, y, w, h, color, 0.9);
    });
  }

  buildPineForest();

  /* ---------- 3. Live Countdown to January 1, 2027 ---------- */
  const TARGET_YEAR = 2027;
  const targetDate = new Date(TARGET_YEAR, 0, 1, 0, 0, 0, 0);

  const cdDays = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMinutes = document.getElementById('cd-minutes');
  const cdSeconds = document.getElementById('cd-seconds');
  const unitDays = document.getElementById('unit-days');
  const midnightBanner = document.getElementById('midnight-banner');
  const tzNote = document.getElementById('tz-note');

  let previewingMidnight = false;
  let celebrated = false;

  try {
    const tzName = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tzName) {
      tzNote.textContent = `Counting down to midnight · ${tzName.replace(/_/g, ' ')}`;
    }
  } catch {
    /* keep default text */
  }

  const pad = (n) => String(Math.max(0, n)).padStart(2, '0');

  function updateCountdown() {
    if (previewingMidnight) {
      cdDays.textContent = '00';
      cdHours.textContent = '00';
      cdMinutes.textContent = '00';
      cdSeconds.textContent = '00';
      midnightBanner.hidden = false;
      return;
    }

    const now = Date.now();
    const diff = targetDate.getTime() - now;

    if (diff <= 0) {
      cdDays.textContent = '00';
      cdHours.textContent = '00';
      cdMinutes.textContent = '00';
      cdSeconds.textContent = '00';
      midnightBanner.hidden = false;
      tzNote.textContent = 'Happy New Year 2027! 🎉';
      if (!celebrated) {
        celebrated = true;
        launchFireworkSalvo(7);
      }
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    unitDays.hidden = days === 0;
    cdDays.textContent = pad(days);
    cdHours.textContent = pad(hours);
    cdMinutes.textContent = pad(minutes);
    cdSeconds.textContent = pad(seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ---------- 4. Gentle Web Audio Chimes (user opt-in only) ---------- */
  let audioCtx = null;
  let audioEnabled = false;
  let chimeTimer = null;

  const audioBtn = document.getElementById('toggle-audio');
  const audioLabel = document.getElementById('audio-label');

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playNote(freq, delay = 0, duration = 1.8, volume = 0.05) {
    if (!audioEnabled) return;
    const ctx = ensureAudio();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  function playSparkleChime() {
    playNote(523.25, 0.0, 1.2, 0.045);
    playNote(659.25, 0.08, 1.3, 0.04);
    playNote(783.99, 0.16, 1.5, 0.038);
    playNote(1046.5, 0.25, 1.9, 0.032);
  }

  function startMusicBoxLoop() {
    const chords = [
      [261.63, 329.63, 392.0, 523.25],
      [220.0, 261.63, 329.63, 440.0],
      [174.61, 220.0, 261.63, 349.23],
      [196.0, 246.94, 293.66, 392.0]
    ];
    let idx = 0;
    const tick = () => {
      if (!audioEnabled) return;
      const chord = chords[idx % chords.length];
      chord.forEach((f, i) => playNote(f, i * 0.42, 2.6, 0.024));
      idx += 1;
    };
    tick();
    chimeTimer = setInterval(tick, 3200);
  }

  audioBtn.addEventListener('click', () => {
    audioEnabled = !audioEnabled;
    if (audioEnabled) {
      ensureAudio();
      audioLabel.textContent = 'Sound on';
      startMusicBoxLoop();
    } else {
      audioLabel.textContent = 'Sound off';
      if (chimeTimer) {
        clearInterval(chimeTimer);
        chimeTimer = null;
      }
    }
  });

  /* ---------- 5. Twilight Sky Canvas (Stars, Snow & Interactive Fireworks) ---------- */
  const canvas = document.getElementById('sky-canvas');
  const ctx = canvas.getContext('2d');
  const heroEl = document.getElementById('hero');
  const motionBtn = document.getElementById('toggle-motion');
  const motionIcon = document.getElementById('motion-icon');
  const motionLabel = document.getElementById('motion-label');

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let motionPaused = prefersReducedMotion;

  function syncMotionButton() {
    motionIcon.textContent = motionPaused ? '▶' : '⏸';
    motionLabel.textContent = motionPaused ? 'Play sky' : 'Pause sky';
  }
  syncMotionButton();

  let cw = 0;
  let ch = 0;
  const stars = [];
  const snow = [];
  const fireworks = [];
  const shootingStars = [];
  let shootingTimer = 0;

  function resizeCanvas() {
    const rect = heroEl.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = rect.width;
    ch = rect.height;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initSkyParticles() {
    stars.length = 0;
    snow.length = 0;
    const starCount = Math.min(95, Math.max(45, Math.floor(cw / 16)));
    for (let i = 0; i < starCount; i++) {
      stars.push({
        x: Math.random() * cw,
        y: Math.random() * (ch * 0.72),
        r: Math.random() * 1.8 + 0.5,
        phase: Math.random() * Math.PI * 2,
        speed: 0.008 + Math.random() * 0.02
      });
    }
    const snowCount = Math.min(55, Math.max(24, Math.floor(cw / 26)));
    for (let i = 0; i < snowCount; i++) {
      snow.push({
        x: Math.random() * cw,
        y: Math.random() * ch,
        r: Math.random() * 2.1 + 0.7,
        vx: -0.35 + Math.random() * 0.5,
        vy: 0.35 + Math.random() * 0.75,
        alpha: 0.25 + Math.random() * 0.5
      });
    }
  }

  function spawnFirework(x, y) {
    const palette = ['#f5d08a', '#e85a62', '#fff8f0', '#e59fb0', '#a7d8ff'];
    const baseColor = palette[Math.floor(Math.random() * palette.length)];
    const count = 34;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
      const speed = 1.6 + Math.random() * 3.8;
      fireworks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        decay: 0.014 + Math.random() * 0.012,
        color: i % 4 === 0 ? '#ffffff' : baseColor,
        r: 1.5 + Math.random() * 1.8
      });
    }
    if (audioEnabled) {
      playNote(440 + Math.random() * 280, 0, 0.7, 0.028);
    }
  }

  function launchFireworkSalvo(count = 4) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        const fx = cw * (0.16 + Math.random() * 0.68);
        const fy = ch * (0.14 + Math.random() * 0.34);
        spawnFirework(fx, fy);
      }, i * 320);
    }
  }

  function drawSkyFrame() {
    ctx.clearRect(0, 0, cw, ch);

    // Stars
    for (const s of stars) {
      if (!motionPaused) s.phase += s.speed;
      const twinkle = motionPaused ? 0.68 : 0.35 + 0.65 * Math.sin(s.phase);
      ctx.globalAlpha = Math.max(0.18, twinkle);
      ctx.fillStyle = '#fff8f0';
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drifting snow specks
    for (const p of snow) {
      if (!motionPaused) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y > ch + 10) {
          p.y = -10;
          p.x = Math.random() * cw;
        }
        if (p.x < -10) p.x = cw + 10;
        if (p.x > cw + 10) p.x = -10;
      }
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = '#f8f2f5';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.r * 1.4, p.r * 0.85, 0.55, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shooting stars (graceful streaks across twilight sky)
    if (!motionPaused) {
      shootingTimer += 1;
      if (shootingTimer > 210 && Math.random() < 0.025) {
        shootingTimer = 0;
        shootingStars.push({
          x: Math.random() * cw * 0.85,
          y: Math.random() * ch * 0.28,
          vx: 5.5 + Math.random() * 3.5,
          vy: 2.2 + Math.random() * 1.6,
          len: 55 + Math.random() * 55,
          life: 1
        });
      }
    }
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const sh = shootingStars[i];
      if (!motionPaused) {
        sh.x += sh.vx;
        sh.y += sh.vy;
        sh.life -= 0.018;
      }
      if (sh.life <= 0) {
        shootingStars.splice(i, 1);
        continue;
      }
      const grad = ctx.createLinearGradient(sh.x, sh.y, sh.x - sh.len, sh.y - sh.len * 0.42);
      grad.addColorStop(0, `rgba(255, 248, 232, ${sh.life})`);
      grad.addColorStop(1, 'rgba(255, 248, 232, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sh.x, sh.y);
      ctx.lineTo(sh.x - sh.len, sh.y - sh.len * 0.42);
      ctx.stroke();
    }

    // Fireworks particles
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const f = fireworks[i];
      f.x += f.vx;
      f.y += f.vy;
      f.vy += 0.045;
      f.vx *= 0.985;
      f.life -= f.decay;
      if (f.life <= 0) {
        fireworks.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = f.life;
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
  }

  let rafId = null;
  function animate() {
    drawSkyFrame();
    if (!motionPaused || fireworks.length > 0) {
      rafId = requestAnimationFrame(animate);
    } else {
      rafId = null;
    }
  }

  function ensureLoop() {
    if (rafId === null) {
      rafId = requestAnimationFrame(animate);
    }
  }

  resizeCanvas();
  initSkyParticles();
  drawSkyFrame();
  if (!motionPaused) ensureLoop();

  window.addEventListener('resize', () => {
    resizeCanvas();
    initSkyParticles();
    drawSkyFrame();
  });

  motionBtn.addEventListener('click', () => {
    motionPaused = !motionPaused;
    syncMotionButton();
    if (!motionPaused) {
      ensureLoop();
    } else {
      drawSkyFrame();
    }
  });

  // Tap anywhere in hero sky to spark fireworks
  heroEl.addEventListener('click', (event) => {
    if (event.target.closest('a, button, dialog')) return;
    const rect = heroEl.getBoundingClientRect();
    spawnFirework(event.clientX - rect.left, event.clientY - rect.top);
    ensureLoop();
  });

  document.getElementById('btn-fireworks').addEventListener('click', () => {
    launchFireworkSalvo(5);
    playSparkleChime();
    ensureLoop();
  });

  const previewBtn = document.getElementById('btn-preview-midnight');
  previewBtn.addEventListener('click', () => {
    previewingMidnight = !previewingMidnight;
    previewBtn.textContent = previewingMidnight ? 'Back to countdown' : 'Preview 2027';
    if (previewingMidnight) {
      launchFireworkSalvo(7);
      playSparkleChime();
      ensureLoop();
    } else {
      midnightBanner.hidden = true;
    }
    updateCountdown();
  });

  /* ---------- 6. Wax-Sealed Personal Letter ---------- */
  const envelopeToggle = document.getElementById('envelope-toggle');
  const envelopeLabel = document.getElementById('envelope-label');
  const letterPaper = document.getElementById('letter-paper');
  const btnCloseLetter = document.getElementById('btn-close-letter');

  function setLetterOpen(open) {
    envelopeToggle.setAttribute('aria-expanded', String(open));
    letterPaper.hidden = !open;
    envelopeLabel.textContent = open ? 'Letter opened ✨' : 'Tap to break the seal';
    if (open) {
      playSparkleChime();
      letterPaper.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  envelopeToggle.addEventListener('click', () => {
    const isOpen = envelopeToggle.getAttribute('aria-expanded') === 'true';
    setLetterOpen(!isOpen);
  });

  btnCloseLetter.addEventListener('click', () => setLetterOpen(false));

  /* ---------- 7. Release Wish Lanterns (saved locally) ---------- */
  const WISH_KEY = 'ny2027_wishes';
  const defaultWishes = [
    'Peaceful mornings & deep rest',
    'More laughs with the people I love',
    'Courage to chase one big dream'
  ];

  const wishForm = document.getElementById('wish-form');
  const wishInput = document.getElementById('wish-input');
  const wishFeedback = document.getElementById('wish-feedback');
  const wishListEl = document.getElementById('wish-list');
  const lanternSky = document.getElementById('lantern-sky');

  function loadWishes() {
    try {
      const saved = JSON.parse(localStorage.getItem(WISH_KEY) || 'null');
      return Array.isArray(saved) && saved.length > 0 ? saved : [...defaultWishes];
    } catch {
      return [...defaultWishes];
    }
  }

  function saveWishes(list) {
    try {
      localStorage.setItem(WISH_KEY, JSON.stringify(list.slice(0, 18)));
    } catch {
      /* ignore storage errors */
    }
  }

  let wishes = loadWishes();

  function renderWishes() {
    wishListEl.textContent = '';
    wishes.forEach((text) => {
      const li = document.createElement('li');
      li.className = 'wish-chip';
      li.textContent = text;
      wishListEl.appendChild(li);
    });
  }

  function releaseLanternVisual(text) {
    const lantern = document.createElement('div');
    lantern.className = 'floating-lantern';
    lantern.style.left = `${14 + Math.random() * 72}%`;
    lantern.style.setProperty('--drift-x', `${Math.round(-45 + Math.random() * 90)}px`);

    const body = document.createElement('div');
    body.className = 'lantern-body';

    const tag = document.createElement('span');
    tag.className = 'lantern-tag';
    tag.textContent = text;

    lantern.appendChild(body);
    lantern.appendChild(tag);
    lanternSky.appendChild(lantern);

    setTimeout(() => lantern.remove(), 11500);
  }

  renderWishes();

  wishForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = wishInput.value.trim();
    if (!text) return;

    wishes.unshift(text);
    wishes = wishes.slice(0, 12);
    saveWishes(wishes);
    renderWishes();
    releaseLanternVisual(text);
    playSparkleChime();

    wishInput.value = '';
    wishFeedback.textContent = 'Your lantern is floating up into the 2027 sky ✨';
  });

  /* ---------- 8. 12 Months of Little Blessings & Open-When Notes ---------- */
  const blessings = [
    { num: '01', name: 'January', theme: 'Fresh Starts', text: 'May January give you a gentle reset — no rush, no pressure, just one clear step toward what makes your heart feel light.' },
    { num: '02', name: 'February', theme: 'Warmth', text: 'May February wrap you in small comforts: warm drinks, honest conversations, and reminders of how deeply you matter.' },
    { num: '03', name: 'March', theme: 'New Growth', text: 'May the quiet efforts you planted last year finally start blooming into opportunities you didn’t even expect.' },
    { num: '04', name: 'April', theme: 'Lightness', text: 'May April bring easy laughter, sunny pauses, and the relief of letting go of things that were never yours to carry.' },
    { num: '05', name: 'May', theme: 'Confidence', text: 'May you walk into every room in May knowing you belong there — your kindness and your mind are both rare gifts.' },
    { num: '06', name: 'June', theme: 'Joy', text: 'May June hand you a memory so golden that you’ll still be smiling about it years from now.' },
    { num: '07', name: 'July', theme: 'Rest', text: 'May July remind you that rest is not laziness. Slow down, breathe deep, and let yourself simply enjoy being here.' },
    { num: '08', name: 'August', theme: 'Momentum', text: 'May August surprise you with a breakthrough, a helpful voice, or a clear sign that you are right on track.' },
    { num: '09', name: 'September', theme: 'Clarity', text: 'May September bring crisp focus to your plans and peace to your heart about the chapters ahead.' },
    { num: '10', name: 'October', theme: 'Gratitude', text: 'May October be rich with cozy evenings, loyal company, and moments where you think, “I’m really glad I’m here.”' },
    { num: '11', name: 'November', theme: 'Kindness', text: 'May November surround you with people who notice the little things about you and celebrate your wins loudly.' },
    { num: '12', name: 'December', theme: 'Fulfillment', text: 'May you reach December 2027 proud of how far you’ve come, grateful for who you became, and excited for what’s next.' }
  ];

  const openWhenNotes = [
    {
      icon: '😊',
      label: 'Pocket note 01',
      title: 'Open when you need a smile',
      body: 'Quick reminder: somewhere out there, someone remembers a joke you told, a kindness you showed, or the way you made a heavy day feel lighter. You leave good ripples everywhere you go.'
    },
    {
      icon: '🌙',
      label: 'Pocket note 02',
      title: 'Open when you feel overwhelmed',
      body: 'You don’t have to solve the whole year tonight. Take one breath, drink a glass of water, and handle just the next tiny step. You’ve survived 100% of your hardest days — and you’ll get through this one too.'
    },
    {
      icon: '✨',
      label: 'Pocket note 03',
      title: 'Open when you’re chasing a big dream',
      body: 'Keep going, even on the quiet days when nobody else sees the progress yet. Every great story looks uncertain in the middle. I am rooting for you louder than you know.'
    },
    {
      icon: '💌',
      label: 'Pocket note 04',
      title: 'Open when you miss me',
      body: 'No matter how busy life gets or how many miles sit between us, you are always just one message away. Send me a voice note, a random photo, or just a “hi” — it will make my day.'
    }
  ];

  const noteDialog = document.getElementById('note-dialog');
  const noteEyebrow = document.getElementById('note-dialog-eyebrow');
  const noteTitle = document.getElementById('note-dialog-title');
  const noteBody = document.getElementById('note-dialog-body');
  const noteMeta = document.getElementById('note-dialog-meta');

  function openNoteModal({ eyebrow, title, body, meta }) {
    noteEyebrow.textContent = eyebrow;
    noteTitle.textContent = title;
    noteBody.textContent = body;
    noteMeta.textContent = meta || (sender ? `With love, ${sender}` : 'With love, for 2027 ♥');
    noteDialog.showModal();
    playSparkleChime();
  }

  const monthsGrid = document.getElementById('months-grid');
  blessings.forEach((m) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'month-card';
    btn.innerHTML = `<span class="month-num">${m.num} · 2027</span><span class="month-name">${m.name}</span><span class="month-theme">${m.theme}</span>`;
    btn.addEventListener('click', () => {
      btn.classList.add('is-opened');
      openNoteModal({
        eyebrow: `${m.name} 2027 · ${m.theme}`,
        title: `A blessing for ${m.name}`,
        body: m.text
      });
    });
    monthsGrid.appendChild(btn);
  });

  const openWhenGrid = document.getElementById('openwhen-grid');
  openWhenNotes.forEach((n) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'openwhen-card';
    btn.innerHTML = `<span class="openwhen-icon" aria-hidden="true">${n.icon}</span><span class="openwhen-label">${n.label}</span><span class="openwhen-title">${n.title}</span><span class="openwhen-cta">Open note →</span>`;
    btn.addEventListener('click', () => {
      openNoteModal({
        eyebrow: n.label,
        title: n.title,
        body: n.body
      });
    });
    openWhenGrid.appendChild(btn);
  });

  /* ---------- 9. Send a Hug & Sparkle Burst ---------- */
  let hugs = 0;
  const hugCounterEl = document.getElementById('hug-counter');

  function triggerHug(sourceLabel) {
    hugs += 1;
    playSparkleChime();
    releaseLanternVisual('Sending a warm hug ♥');
    if (hugCounterEl) {
      const targetName = sender || 'your loved one';
      hugCounterEl.textContent =
        hugs === 1
          ? `1 virtual hug sent back to ${targetName} ${sourceLabel} ♥`
          : `${hugs} warm hugs glowing across the night sky ♥`;
    }
  }

  document.getElementById('btn-spark-hug').addEventListener('click', () => triggerHug('from your letter'));
  document.getElementById('btn-toast-hug').addEventListener('click', () => {
    triggerHug('for 2027');
    launchFireworkSalvo(3);
    ensureLoop();
  });

  /* ---------- 10. Personalize & Share Link Modal ---------- */
  const shareDialog = document.getElementById('share-dialog');
  const inputTo = document.getElementById('input-to');
  const inputFrom = document.getElementById('input-from');
  const inputNote = document.getElementById('input-note');
  const shareUrlEl = document.getElementById('share-url');
  const copyStatus = document.getElementById('copy-status');
  const btnWhatsapp = document.getElementById('btn-whatsapp');

  function buildShareUrl() {
    const base = `${window.location.origin}${window.location.pathname}`;
    const q = new URLSearchParams();
    if (inputTo.value.trim()) q.set('to', inputTo.value.trim());
    if (inputFrom.value.trim()) q.set('from', inputFrom.value.trim());
    if (inputNote.value.trim()) q.set('note', inputNote.value.trim());
    const qs = q.toString();
    const url = qs ? `${base}?${qs}` : base;
    shareUrlEl.value = url;

    const toName = inputTo.value.trim();
    const msg = toName
      ? `Hey ${toName}! I made a special New Year 2027 countdown & gift page just for you ✨ Open it here: ${url}`
      : `I made a special New Year 2027 countdown & gift page for you ✨ Open it here: ${url}`;
    btnWhatsapp.href = `https://wa.me/?text=${encodeURIComponent(msg)}`;
  }

  function openShareModal() {
    inputTo.value = recipient;
    inputFrom.value = sender;
    inputNote.value = customNote;
    copyStatus.textContent = '';
    buildShareUrl();
    shareDialog.showModal();
  }

  document.getElementById('open-share').addEventListener('click', openShareModal);
  document.getElementById('btn-share-bottom').addEventListener('click', openShareModal);
  [inputTo, inputFrom, inputNote].forEach((el) => el.addEventListener('input', buildShareUrl));

  document.getElementById('btn-copy-link').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shareUrlEl.value);
      copyStatus.textContent = 'Copied! Now paste it to your loved one ♥';
    } catch {
      shareUrlEl.select();
      copyStatus.textContent = 'Select and copy the link above to share ♥';
    }
  });

  document.getElementById('btn-apply-here').addEventListener('click', () => {
    recipient = sanitize(inputTo.value, 40);
    sender = sanitize(inputFrom.value, 40);
    customNote = sanitize(inputNote.value, 260);
    applyPersonalization();
    shareDialog.close();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* ---------- 11. Light-Dismiss Dialogs (native closedby + Safari fallback) ---------- */
  document.querySelectorAll('dialog.gift-dialog').forEach((dialog) => {
    dialog.querySelectorAll('[data-close-dialog]').forEach((btn) => {
      btn.addEventListener('click', () => dialog.close());
    });

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isInside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!isInside) dialog.close();
      });
    }
  });

  /* ---------- 12. Scroll-Driven Reveal Fallback for Non-Supporting Browsers ---------- */
  if (
    !CSS.supports('(animation-timeline: view()) and (animation-range: entry)') &&
    !prefersReducedMotion
  ) {
    const revealEls = document.querySelectorAll('.reveal-on-scroll');
    revealEls.forEach((el) => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(22px)';
      el.style.transition = 'opacity 0.65s ease, transform 0.65s ease';
    });

    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------- 13. Open-Source Lottie JSON Animations ---------- */
  let toastLottieAnim = null;
  let finaleLottieAnim = null;

  function initLottieAnimations() {
    if (!window.lottie) return;

    document.querySelectorAll('[data-lottie="sparkles"]').forEach((el) => {
      window.lottie.loadAnimation({
        container: el,
        renderer: 'svg',
        loop: !prefersReducedMotion,
        autoplay: !prefersReducedMotion,
        path: 'animations/sparkles.json'
      });
    });

    const toastContainer = document.getElementById('toast-lottie');
    if (toastContainer) {
      toastLottieAnim = window.lottie.loadAnimation({
        container: toastContainer,
        renderer: 'svg',
        loop: false,
        autoplay: false,
        path: 'animations/check_burst.json'
      });
    }

    const finaleContainer = document.getElementById('finale-heart-lottie');
    if (finaleContainer) {
      finaleLottieAnim = window.lottie.loadAnimation({
        container: finaleContainer,
        renderer: 'svg',
        loop: !prefersReducedMotion,
        autoplay: true,
        path: 'animations/heart_pulse.json'
      });
    }
  }

  window.addEventListener('load', initLottieAnimations);

  /* ---------- 14. Guided Step-by-Step 2027 Gift Journey ---------- */
  const JOURNEY_KEY = 'ny2027_journey_v1';
  const JOURNEY_STEPS = [
    { id: 'fireworks', label: 'Spark fireworks', target: '#hero' },
    { id: 'letter', label: 'Open your letter', target: '#letter-section' },
    { id: 'lantern', label: 'Release a wish lantern', target: '#wishes-section' },
    { id: 'blessing', label: 'Unwrap a blessing', target: '#blessings-section' },
    { id: 'note', label: 'Open a pocket note', target: '#openwhen-section' }
  ];

  function loadJourney() {
    try {
      const saved = JSON.parse(localStorage.getItem(JOURNEY_KEY) || '[]');
      return new Set(Array.isArray(saved) ? saved : []);
    } catch {
      return new Set();
    }
  }

  function saveJourney(set) {
    try {
      localStorage.setItem(JOURNEY_KEY, JSON.stringify([...set]));
    } catch {
      /* ignore */
    }
  }

  const completedSteps = loadJourney();
  const journeyBarFill = document.getElementById('journey-bar-fill');
  const journeyCount = document.getElementById('journey-count');
  const journeyLabel = document.getElementById('journey-label');
  const journeyNextBtn = document.getElementById('journey-next-btn');
  const stepToast = document.getElementById('step-toast');
  const toastTitle = document.getElementById('toast-title');
  const toastSub = document.getElementById('toast-sub');
  const toastNextBtn = document.getElementById('toast-next-btn');
  const finaleDialog = document.getElementById('finale-dialog');

  let toastHideTimer = null;
  let finaleShown = completedSteps.size === JOURNEY_STEPS.length;

  function getNextIncompleteStep() {
    return JOURNEY_STEPS.find((s) => !completedSteps.has(s.id)) || null;
  }

  function jumpToStep(step) {
    if (!step) {
      finaleDialog.showModal();
      return;
    }
    const el = document.querySelector(step.target);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function renderJourneyUI() {
    const done = completedSteps.size;
    const total = JOURNEY_STEPS.length;
    const pct = Math.round((done / total) * 100);
    const nextStep = getNextIncompleteStep();

    journeyBarFill.style.width = `${pct}%`;
    journeyCount.textContent = `${done}/${total}`;

    if (nextStep) {
      journeyLabel.textContent = `Next: ${nextStep.label}`;
      journeyNextBtn.textContent = 'Next →';
    } else {
      journeyLabel.textContent = 'All 5 surprises unlocked ✨';
      journeyNextBtn.textContent = 'Finale ✨';
    }

    document.querySelectorAll('.j-dot').forEach((dot) => {
      const id = dot.dataset.jump;
      const isDone = completedSteps.has(id);
      const isCurrent = nextStep && nextStep.id === id;
      dot.classList.toggle('is-done', isDone);
      dot.classList.toggle('is-current', Boolean(isCurrent));
      if (isDone) dot.textContent = '✓';
      else {
        const idx = JOURNEY_STEPS.findIndex((s) => s.id === id);
        dot.textContent = String(idx + 1);
      }
    });

    document.querySelectorAll('[data-step-cue]').forEach((cue) => {
      const id = cue.dataset.stepCue;
      const isDone = completedSteps.has(id);
      const isCurrent = nextStep && nextStep.id === id;
      cue.classList.toggle('is-done', isDone);
      cue.classList.toggle('is-active', Boolean(isCurrent));
      const idx = JOURNEY_STEPS.findIndex((s) => s.id === id);
      if (isDone) cue.textContent = `✓ Step ${idx + 1} completed`;
      else if (isCurrent) cue.textContent = `✨ Next stop · Step ${idx + 1} of 5`;
      else cue.textContent = `Step ${idx + 1} of 5`;
    });

    document.querySelectorAll('[data-step-section]').forEach((sec) => {
      const id = sec.dataset.stepSection;
      sec.classList.toggle('is-next-target', Boolean(nextStep && nextStep.id === id));
    });
  }

  function showStepToast(completedLabel, nextStep) {
    toastTitle.textContent = `✓ ${completedLabel}`;
    toastSub.textContent = nextStep ? `Next: ${nextStep.label}` : 'All 5 unlocked — opening your finale!';
    toastNextBtn.textContent = nextStep ? 'Go →' : 'Open ✨';
    stepToast.hidden = false;

    if (toastLottieAnim) {
      toastLottieAnim.goToAndPlay(0, true);
    }

    toastNextBtn.onclick = () => {
      stepToast.hidden = true;
      jumpToStep(nextStep);
    };

    if (toastHideTimer) clearTimeout(toastHideTimer);
    toastHideTimer = setTimeout(() => {
      stepToast.hidden = true;
    }, 5200);
  }

  function completeStep(id) {
    if (completedSteps.has(id)) return;
    completedSteps.add(id);
    saveJourney(completedSteps);
    renderJourneyUI();

    const stepObj = JOURNEY_STEPS.find((s) => s.id === id);
    const nextStep = getNextIncompleteStep();
    showStepToast(stepObj ? stepObj.label : 'Step done', nextStep);

    if (completedSteps.size === JOURNEY_STEPS.length && !finaleShown) {
      finaleShown = true;
      setTimeout(() => {
        launchFireworkSalvo(8);
        ensureLoop();
        playSparkleChime();
        finaleDialog.showModal();
        if (finaleLottieAnim) finaleLottieAnim.play();
      }, 950);
    }
  }

  // Wire dock controls
  journeyNextBtn.addEventListener('click', () => jumpToStep(getNextIncompleteStep()));
  document.querySelectorAll('.j-dot').forEach((dot) => {
    dot.addEventListener('click', () => {
      const step = JOURNEY_STEPS.find((s) => s.id === dot.dataset.jump);
      jumpToStep(step);
    });
  });

  // Wire task completion triggers
  heroEl.addEventListener('click', (event) => {
    if (!event.target.closest('a, button, dialog')) completeStep('fireworks');
  });
  document.getElementById('btn-fireworks').addEventListener('click', () => completeStep('fireworks'));
  envelopeToggle.addEventListener('click', () => completeStep('letter'));
  wishForm.addEventListener('submit', () => completeStep('lantern'));
  monthsGrid.addEventListener('click', (e) => {
    if (e.target.closest('.month-card')) completeStep('blessing');
  });
  openWhenGrid.addEventListener('click', (e) => {
    if (e.target.closest('.openwhen-card')) completeStep('note');
  });

  // Finale modal buttons
  document.getElementById('btn-finale-share').addEventListener('click', () => {
    finaleDialog.close();
    openShareModal();
  });

  document.getElementById('btn-reset-journey').addEventListener('click', () => {
    completedSteps.clear();
    finaleShown = false;
    saveJourney(completedSteps);
    renderJourneyUI();
    finaleDialog.close();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  renderJourneyUI();
})();

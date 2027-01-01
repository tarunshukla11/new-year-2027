/* ==========================================================================
   Happy New Year 2027 — Interactive Twilight Experience
   ========================================================================== */

(() => {
  'use strict';

  /* ---------- 1. Private Encoded Personalization (?g=<token>, backwards compatible with ?to=) ---------- */
  const params = new URLSearchParams(window.location.search);
  const sanitize = (str, max = 260) => (str || '').trim().slice(0, max);

  function encodeGiftToken(data) {
    try {
      const json = JSON.stringify(data);
      const bytes = new TextEncoder().encode(json);
      let bin = '';
      bytes.forEach((b) => { bin += String.fromCharCode(b); });
      return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    } catch {
      return '';
    }
  }

  function decodeGiftToken(token) {
    try {
      let b64 = token.replace(/-/g, '+').replace(/_/g, '/');
      while (b64.length % 4) b64 += '=';
      const bin = atob(b64);
      const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
      const json = new TextDecoder().decode(bytes);
      const obj = JSON.parse(json);
      return obj && typeof obj === 'object' ? obj : null;
    } catch {
      return null;
    }
  }

  const encodedParam = params.get('g');
  const decoded = encodedParam ? decodeGiftToken(encodedParam) : null;

  let recipient = sanitize((decoded && decoded.t) || params.get('to'), 40);
  let sender = sanitize((decoded && decoded.f) || params.get('from'), 40);
  let customNote = sanitize((decoded && decoded.n) || params.get('note'), 260);

  const heroForEl = document.getElementById('hero-for');
  const salutationEl = document.getElementById('letter-salutation');
  const signatureEl = document.getElementById('letter-signature');
  const letterBodyEl = document.getElementById('letter-body');
  const envelopeSubEl = document.getElementById('envelope-sub');

  const formatName = (name) =>
    name ? name.replace(/\b\w/g, (ch) => ch.toUpperCase()) : '';

  function applyPersonalization() {
    const displayTo = formatName(recipient);
    const displayFrom = formatName(sender);
    if (displayTo) {
      document.title = `Happy New Year 2027, ${displayTo} ✨`;
      heroForEl.textContent = `For you, ${displayTo}`;
      salutationEl.textContent = `Dearest ${displayTo},`;
      envelopeSubEl.textContent = `Sealed just for ${displayTo}`;
    } else {
      document.title = 'Happy New Year 2027 ✨';
      heroForEl.textContent = 'Made with love for you';
      salutationEl.textContent = 'My dearest friend,';
      envelopeSubEl.textContent = 'A personal wish for 2027';
    }

    if (displayFrom) {
      signatureEl.textContent = `${displayFrom} ♥`;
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
  let heroFireworks = null;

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
      unitDays.hidden = true;
      midnightBanner.hidden = false;
      tzNote.textContent = 'Happy New Year 2027! 🎉';
      if (!celebrated) {
        celebrated = true;
        setTimeout(() => {
          try {
            launchFireworkSalvo(7);
          } catch {
            /* ignore if canvas not ready yet */
          }
        }, 600);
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

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motionPaused = false;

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
        speed: 0.004 + Math.random() * 0.01
      });
    }
    const snowCount = Math.min(50, Math.max(22, Math.floor(cw / 28)));
    for (let i = 0; i < snowCount; i++) {
      snow.push({
        x: Math.random() * cw,
        y: Math.random() * ch,
        r: Math.random() * 2.1 + 0.7,
        vx: -0.18 + Math.random() * 0.28,
        vy: 0.18 + Math.random() * 0.42,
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
    if (heroFireworks && typeof heroFireworks.launch === 'function') {
      heroFireworks.launch(count);
      return;
    }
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

    // Shooting stars (graceful slow streaks across twilight sky)
    if (!motionPaused) {
      shootingTimer += 1;
      if (shootingTimer > 340 && Math.random() < 0.015) {
        shootingTimer = 0;
        shootingStars.push({
          x: Math.random() * cw * 0.85,
          y: Math.random() * ch * 0.28,
          vx: 3.1 + Math.random() * 1.8,
          vy: 1.2 + Math.random() * 0.9,
          len: 52 + Math.random() * 48,
          life: 1
        });
      }
    }
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const sh = shootingStars[i];
      if (!motionPaused) {
        sh.x += sh.vx;
        sh.y += sh.vy;
        sh.life -= 0.01;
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
  ensureLoop();

  window.addEventListener('resize', () => {
    resizeCanvas();
    initSkyParticles();
    drawSkyFrame();
  });

  /* ---------- 5b. Real Physics Fireworks (crashmax-dev/fireworks-js) ---------- */
  function initFireworksJs() {
    const container = document.getElementById('fireworks-layer');
    if (!container || !window.Fireworks) return;
    const FireworksCtor = window.Fireworks.default || window.Fireworks.Fireworks || window.Fireworks;
    if (typeof FireworksCtor !== 'function') return;

    heroFireworks = new FireworksCtor(container, {
      autoresize: true,
      opacity: 0.58,
      acceleration: 1.015,
      friction: 0.975,
      gravity: 0.85,
      particles: 58,
      traceLength: 3,
      traceSpeed: 5,
      explosion: 5,
      intensity: 8,
      flickering: 38,
      lineStyle: 'round',
      hue: { min: 0, max: 52 },
      delay: { min: 65, max: 115 },
      rocketsPoint: { min: 24, max: 76 },
      lineWidth: {
        explosion: { min: 1.2, max: 2.8 },
        trace: { min: 0.8, max: 1.5 }
      },
      brightness: { min: 55, max: 90 },
      decay: { min: 0.009, max: 0.017 },
      mouse: { click: false, move: false, max: 2 }
    });
    heroFireworks.start();
  }

  window.addEventListener('load', initFireworksJs);

  // Tap anywhere in hero sky to launch real fireworks-js rockets!
  heroEl.addEventListener('click', (event) => {
    if (event.target.closest('a, button, dialog')) return;
    if (heroFireworks && typeof heroFireworks.launch === 'function') {
      heroFireworks.launch(2);
    } else {
      const rect = heroEl.getBoundingClientRect();
      spawnFirework(event.clientX - rect.left, event.clientY - rect.top);
      ensureLoop();
    }
    if (audioEnabled) playNote(520 + Math.random() * 240, 0, 0.7, 0.025);
  });

  const fireworksBtn = document.getElementById('btn-fireworks');
  if (fireworksBtn) {
    fireworksBtn.addEventListener('click', () => {
      launchFireworkSalvo(5);
      playSparkleChime();
      ensureLoop();
    });
  }

  const previewBtn = document.getElementById('btn-preview-midnight');
  if (previewBtn) {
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
  }

  /* ---------- 6. Wax-Sealed Personal Letter ---------- */
  const envelopeToggle = document.getElementById('envelope-toggle');
  const envelopeLabel = document.getElementById('envelope-label');
  const letterPaper = document.getElementById('letter-paper');

  function setLetterOpen(open) {
    envelopeToggle.setAttribute('aria-expanded', String(open));
    letterPaper.hidden = !open;
    envelopeLabel.textContent = open ? 'Letter opened ✨' : 'Tap here to open your letter';
    if (open) {
      playSparkleChime();
      setTimeout(() => {
        letterPaper.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  }

  envelopeToggle.addEventListener('click', () => {
    const isOpen = envelopeToggle.getAttribute('aria-expanded') === 'true';
    setLetterOpen(!isOpen);
  });

  /* ---------- 7. Release Wish Lanterns (private to each device) ---------- */
  const WISH_KEY = 'ny2027_wishes_private';
  const defaultWishes = [];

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
    { num: '01', name: 'January', theme: 'Gentle Beginnings', text: 'May January meet you softly — no rushing, no heavy expectations. Just slow coffee, quiet clarity, and the comforting feeling that you have all the time you need to bloom.' },
    { num: '02', name: 'February', theme: 'Warm Company', text: 'May February bring warm hands, lingering conversations, and small unexpected moments that remind you how effortlessly you are cherished.' },
    { num: '03', name: 'March', theme: 'Quiet Growth', text: 'May everything you worked on quietly behind the scenes finally start opening its doors — gently, steadily, and right on time.' },
    { num: '04', name: 'April', theme: 'Lighter Days', text: 'May April bring sunlight through your window, laughter that catches you off guard, and the sweet relief of setting down what no longer belongs to you.' },
    { num: '05', name: 'May', theme: 'Self-Trust', text: 'May you walk through May trusting your own heart a little more. Your kindness, your honesty, and your presence are quietly rare gifts.' },
    { num: '06', name: 'June', theme: 'Golden Hours', text: 'May June give you at least one evening so warm and unhurried that you catch yourself wishing you could bottle it and keep it forever.' },
    { num: '07', name: 'July', theme: 'Deep Rest', text: 'May July give you full permission to pause without guilt. To breathe slowly, enjoy quiet afternoons, and let yourself simply be.' },
    { num: '08', name: 'August', theme: 'Gentle Momentum', text: 'May August surprise you with good news on an ordinary day — a reminder that the universe hasn’t forgotten a single wish you whispered.' },
    { num: '09', name: 'September', theme: 'Clear Skies', text: 'May September bring calm focus to your plans and a warm sense of pride for how gracefully you’ve carried yourself this far.' },
    { num: '10', name: 'October', theme: 'Cozy Gratitude', text: 'May October be rich with golden evenings, comforting music, and people who notice the tiny details that make you smile.' },
    { num: '11', name: 'November', theme: 'Belonging', text: 'May November surround you with voices that celebrate your smallest wins like grand milestones and make you feel completely at home.' },
    { num: '12', name: 'December', theme: 'Peace & Pride', text: 'May you reach December 2027 feeling lighter, warmer, and quietly amazed at the life and love you built along the way.' }
  ];

  const openWhenNotes = [
    {
      icon: '😊',
      label: 'For a bright moment',
      title: 'Open when you need a smile',
      body: 'Just a quiet truth you might forget: somewhere out there, someone still smiles when they remember something you said, a tiny kindness you offered, or how safe it felt to just be around you. You leave warmth behind wherever you go.'
    },
    {
      icon: '🌙',
      label: 'For a heavy evening',
      title: 'Open when you feel overwhelmed',
      body: 'You don’t need to figure out the whole year tonight. Unclench your shoulders, take one slow breath, and let tomorrow wait until morning. You have gently survived every hard season before this — and this one won’t defeat you either.'
    },
    {
      icon: '✨',
      label: 'For the quiet climb',
      title: 'Open when you’re chasing a big dream',
      body: 'Please keep going, even on the quiet days when nobody else sees how hard you’re trying. The most meaningful things grow slowly in the dark before anyone notices. I believe in you more than words fit on a screen.'
    },
    {
      icon: '💌',
      label: 'For the miles between',
      title: 'Open when you miss me',
      body: 'No matter how busy the calendar gets or how far apart we are, my door is always open to you. Send a random photo, a half-asleep voice note, or just a “hey” — hearing from you will always make my day warmer.'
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

  /* ---------- 9. Send a Hug & Global Full-Screen Sparkle/Heart Burst ---------- */
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas ? fxCanvas.getContext('2d') : null;
  const fxParticles = [];
  let fxRaf = null;

  function resizeFx() {
    if (!fxCanvas || !fxCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxCanvas.width = Math.round(window.innerWidth * dpr);
    fxCanvas.height = Math.round(window.innerHeight * dpr);
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeFx();
  window.addEventListener('resize', resizeFx);

  function drawHeartShape(c, x, y, size, color, alpha) {
    c.save();
    c.globalAlpha = alpha;
    c.translate(x, y);
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, size * 0.35);
    c.bezierCurveTo(-size, -size * 0.2, -size * 0.5, -size * 0.9, 0, -size * 0.32);
    c.bezierCurveTo(size * 0.5, -size * 0.9, size, -size * 0.2, 0, size * 0.35);
    c.fill();
    c.restore();
  }

  function burstFx(originX, originY, count = 42) {
    if (!fxCtx) return;
    const colors = ['#f5d08a', '#e85a62', '#ff9aa2', '#fff8f0', '#ffd166', '#c8a2ff'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.6 + Math.random() * 6.8;
      fxParticles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.6,
        size: 5 + Math.random() * 7,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: 0.011 + Math.random() * 0.01,
        kind: i % 3 === 0 ? 'heart' : i % 3 === 1 ? 'spark' : 'dot',
        rot: Math.random() * Math.PI
      });
    }
    if (fxRaf === null) {
      const tickFx = () => {
        fxCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        for (let i = fxParticles.length - 1; i >= 0; i--) {
          const p = fxParticles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.14;
          p.vx *= 0.985;
          p.life -= p.decay;
          if (p.life <= 0) {
            fxParticles.splice(i, 1);
            continue;
          }
          if (p.kind === 'heart') {
            drawHeartShape(fxCtx, p.x, p.y, p.size * 1.4, p.color, p.life);
          } else if (p.kind === 'spark') {
            fxCtx.save();
            fxCtx.globalAlpha = p.life;
            fxCtx.translate(p.x, p.y);
            fxCtx.rotate(p.rot);
            fxCtx.fillStyle = p.color;
            fxCtx.fillRect(-p.size * 0.6, -1.6, p.size * 1.2, 3.2);
            fxCtx.fillRect(-1.6, -p.size * 0.6, 3.2, p.size * 1.2);
            fxCtx.restore();
          } else {
            fxCtx.globalAlpha = p.life;
            fxCtx.fillStyle = p.color;
            fxCtx.beginPath();
            fxCtx.arc(p.x, p.y, p.size * 0.45, 0, Math.PI * 2);
            fxCtx.fill();
            fxCtx.globalAlpha = 1;
          }
        }
        if (fxParticles.length > 0) {
          fxRaf = requestAnimationFrame(tickFx);
        } else {
          fxRaf = null;
        }
      };
      fxRaf = requestAnimationFrame(tickFx);
    }
  }

  let hugs = 0;
  const hugCounterEl = document.getElementById('hug-counter');

  function triggerHug(sourceLabel, buttonEl) {
    hugs += 1;
    playSparkleChime();
    if (buttonEl) {
      const r = buttonEl.getBoundingClientRect();
      burstFx(r.left + r.width / 2, r.top + r.height / 2, 52);
    } else {
      burstFx(window.innerWidth / 2, window.innerHeight * 0.45, 52);
    }
    setTimeout(() => burstFx(window.innerWidth * 0.28, window.innerHeight * 0.35, 32), 180);
    setTimeout(() => burstFx(window.innerWidth * 0.72, window.innerHeight * 0.35, 32), 340);
    if (hugCounterEl) {
      const targetName = sender || 'your loved one';
      hugCounterEl.textContent =
        hugs === 1
          ? `1 virtual hug & sparkle sent back to ${targetName} ${sourceLabel} ♥`
          : `${hugs} warm hugs & sparkles bursting across the sky ♥`;
    }
  }

  const sparkHugBtn = document.getElementById('btn-spark-hug');
  const toastHugBtn = document.getElementById('btn-toast-hug');
  sparkHugBtn.addEventListener('click', () => triggerHug('from your letter', sparkHugBtn));
  toastHugBtn.addEventListener('click', () => triggerHug('for 2027', toastHugBtn));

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
    const t = inputTo.value.trim();
    const f = inputFrom.value.trim();
    const n = inputNote.value.trim();
    let url = base;
    if (t || f || n) {
      const payload = {};
      if (t) payload.t = t;
      if (f) payload.f = f;
      if (n) payload.n = n;
      const token = encodeGiftToken(payload);
      if (token) url = `${base}?g=${token}`;
    }
    shareUrlEl.value = url;

    const msg = t
      ? `Hey ${t}! I made a private New Year 2027 gift & countdown just for you ✨ Open it here: ${url}`
      : `I made a private New Year 2027 gift & countdown just for you ✨ Open it here: ${url}`;
    btnWhatsapp.href = `https://wa.me/?text=${encodeURIComponent(msg)}`;
  }

  function openShareModal() {
    // Always start with clean empty fields so nobody ever sees someone else's private note
    inputTo.value = '';
    inputFrom.value = '';
    inputNote.value = '';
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
  function initLottieAnimations() {
    if (!window.lottie) return;

    document.querySelectorAll('[data-lottie="sparkles"]').forEach((el) => {
      window.lottie.loadAnimation({
        container: el,
        renderer: 'svg',
        loop: true,
        autoplay: true,
        path: 'animations/sparkles.json'
      });
    });
  }

  window.addEventListener('load', initLottieAnimations);

  /* ---------- 14. Smooth One-Page-at-a-Time Chapter Transitions ---------- */
  const scenes = Array.from(document.querySelectorAll('.gift-scene'));
  const topCountdownBtn = document.getElementById('btn-top-countdown');
  let activeSceneIdx = 0;
  let isTransitioning = false;

  function goToScene(targetIdx) {
    const nextIdx = Math.max(0, Math.min(scenes.length - 1, Number(targetIdx)));
    if (nextIdx === activeSceneIdx || isTransitioning) return;

    const current = scenes[activeSceneIdx];
    const next = scenes[nextIdx];
    isTransitioning = true;

    current.classList.remove('is-active-scene');
    current.classList.add('is-leaving-scene');

    playSparkleChime();

    setTimeout(() => {
      current.hidden = true;
      current.classList.remove('is-leaving-scene');

      next.hidden = false;
      next.classList.add('is-active-scene');
      activeSceneIdx = nextIdx;
      if (topCountdownBtn) topCountdownBtn.hidden = nextIdx === 0;
      window.scrollTo({ top: 0, behavior: 'auto' });

      if (nextIdx === 0) {
        resizeCanvas();
        initSkyParticles();
        ensureLoop();
      }
      if (nextIdx === 5) {
        setTimeout(() => {
          burstFx(window.innerWidth * 0.5, window.innerHeight * 0.34, 48);
        }, 250);
      }

      isTransitioning = false;
    }, 340);
  }

  if (topCountdownBtn) {
    topCountdownBtn.addEventListener('click', () => goToScene(0));
  }

  const startGiftBtn = document.getElementById('btn-start-gift');
  if (startGiftBtn) {
    startGiftBtn.addEventListener('click', () => goToScene(1));
  }

  document.querySelectorAll('[data-go-scene]').forEach((btn) => {
    btn.addEventListener('click', () => goToScene(btn.dataset.goScene));
  });

  // Top brand mark returns smoothly to countdown hero
  const brandLink = document.querySelector('.brand-mark');
  if (brandLink) {
    brandLink.addEventListener('click', (e) => {
      e.preventDefault();
      goToScene(0);
    });
  }

  /* ---------- 15. Persistent Ambient Starfield & Floating Dust (Every Page) ---------- */
  const ambientCanvas = document.getElementById('ambient-canvas');
  const ambientCtx = ambientCanvas ? ambientCanvas.getContext('2d') : null;
  const ambientStars = [];
  const ambientMotes = [];

  function resizeAmbient() {
    if (!ambientCanvas || !ambientCtx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    ambientCanvas.width = Math.round(w * dpr);
    ambientCanvas.height = Math.round(h * dpr);
    ambientCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ambientStars.length = 0;
    const sCount = Math.min(75, Math.max(36, Math.floor(w / 22)));
    for (let i = 0; i < sCount; i++) {
      ambientStars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 1.6 + 0.5,
        phase: Math.random() * Math.PI * 2,
        speed: 0.004 + Math.random() * 0.009
      });
    }

    ambientMotes.length = 0;
    const mCount = Math.min(30, Math.max(14, Math.floor(w / 46)));
    for (let i = 0; i < mCount; i++) {
      ambientMotes.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: Math.random() * 2.4 + 0.9,
        vx: -0.09 + Math.random() * 0.18,
        vy: -0.08 - Math.random() * 0.16,
        color: i % 2 === 0 ? 'rgba(245, 208, 138, 0.34)' : 'rgba(232, 165, 180, 0.30)'
      });
    }
  }

  function animateAmbient() {
    if (!ambientCtx) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    ambientCtx.clearRect(0, 0, w, h);

    for (const s of ambientStars) {
      s.phase += s.speed;
      ambientCtx.globalAlpha = 0.22 + 0.65 * Math.abs(Math.sin(s.phase));
      ambientCtx.fillStyle = '#fff8f0';
      ambientCtx.beginPath();
      ambientCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ambientCtx.fill();
    }

    ambientCtx.globalAlpha = 1;
    for (const m of ambientMotes) {
      m.x += m.vx;
      m.y += m.vy;
      if (m.y < -12) {
        m.y = h + 12;
        m.x = Math.random() * w;
      }
      if (m.x < -12) m.x = w + 12;
      if (m.x > w + 12) m.x = -12;
      ambientCtx.fillStyle = m.color;
      ambientCtx.beginPath();
      ambientCtx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ambientCtx.fill();
    }

    requestAnimationFrame(animateAmbient);
  }

  if (ambientCanvas && ambientCtx) {
    resizeAmbient();
    window.addEventListener('resize', resizeAmbient);
    requestAnimationFrame(animateAmbient);
  }
})();

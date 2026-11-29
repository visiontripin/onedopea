'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

const PROJECTS = [
  {
    id: 'botcontrol', number: '01 / AUTOMATION', status: 'LIVE / VERIFY', accent: '#c4ff38',
    name: 'BOTCONTROL', hook: 'Боты на свободе. Сервер не нужен.',
    text: 'Создавай, запускай и управляй Telegram-ботами прямо со смартфона или компьютера.',
    desc: 'Среда для создания, запуска и управления Telegram-ботами прямо со смартфона или компьютера. Без VPS и серверной головной боли. Сценарии, Python, расписания и локальный AI — под твоим контролем.',
    tags: ['ANDROID', 'PYTHON', 'AI'], url: 'https://visiontripin.github.io/Bot-Control/',
    art: (
      <svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
        <rect x="50" y="38" width="100" height="125" rx="15" stroke="#c4ff38" opacity=".5" />
        <rect x="62" y="51" width="76" height="95" rx="7" stroke="#c4ff38" />
        <path d="M78 83L92 98L78 113M105 113H123" stroke="#c4ff38" strokeWidth="3" strokeLinecap="round" />
        <circle cx="100" cy="152" r="3" fill="#c4ff38" />
      </svg>
    ),
  },
  {
    id: 'titan', number: '02 / ENGINEERING', status: 'LIVE / VERIFY', accent: '#ff9b59',
    name: 'ТИТАН', hook: 'Тяжёлые задачи. Точный расчёт.',
    text: 'Подбор автокранов, инженерные расчёты и готовые сметы. Никаких приблизительных ответов.',
    desc: 'Цифровой инструмент для аренды автокранов. Подбор техники по массе груза, вылету стрелы и высоте подъёма, расчёт стоимости смены и формирование сметы.',
    tags: ['ENGINEERING', 'B2B', 'CALCULATOR'], url: 'https://visiontripin.github.io/titan/',
    art: (
      <svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
        <path d="M35 158H165M55 158V135H135V158M88 135L100 35L114 135M100 35L168 60M168 60V92" stroke="#ff9b59" strokeWidth="3" />
        <circle cx="100" cy="35" r="5" fill="#ff9b59" />
      </svg>
    ),
  },
  {
    id: 'vision', number: '03 / MUSIC TECH', status: 'LIVE / VERIFY', accent: '#a68aff',
    name: 'VISION AUDIO', hook: 'Your music. Your rules.',
    text: 'Локальная фонотека, офлайн-прослушивание и собственная звуковая вселенная.',
    desc: 'Музыкальное пространство с локальной фонотекой, офлайн-прослушиванием и собственным звуковым опытом.',
    tags: ['AUDIO', 'LOCAL-FIRST', 'WEB'], url: 'https://visiontripin.github.io/Vision/',
    art: (
      <svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
        <circle cx="100" cy="100" r="68" stroke="#a68aff" opacity=".3" />
        <circle cx="100" cy="100" r="48" stroke="#a68aff" />
        <circle cx="100" cy="100" r="25" stroke="#a68aff" strokeWidth="2" />
        <circle cx="100" cy="100" r="7" fill="#a68aff" />
        <path d="M100 32V168M32 100H168M52 52L148 148M148 52L52 148" stroke="#a68aff" opacity=".4" />
      </svg>
    ),
  },
  {
    id: 'podrabotka', number: '04 / OPPORTUNITIES', status: 'PROJECT', accent: '#50d9b2',
    name: 'ПОДРАБОТКА.МСК', hook: 'Свободное время — новые возможности.',
    text: 'Ищи возможности и находи занятие под свой ритм.',
    desc: 'Проект о дополнительных возможностях занятости и поиске подработки в Москве. Работа должна вписываться в твой ритм.',
    tags: ['JOBS', 'LOCAL', 'MOSCOW'], url: 'https://visiontripin.github.io/Podrabotka/',
    art: (
      <svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
        <path d="M35 150L80 105L108 127L166 55M130 55H166V91" stroke="#50d9b2" strokeWidth="3" />
        <circle cx="80" cy="105" r="5" fill="#50d9b2" />
      </svg>
    ),
  },
  {
    id: 'afisha', number: '05 / COMMUNITY', status: 'PROJECT', accent: '#f2a5d5',
    name: 'ЛЕСНОЕ·АФИША', hook: 'Жизнь происходит рядом.',
    text: 'Локальное пространство событий и встреч. Всё интересное может начинаться за углом.',
    desc: 'Локальное пространство событий и встреч. Место, где можно быть в курсе происходящего и находить поводы выбраться из дома.',
    tags: ['EVENTS', 'LOCAL', 'COMMUNITY'], url: 'https://visiontripin.github.io/Afisha-PL/',
    art: (
      <svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
        <circle cx="100" cy="100" r="75" stroke="#f2a5d5" strokeDasharray="4 7" />
        <path d="M100 40L150 130H50L100 40Z" stroke="#f2a5d5" />
        <circle cx="100" cy="100" r="12" fill="#f2a5d5" />
      </svg>
    ),
  },
  {
    id: 'perekur', number: '06 / LIFESTYLE', status: 'PROJECT', accent: '#ffcc62',
    name: 'ПЕРЕКУР+', hook: 'Pause is part of the game.',
    text: 'Немного воздуха посреди цифрового шума. Пространство маленькой передышки.',
    desc: 'Небольшая передышка посреди цифрового шума. Проект с характером, которому не обязательно всё время куда-то спешить.',
    tags: ['LIFESTYLE', 'UTILITY'], url: 'https://visiontripin.github.io/IIepekyp/',
    art: (
      <svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
        <path d="M60 125C50 105 65 80 90 75C115 70 128 90 120 108C113 125 90 135 60 125Z" stroke="#ffcc62" strokeWidth="2" />
        <path d="M100 75C85 55 120 45 100 25M125 85C115 60 150 55 135 35" stroke="#ffcc62" strokeWidth="2" />
      </svg>
    ),
  },
  {
    id: 'ex', number: '07 / UNKNOWN TERRITORY', status: 'EXPERIMENTAL', accent: '#c4ff38', wide: true,
    name: 'EX', hook: 'No rules. No labels. Just EX.',
    text: 'Территория за пределами привычных категорий. Эксперименты начинаются там, где заканчиваются инструкции.',
    desc: 'Территория за пределами привычных категорий. Пространство для экспериментов, неожиданных решений и концепций, которые ещё только ищут свою форму.',
    tags: ['EXPERIMENTAL', 'UNKNOWN', 'FUTURE'], url: `${basePath}/EX/index.html`,
    art: (
      <svg viewBox="0 0 200 200" fill="none" aria-hidden="true">
        <path d="M35 35L165 165M165 35L35 165M100 15L185 100L100 185L15 100Z" stroke="#c4ff38" />
        <circle cx="100" cy="100" r="35" stroke="#c4ff38" strokeWidth="2" />
        <circle cx="100" cy="100" r="7" fill="#c4ff38" />
      </svg>
    ),
  },
];

const TRACKS = [
  { name: 'ENOUGH Z', type: 'ONE DOPE / RELEASE', url: 'https://on.soundcloud.com/tycIj0ZcsdQJfBrTCu' },
  { name: 'AMEN', type: 'ONE DOPE / RELEASE', url: 'https://soundcloud.com/onedopea/amen' },
];

const MAP_NODES = [
  { x: 105, y: 105, label: 'BOTCONTROL', ly: 80 },
  { x: 590, y: 105, label: 'ТИТАН', ly: 80 },
  { x: 105, y: 330, label: 'VISION AUDIO', ly: 360 },
  { x: 590, y: 330, label: 'ПОДРАБОТКА', ly: 360 },
  { x: 350, y: 35, label: 'ЛЕСНОЕ', ly: 15 },
  { x: 350, y: 405, label: 'ПЕРЕКУР+', ly: 433 },
];

// Детерминированные псевдослучайные значения (без Math.random в рендере — важно для гидрации)
const det = (i, salt) => ((i * 7919 + salt * 104729) % 1000) / 1000;

export default function UniversePage({ active = false, onBackToPills, onMatrix, onDope }) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const progressRef = useRef(null);
  const cursorRef = useRef(null);
  const inputRef = useRef(null);
  const micRef = useRef({ stream: null, ctx: null, raf: 0 });

  const [mapSel, setMapSel] = useState(null);
  const [modal, setModal] = useState(null);
  const [secret, setSecret] = useState(false);
  const [toast, setToast] = useState('');
  const [termLines, setTermLines] = useState([
    { text: 'Welcome to ONEDOPEA terminal.', kind: 'sys' },
    { text: 'Система готова. Введи help, чтобы увидеть доступные команды.', kind: 'sys' },
  ]);
  const [micOn, setMicOn] = useState(false);
  const [micState, setMicState] = useState('STATUS: STANDBY / MIC OFF');

  const waveBars = useMemo(() => Array.from({ length: 75 }, (_, i) => ({
    h: 12 + Math.abs(Math.sin(i * 0.35) * 70) + det(i, 1) * 20,
    speed: 0.5 + det(i, 2) * 1.5,
    delay: -det(i, 3) * 2,
  })), []);
  const audioBars = useMemo(() => Array.from({ length: 18 }, (_, i) => 8 + det(i, 4) * 28), []);

  const pageEl = () => (typeof document !== 'undefined' ? document.getElementById('page-universe') : null);

  const scrollToId = useCallback((id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  const showToast = useCallback((msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2300);
  }, []);

  // ===== Поле частиц =====
  useEffect(() => {
    if (!active) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let particles = [];
    let cw = 0; let ch = 0; let raf = 0;
    const mouse = { x: -1000, y: -1000 };

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = window.innerWidth; ch = window.innerHeight;
      canvas.width = cw * dpr; canvas.height = ch * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = Array.from({ length: Math.min(75, Math.floor(cw / 18)) }, () => ({
        x: Math.random() * cw, y: Math.random() * ch,
        vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
        r: Math.random() * 1.5 + 0.5,
      }));
    }
    function onMove(e) { mouse.x = e.clientX; mouse.y = e.clientY; }
    function draw() {
      ctx.clearRect(0, 0, cw, ch);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!reduced) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > cw) p.vx *= -1;
          if (p.y < 0 || p.y > ch) p.vy *= -1;
          const dx = mouse.x - p.x; const dy = mouse.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 120 && dist > 0) { p.x -= (dx / dist) * 0.25; p.y -= (dy / dist) * 0.25; }
        }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = '#c4ff38'; ctx.fill();
        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 100) {
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(196,255,56,${(1 - d / 100) * 0.15})`; ctx.stroke();
          }
        }
      }
      if (!reduced) raf = requestAnimationFrame(draw);
    }
    resize(); draw();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMove);
    };
  }, [active]);

  // ===== Прогресс прокрутки + reveal + курсор + magnetic + tilt =====
  useEffect(() => {
    if (!active) return undefined;
    const page = pageEl();
    const root = rootRef.current;
    if (!page || !root) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(pointer: fine)').matches;

    const progress = progressRef.current;
    function updateProgress() {
      const max = page.scrollHeight - page.clientHeight;
      if (progress) progress.style.width = (max > 0 ? (page.scrollTop / max) * 100 : 0) + '%';
    }
    page.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();

    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
      });
    }, { root: page, threshold: 0.12 });
    root.querySelectorAll('.u-reveal').forEach((el) => io.observe(el));

    const cleanups = [];
    const cursor = cursorRef.current;
    if (fine && !reduced && cursor) {
      cursor.style.display = 'block';
      const onMove = (e) => { cursor.style.left = e.clientX + 'px'; cursor.style.top = e.clientY + 'px'; };
      window.addEventListener('mousemove', onMove);
      cleanups.push(() => { window.removeEventListener('mousemove', onMove); cursor.style.display = 'none'; });
      root.querySelectorAll('a, button, .u-project, .u-map-node').forEach((el) => {
        const enter = () => cursor.classList.add('active');
        const leave = () => cursor.classList.remove('active');
        el.addEventListener('mouseenter', enter);
        el.addEventListener('mouseleave', leave);
        cleanups.push(() => { el.removeEventListener('mouseenter', enter); el.removeEventListener('mouseleave', leave); });
      });
      root.querySelectorAll('.u-magnetic').forEach((el) => {
        const move = (e) => {
          const r = el.getBoundingClientRect();
          const dx = e.clientX - (r.left + r.width / 2);
          const dy = e.clientY - (r.top + r.height / 2);
          el.style.transform = `translate(${dx * 0.16}px, ${dy * 0.2}px)`;
        };
        const leave = () => { el.style.transform = ''; };
        el.addEventListener('mousemove', move);
        el.addEventListener('mouseleave', leave);
        cleanups.push(() => { el.removeEventListener('mousemove', move); el.removeEventListener('mouseleave', leave); });
      });
      root.querySelectorAll('.u-project').forEach((card) => {
        const move = (e) => {
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width;
          const y = (e.clientY - r.top) / r.height;
          card.style.setProperty('--mx', x * 100 + '%');
          card.style.setProperty('--my', y * 100 + '%');
          card.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 5}deg) rotateY(${(x - 0.5) * 5}deg)`;
        };
        const leave = () => { card.style.transform = ''; };
        card.addEventListener('mousemove', move);
        card.addEventListener('mouseleave', leave);
        cleanups.push(() => { card.removeEventListener('mousemove', move); card.removeEventListener('mouseleave', leave); });
      });
    }

    return () => {
      page.removeEventListener('scroll', updateProgress);
      io.disconnect();
      cleanups.forEach((fn) => fn());
    };
  }, [active]);

  // ===== Пасхалки: Konami, слово onedope, Escape =====
  useEffect(() => {
    if (!active) return undefined;
    let seq = [];
    let typed = '';
    const konami = ['arrowup', 'arrowup', 'arrowdown', 'arrowdown', 'arrowleft', 'arrowright', 'arrowleft', 'arrowright', 'b', 'a'];
    function onKey(e) {
      if (e.key === 'Escape') { setModal(null); setSecret(false); return; }
      seq.push(e.key.toLowerCase());
      seq = seq.slice(-konami.length);
      if (konami.every((k, i) => seq[i] === k)) setSecret(true);
      if (e.key.length === 1) {
        typed = (typed + e.key.toLowerCase()).slice(-8);
        if (typed.endsWith('onedope')) { showToast('SECRET SIGNAL DETECTED'); setSecret(true); }
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, showToast]);

  // ===== Микрофон: очистка при уходе со страницы / размонтировании =====
  const stopMic = useCallback(() => {
    const m = micRef.current;
    if (m.stream) m.stream.getTracks().forEach((t) => t.stop());
    if (m.ctx) m.ctx.close().catch(() => {});
    cancelAnimationFrame(m.raf);
    micRef.current = { stream: null, ctx: null, raf: 0 };
    setMicOn(false);
    setMicState('STATUS: STANDBY / MIC OFF');
  }, []);

  useEffect(() => {
    if (!active && micRef.current.stream) stopMic();
  }, [active, stopMic]);
  useEffect(() => () => stopMic(), [stopMic]);

  async function toggleMic() {
    if (micRef.current.stream) { stopMic(); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicState('STATUS: MICROPHONE API UNAVAILABLE');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      ctx.createMediaStreamSource(stream).connect(analyser);
      micRef.current = { stream, ctx, raf: 0 };
      setMicOn(true);
      setMicState('STATUS: LIVE / AUDIO PROCESSED LOCALLY');
      const data = new Uint8Array(analyser.frequencyBinCount);
      const bars = rootRef.current ? rootRef.current.querySelectorAll('.u-audio-bars i') : [];
      function loop() {
        if (!micRef.current.ctx) return;
        analyser.getByteFrequencyData(data);
        bars.forEach((b, i) => { b.style.height = (4 + (data[i % data.length] / 255) * 36) + 'px'; });
        micRef.current.raf = requestAnimationFrame(loop);
      }
      loop();
    } catch (err) {
      setMicState(err && err.name === 'NotAllowedError' ? 'STATUS: MICROPHONE PERMISSION DENIED' : 'STATUS: AUDIO INPUT ERROR');
      micRef.current = { stream: null, ctx: null, raf: 0 };
    }
  }

  // ===== Терминал =====
  function runCommand(raw) {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    let result = '';
    let kind = 'ok';
    switch (cmd) {
      case 'help':
        result = 'AVAILABLE COMMANDS\nhelp       — show this list\nprojects   — list all dimensions\nmusic      — open sound dimension\nabout      — brand manifesto\nmap        — open universe map\nclear      — clear terminal\nwhoami     — identify current visitor\nmatrix     — unlock a hidden signal';
        break;
      case 'projects':
        result = PROJECTS.map((p, i) => `${String(i + 1).padStart(2, '0')}  ${p.name}`).join('\n');
        break;
      case 'music':
        scrollToId('sound'); result = 'ROUTING TO SOUND DIMENSION...'; break;
      case 'about':
        scrollToId('about'); result = 'ONE MIND. INFINITE DOPE. ZERO LIMITS.'; break;
      case 'map':
        scrollToId('universe'); result = 'UNIVERSE MAP OPENED.'; break;
      case 'whoami':
        result = 'GUEST USER\nACCESS LEVEL: EXPLORER\nLOCATION: THE DOPE SIDE'; break;
      case 'matrix':
        setSecret(true); result = 'SIGNAL FOUND. SECRET DIMENSION UNLOCKED.'; break;
      case 'clear':
        setTermLines([]); return;
      default:
        result = `Command not found: ${cmd}. Type "help".`; kind = 'err';
    }
    setTermLines((prev) => [...prev, { text: `guest@onedopea:~$ ${cmd}`, kind: 'cmd' }, { text: result, kind }]);
  }

  useEffect(() => {
    const out = rootRef.current && rootRef.current.querySelector('.u-terminal-output');
    if (out) out.scrollTop = out.scrollHeight;
  }, [termLines]);

  const selected = mapSel != null ? PROJECTS[mapSel] : null;

  return (
    <div className="u-root" ref={rootRef}>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap" />

      <div className="u-progress" ref={progressRef} aria-hidden="true" />
      <div className="u-cursor" ref={cursorRef} aria-hidden="true" />
      <canvas className="u-particles" ref={canvasRef} aria-hidden="true" />

      <div className="u-wrap">
        <header className="u-header stage-item">
          <button type="button" className="u-logo" onClick={onBackToPills} data-frag="chip" title="К пилюлям">
            ONE<span>DOPE</span>A.
          </button>
          <nav className="u-nav" aria-label="Разделы вселенной">
            <a href="#universe" data-frag="chip">UNIVERSE</a>
            <a href="#projects" data-frag="chip">PROJECTS</a>
            <a href="#sound" data-frag="chip">SOUND</a>
            <a href="#terminal-section" data-frag="chip">TERMINAL</a>
          </nav>
          <div className="u-head-right">
            <span className="u-live" data-frag="lines">SYSTEM ONLINE</span>
            <div className="u-world-actions">
              <button type="button" className="u-world-btn u-pills-btn" onClick={onBackToPills} data-frag="chip">
                <i className="pills-mini-icon" aria-hidden="true" /><span>К пилюлям</span>
              </button>
              <button type="button" className="u-world-btn" onClick={onMatrix} data-frag="chip">↶ One</button>
              <button type="button" className="u-world-btn" onClick={onDope} data-frag="chip">✦ Dope</button>
            </div>
          </div>
        </header>

        <section className="u-hero" id="top">
          <div className="u-hero-copy u-reveal stage-item">
            <div className="u-eyebrow u-mono" data-frag="lines"><span className="u-pulse" data-frag="dot" /> INDEPENDENT DIGITAL UNIVERSE / 001</div>
            <h1 data-frag="lines">
              ENTER<br />THE <span className="u-stroke u-glitch" data-text="DOPE">DOPE</span><br />
              <span className="u-green u-glitch" data-text="SIDE.">SIDE.</span>
            </h1>
            <div className="u-hero-description" data-frag="lines">
              Идеи вышли из-под контроля.<br />
              Технологии встречаются с музыкой, полезные инструменты — с экспериментами.
              <strong> Здесь всё начинается с идеи.</strong>
            </div>
            <div className="u-hero-buttons">
              <a className="u-btn primary u-magnetic" href="#universe" data-frag="chip">EXPLORE UNIVERSE ↗</a>
              <a className="u-btn u-magnetic" href="#about" data-frag="chip">ABOUT ONEDOPEA ↓</a>
            </div>
            <div className="u-hero-index u-mono" data-frag="lines">
              <span>COORDINATES: 01 / 07</span><span className="u-acid">SCROLL TO EXPLORE ↓</span>
            </div>
          </div>

          <div className="u-orbit-scene u-reveal stage-item" data-frag="panel">
            <div className="u-orbit-label one">CORE SYSTEM / 001</div>
            <div className="u-orbit-label two">CREATIVE ENERGY</div>
            <div className="u-orbit-label three">∞ POSSIBILITIES</div>
            <svg viewBox="0 0 500 500" aria-label="Орбитальный символ ONEDOPEA">
              <defs>
                <radialGradient id="uCore"><stop stopColor="#c4ff38" stopOpacity=".4" /><stop offset="1" stopColor="#c4ff38" stopOpacity="0" /></radialGradient>
                <filter id="uGlow"><feGaussianBlur stdDeviation="9" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
              </defs>
              <circle cx="250" cy="250" r="135" fill="url(#uCore)" className="u-orbit-pulse" />
              <g fill="none" stroke="#c4ff38">
                <circle cx="250" cy="250" r="105" opacity=".2" strokeDasharray="3 8" />
                <circle cx="250" cy="250" r="165" opacity=".18" />
                <circle cx="250" cy="250" r="205" opacity=".1" strokeDasharray="2 12" />
              </g>
              <g className="u-orbit-a" fill="none" stroke="#c4ff38" strokeWidth="1.5">
                <ellipse cx="250" cy="250" rx="200" ry="65" />
                <ellipse cx="250" cy="250" rx="200" ry="65" transform="rotate(60 250 250)" opacity=".5" />
                <circle cx="450" cy="250" r="5" fill="#c4ff38" filter="url(#uGlow)" />
              </g>
              <g className="u-orbit-b" fill="none" stroke="#a68aff">
                <ellipse cx="250" cy="250" rx="160" ry="90" transform="rotate(45 250 250)" opacity=".8" />
                <circle cx="250" cy="90" r="4" fill="#a68aff" />
              </g>
              <g className="u-orbit-c">
                <circle cx="250" cy="250" r="190" fill="none" stroke="#fff" strokeDasharray="1 13" opacity=".3" />
                <circle cx="440" cy="250" r="3" fill="#fff" />
              </g>
              <circle cx="250" cy="250" r="58" fill="#c4ff3810" stroke="#c4ff38" />
              <circle cx="250" cy="250" r="44" fill="#c4ff38" opacity=".12" />
              <text x="250" y="259" textAnchor="middle" fontWeight="700" fontSize="29" fill="#c4ff38">OD</text>
            </svg>
          </div>
        </section>
      </div>

      <div className="u-ticker" aria-hidden="true">
        <div className="u-ticker-track" data-frag="lines">
          <span>CODE <b>✳</b> MUSIC <b>✳</b> TOOLS <b>✳</b> EXPERIMENTS <b>✳</b> CREATIVE CHAOS <b>✳</b> DIGITAL FREEDOM <b>✳</b></span>
          <span>CODE <b>✳</b> MUSIC <b>✳</b> TOOLS <b>✳</b> EXPERIMENTS <b>✳</b> CREATIVE CHAOS <b>✳</b> DIGITAL FREEDOM <b>✳</b></span>
        </div>
      </div>

      <div className="u-wrap">
        <section id="universe" className="u-section u-universe">
          <div className="u-section-head u-reveal">
            <div>
              <div className="u-mono" data-frag="lines">01 — NAVIGATE THE DIMENSIONS</div>
              <h2 data-frag="lines">UNIVERSE<br /><span className="u-acid">MAP.</span></h2>
            </div>
            <div className="u-section-index" data-frag="chip">[ SELECT A NODE ]</div>
          </div>
          <div className="u-universe-layout u-reveal">
            <div className="u-universe-map" data-frag="panel">
              <svg viewBox="0 0 700 440" role="group" aria-label="Интерактивная карта проектов">
                <defs>
                  <radialGradient id="uMapGlow"><stop stopColor="#c4ff38" stopOpacity=".2" /><stop offset="1" stopColor="#c4ff38" stopOpacity="0" /></radialGradient>
                </defs>
                <circle cx="350" cy="220" r="180" fill="url(#uMapGlow)" />
                <g fill="none" stroke="#454b58" strokeDasharray="4 7" opacity=".8">
                  <ellipse cx="350" cy="220" rx="285" ry="115" />
                  <ellipse cx="350" cy="220" rx="205" ry="175" transform="rotate(35 350 220)" />
                  <ellipse cx="350" cy="220" rx="205" ry="175" transform="rotate(-35 350 220)" />
                </g>
                <g stroke="#c4ff3855" strokeDasharray="3 7">
                  <path d="M350 220L105 105M350 220L590 105M350 220L105 330M350 220L590 330M350 220L350 35M350 220L350 405" />
                </g>
                <circle cx="350" cy="220" r="48" fill="#111a0c" stroke="#c4ff38" />
                <text x="350" y="226" fill="#c4ff38" fontSize="19" fontWeight="bold" textAnchor="middle">OD</text>
                {MAP_NODES.map((n, i) => (
                  <g
                    key={n.label}
                    className={`u-map-node${mapSel === i ? ' selected' : ''}`}
                    tabIndex={0}
                    role="button"
                    aria-label={PROJECTS[i].name}
                    fill={PROJECTS[i].accent}
                    onClick={() => setMapSel(i)}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setMapSel(i); } }}
                  >
                    <circle cx={n.x} cy={n.y} r="13" />
                    <text x={n.x} y={n.ly} fill={PROJECTS[i].accent} textAnchor="middle" fontSize="12">{n.label}</text>
                  </g>
                ))}
                <g
                  className={`u-map-node${mapSel === 6 ? ' selected' : ''}`}
                  tabIndex={0} role="button" aria-label="EX" fill="#c4ff38"
                  onClick={() => setMapSel(6)}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setMapSel(6); } }}
                >
                  <circle cx="350" cy="220" r="7" fill="#fff" stroke="#c4ff38" strokeWidth="5" />
                  <circle cx="350" cy="220" r="65" fill="none" stroke="#c4ff38" strokeDasharray="2 8" />
                </g>
              </svg>
            </div>
            <aside className="u-map-side" data-frag="panel">
              {selected ? (
                <>
                  <div className="u-mono u-acid">DIMENSION {String(mapSel + 1).padStart(2, '0')} / SELECTED</div>
                  <h3>{selected.name}</h3>
                  <p>{selected.desc}</p>
                  <button type="button" className="u-btn primary u-magnetic" onClick={() => setModal(selected)}>ENTER DIMENSION ↗</button>
                  <div className="u-map-hint">NODE LOCKED / READY TO EXPLORE</div>
                </>
              ) : (
                <>
                  <div className="u-mono u-acid">UNIVERSE CONTROL</div>
                  <h3>Choose your<br />dimension.</h3>
                  <p>Выбери узел на карте. Каждая точка — отдельный проект, идея или эксперимент внутри ONEDOPEA.</p>
                  <div className="u-map-hint">CLICK / TAP A NODE TO EXPLORE</div>
                </>
              )}
            </aside>
          </div>
        </section>

        <section id="projects" className="u-section">
          <div className="u-section-head u-reveal">
            <div>
              <div className="u-mono" data-frag="lines">02 — THE COLLECTION / DIMENSIONS</div>
              <h2 data-frag="lines">MADE OF<br /><span className="u-acid">IDEAS.</span></h2>
            </div>
            <div className="u-section-index" data-frag="chip">[ 07 WORLDS ]</div>
          </div>
          <div className="u-projects">
            {PROJECTS.map((p) => (
              <article
                key={p.id}
                className={`u-project u-reveal${p.wide ? ' wide' : ''}`}
                style={{ '--accent': p.accent }}
                data-frag="panel"
                onClick={() => setModal(p)}
              >
                <div className="u-project-top">
                  <span className="u-project-number" data-frag="lines">{p.number}</span>
                  <span className="u-project-status" data-frag="chip">{p.status}</span>
                </div>
                <div className="u-project-art" aria-hidden="true">{p.art}</div>
                <div className="u-project-bottom">
                  <h3 data-frag="lines">{p.name}</h3>
                  <div className="u-project-hook" data-frag="lines">{p.hook}</div>
                  <p data-frag="lines">{p.text}</p>
                  <div className="u-project-footer">
                    <div className="u-tags">{p.tags.map((t) => <span key={t} data-frag="chip">{t}</span>)}</div>
                    <span className="u-project-arrow" data-frag="dot">↗</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      <section className="u-sound" id="sound">
        <div className="u-wrap u-reveal">
          <div className="u-mono" data-frag="lines">03 — SOUND DIMENSION / ONE DOPE</div>
          <h2 className="u-sound-title" data-frag="lines">FEED YOUR<br /><span className="u-purple">EARS.</span></h2>
          <p className="u-muted u-sound-desc" data-frag="lines">
            Звук — территория свободы. Ломаные ритмы, плотный бас, электронная энергия.
            Никакой попытки звучать как кто-то другой.
          </p>
          <div className="u-waveform" aria-hidden="true">
            {waveBars.map((b, i) => (
              <i key={i} style={{ '--h': `${b.h}%`, '--speed': `${b.speed}s`, animationDelay: `${b.delay}s` }} />
            ))}
          </div>
          <div className="u-track-list">
            {TRACKS.map((t) => (
              <div className="u-track" key={t.name} data-frag="panel">
                <div>
                  <strong data-frag="lines">{t.name}</strong>
                  <small data-frag="lines">{t.type}</small>
                </div>
                <a href={t.url} target="_blank" rel="noreferrer" aria-label={`Слушать ${t.name} на SoundCloud`} data-frag="dot">↗</a>
              </div>
            ))}
          </div>
          <div className="u-audio-panel" data-frag="panel">
            <div>
              <div className="u-mono u-acid">AUDIO REACTIVE MODE</div>
              <p>Разреши доступ к микрофону, чтобы эквалайзер реагировал на звук вокруг тебя. Обработка выполняется локально в браузере.</p>
              <div className="u-audio-state">{micState}</div>
            </div>
            <div className="u-audio-right">
              <div className={`u-audio-bars${micOn ? ' active' : ''}`} aria-hidden="true">
                {audioBars.map((h, i) => <i key={i} style={{ '--i': i, '--bar-height': `${h}px` }} />)}
              </div>
              <button type="button" className="u-btn u-magnetic" onClick={toggleMic}>
                {micOn ? 'DEACTIVATE MIC ×' : 'ACTIVATE MIC ↗'}
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="u-wrap">
        <section id="terminal-section" className="u-section">
          <div className="u-section-head u-reveal">
            <div>
              <div className="u-mono" data-frag="lines">04 — DIRECT ACCESS / COMMAND LINE</div>
              <h2 data-frag="lines">THE <span className="u-acid">TERMINAL.</span></h2>
            </div>
            <div className="u-section-index" data-frag="chip">[ TYPE HELP ]</div>
          </div>
          <div className="u-terminal u-reveal" data-frag="panel">
            <div className="u-terminal-top"><span>ONEDOPEA_OS // TERMINAL v1.0</span><span>● CONNECTED</span></div>
            <div className="u-terminal-output" role="log" aria-live="polite">
              {termLines.map((l, i) => (
                <div key={i} className={`u-term-${l.kind}`}>{l.text}</div>
              ))}
            </div>
            <form
              className="u-terminal-line"
              onSubmit={(e) => {
                e.preventDefault();
                const v = inputRef.current ? inputRef.current.value : '';
                runCommand(v);
                if (inputRef.current) inputRef.current.value = '';
              }}
            >
              <span>guest@onedopea:~$</span>
              <input ref={inputRef} autoComplete="off" spellCheck="false" aria-label="Команда терминала" placeholder="type a command..." />
              <button type="submit">EXECUTE</button>
            </form>
          </div>
        </section>

        <section className="u-manifesto u-reveal" id="about">
          <div className="u-mono" data-frag="lines">05 — THE PHILOSOPHY</div>
          <svg className="u-manifesto-symbol" viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="40" fill="none" stroke="#c4ff38" strokeDasharray="4 4" />
            <ellipse cx="50" cy="50" rx="43" ry="15" fill="none" stroke="#c4ff38" transform="rotate(-40 50 50)" />
            <circle cx="50" cy="50" r="9" fill="#c4ff38" />
          </svg>
          <h2 data-frag="lines">ONE MIND.<br /><span className="u-acid">INFINITE DOPE.</span></h2>
          <p data-frag="lines">
            Не ждём подходящего момента.<br />Не ищем разрешения.<br />Не ставим фантазию на паузу.<br /><br />
            Берём идеи и превращаем их во что-то настоящее.
          </p>
          <div className="u-mono u-acid u-manifesto-cta" data-frag="chip">YOU&apos;VE SEEN NOTHING YET.</div>
        </section>

        <footer className="u-footer">
          <button type="button" className="u-logo" onClick={onBackToPills} data-frag="chip">ONE<span>DOPE</span>A.</button>
          <div className="u-mono" data-frag="lines">INDEPENDENT DIGITAL UNIVERSE © 2026</div>
          <div className="u-footer-links">
            <a href="https://github.com/visiontripin" target="_blank" rel="noreferrer" data-frag="chip">GITHUB ↗</a>
            <a href="https://t.me/onedopea" target="_blank" rel="noreferrer" data-frag="chip">TELEGRAM ↗</a>
            <a href="#terminal-section" data-frag="chip">TERMINAL ↗</a>
          </div>
        </footer>
      </div>

      {/* Модальное окно проекта */}
      <div className={`u-modal${modal ? ' open' : ''}`} role="dialog" aria-modal="true" aria-hidden={!modal} onClick={(e) => { if (e.target === e.currentTarget) setModal(null); }}>
        {modal && (
          <div className="u-modal-box" style={{ '--accent': modal.accent }}>
            <button type="button" className="u-modal-close" aria-label="Закрыть" onClick={() => setModal(null)}>×</button>
            <div className="u-mono u-acid">DIMENSION / PROJECT DETAILS</div>
            <h3>{modal.name}</h3>
            <p>{modal.desc}</p>
            <a className="u-btn primary u-magnetic" href={modal.url} target={modal.url.startsWith('http') ? '_blank' : undefined} rel={modal.url.startsWith('http') ? 'noreferrer' : undefined}>
              OPEN PROJECT ↗
            </a>
          </div>
        )}
      </div>

      {/* Тост */}
      <div className={`u-toast${toast ? ' show' : ''}`} role="status">{toast}</div>

      {/* Секретное измерение */}
      <div className={`u-secret${secret ? ' open' : ''}`} aria-hidden={!secret}>
        <div>
          <div className="u-mono u-acid">SECRET DIMENSION UNLOCKED</div>
          <h2>WELCOME<br />TO THE DOPE SIDE.</h2>
          <p>YOU FOUND THE SIGNAL. KEEP EXPLORING.</p>
          <button type="button" className="u-btn primary u-magnetic" onClick={() => setSecret(false)}>RETURN TO REALITY ↗</button>
        </div>
      </div>
    </div>
  );
}

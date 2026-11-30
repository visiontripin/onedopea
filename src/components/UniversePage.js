'use client';

import { useCallback, useEffect, useRef } from 'react';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

const PROJECTS = [
  {
    id: 'bot', cls: 'bot', number: '01 / AUTOMATION', accent: '#c8ff36', bg: '#151a0e',
    title: <>BOT<br />CONTROL</>, subtitle: 'Боты на свободе. Сервер не нужен.',
    desc: 'Создание и управление Telegram-ботами без сложной инфраструктуры. Сценарии, автоматизация и контроль — прямо с устройства. Меньше возни с серверами. Больше времени на идеи.',
    meta: ['ANDROID', 'PYTHON', 'TELEGRAM'], linkLabel: 'Explore project', url: 'https://visiontripin.github.io/Bot-Control/',
    art: (
      <svg viewBox="0 0 700 700" fill="none" aria-hidden="true">
        <defs>
          <linearGradient id="uPhone" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#e4ff9b" /><stop offset=".5" stopColor="#7c9d22" /><stop offset="1" stopColor="#283412" /></linearGradient>
          <filter id="uShadow"><feGaussianBlur stdDeviation="20" /></filter>
        </defs>
        <circle cx="360" cy="350" r="220" fill="#c8ff36" opacity=".1" filter="url(#uShadow)" />
        <g className="u-float">
          <rect x="235" y="95" width="240" height="490" rx="38" fill="#0b0d08" stroke="url(#uPhone)" strokeWidth="5" transform="rotate(9 355 340)" />
          <rect x="251" y="125" width="208" height="420" rx="23" fill="#20271a" transform="rotate(9 355 340)" />
          <rect x="278" y="185" width="140" height="60" rx="13" fill="#c8ff36" transform="rotate(9 355 340)" />
          <rect x="290" y="280" width="125" height="15" rx="7" fill="#8da64e" transform="rotate(9 355 340)" />
          <rect x="285" y="315" width="145" height="15" rx="7" fill="#65783b" transform="rotate(9 355 340)" />
          <rect x="280" y="350" width="110" height="15" rx="7" fill="#65783b" transform="rotate(9 355 340)" />
          <circle cx="355" cy="455" r="34" stroke="#c8ff36" strokeWidth="2" transform="rotate(9 355 340)" />
        </g>
        <g className="u-pulse">
          <circle cx="500" cy="180" r="45" fill="#c8ff36" />
          <path d="M480 180L494 194L522 164" stroke="#101408" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        </g>
        <circle cx="175" cy="470" r="18" stroke="#c8ff36" strokeWidth="2" />
        <path d="M175 440V500M145 470H205" stroke="#c8ff36" opacity=".5" />
      </svg>
    ),
  },
  {
    id: 'titan', cls: 'titan', number: '02 / INDUSTRIAL POWER', accent: '#ff9a4a', bg: '#1c1511',
    title: <>ТИТАН</>, subtitle: 'Тяжёлые задачи. Точный расчёт.',
    desc: 'Цифровой инструмент для мира, где важен каждый метр и каждая тонна. Подбор автокрана, расчёт параметров и заявка без бесконечных звонков.',
    meta: ['WEB', 'CALCULATOR', 'LOGISTICS'], linkLabel: 'Explore project', url: 'https://visiontripin.github.io/titan/',
    art: (
      <svg viewBox="0 0 700 700" fill="none" aria-hidden="true">
        <defs><linearGradient id="uCrane" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffe0a6" /><stop offset="1" stopColor="#d65d20" /></linearGradient></defs>
        <g className="u-float">
          <path d="M190 530H560" stroke="#ff9a4a" strokeWidth="14" strokeLinecap="round" />
          <path d="M270 530L300 390H430L470 530" stroke="url(#uCrane)" strokeWidth="20" strokeLinejoin="round" />
          <path d="M325 390L220 130H570" stroke="#ff9a4a" strokeWidth="18" strokeLinejoin="round" />
          <path d="M220 130L180 165M220 130L265 165" stroke="#ffca8b" strokeWidth="8" />
          <path d="M570 130L610 165" stroke="#ff9a4a" strokeWidth="10" />
          <path d="M540 130V285" stroke="#ffe0a6" strokeWidth="5" />
          <path d="M520 285Q540 320 560 285" stroke="#ffe0a6" strokeWidth="8" />
          <rect x="335" y="420" width="95" height="60" rx="8" fill="#ff9a4a" />
          <circle cx="310" cy="545" r="38" fill="#17120f" stroke="#ff9a4a" strokeWidth="10" />
          <circle cx="480" cy="545" r="38" fill="#17120f" stroke="#ff9a4a" strokeWidth="10" />
        </g>
        <g className="u-spin" opacity=".5"><circle cx="380" cy="330" r="240" stroke="#ff9a4a" strokeWidth="1" strokeDasharray="4 12" /></g>
      </svg>
    ),
  },
  {
    id: 'audio', cls: 'audio', number: '03 / SOUND CULTURE', accent: '#c6a5ff', bg: '#171322',
    title: <>VISION<br />AUDIO</>, subtitle: 'Твоя музыка. Твои правила.',
    desc: 'Музыка без лишнего шума. Независимая музыкальная среда с локальной фонотекой, визуальным звуком и собственным ритмом. Не просто слушать — чувствовать.',
    meta: ['WEB AUDIO', 'LOCAL FIRST', 'MUSIC'], linkLabel: 'Enter the sound', url: 'https://visiontripin.github.io/Vision/',
    art: (
      <svg viewBox="0 0 700 700" fill="none" aria-hidden="true">
        <defs><radialGradient id="uVinyl"><stop stopColor="#c6a5ff" /><stop offset=".18" stopColor="#6c4a9f" /><stop offset=".7" stopColor="#211831" /><stop offset="1" stopColor="#08070c" /></radialGradient></defs>
        <g className="u-float">
          <circle cx="370" cy="350" r="235" fill="url(#uVinyl)" stroke="#c6a5ff" strokeWidth="2" />
          <circle cx="370" cy="350" r="195" stroke="#bfa1ed" strokeWidth="2" opacity=".4" />
          <circle cx="370" cy="350" r="165" stroke="#bfa1ed" opacity=".5" />
          <circle cx="370" cy="350" r="125" stroke="#bfa1ed" opacity=".5" />
          <circle cx="370" cy="350" r="88" fill="#c6a5ff" />
          <circle cx="370" cy="350" r="18" fill="#181020" />
          <path d="M370 115V585M135 350H605" stroke="#c6a5ff" opacity=".16" />
        </g>
        <g className="u-spin"><path d="M370 90V120M370 580V610M110 350H140M600 350H630" stroke="#e5d8ff" strokeWidth="4" strokeLinecap="round" /></g>
        <path d="M475 185L540 120" stroke="#fff" strokeWidth="3" opacity=".7" />
        <circle cx="540" cy="120" r="9" fill="#c6a5ff" />
      </svg>
    ),
  },
  {
    id: 'work', cls: 'work', number: '04 / OPPORTUNITY', accent: '#7be8ff', bg: '#101b20',
    title: <>ПОДРАБОТКА<br />.МСК</>, subtitle: 'Время — тоже ресурс.',
    desc: 'Пространство возможностей для тех, кто хочет находить новые занятия и дополнительный заработок. Свободный график — свободный выбор.',
    meta: ['LOCAL', 'OPPORTUNITY'], linkLabel: 'Explore project', url: 'https://visiontripin.github.io/Podrabotka/',
    art: (
      <svg viewBox="0 0 700 700" fill="none" aria-hidden="true">
        <g className="u-float">
          <path d="M120 500L350 120L580 500H120Z" stroke="#7be8ff" strokeWidth="2" opacity=".4" />
          <path d="M210 450L350 220L490 450H210Z" fill="#7be8ff" opacity=".08" />
          <path d="M230 390L430 190" stroke="#7be8ff" strokeWidth="28" strokeLinecap="round" />
          <path d="M360 190H430V260" stroke="#d9f9ff" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="350" cy="350" r="230" stroke="#7be8ff" strokeWidth="1" strokeDasharray="3 15" />
        </g>
        <circle cx="350" cy="350" r="13" fill="#7be8ff" className="u-pulse" />
      </svg>
    ),
  },
  {
    id: 'lesnoe', cls: 'lesnoe', number: '05 / LOCAL CULTURE', accent: '#a4ffae', bg: '#101b15',
    title: <>ЛЕСНОЕ<br />· АФИША</>, subtitle: 'У города есть своя жизнь.',
    desc: 'Локальная точка притяжения для событий, встреч и открытий. Маленький мир рядом — гораздо интереснее, чем кажется.',
    meta: ['COMMUNITY', 'EVENTS'], linkLabel: 'Explore project', url: 'https://visiontripin.github.io/Afisha-PL/',
    art: (
      <svg viewBox="0 0 700 700" fill="none" aria-hidden="true">
        <g className="u-float">
          <path d="M350 100L510 270L435 270L555 405H145L265 270H190L350 100Z" fill="#a4ffae" opacity=".12" stroke="#a4ffae" strokeWidth="3" />
          <path d="M350 180V540M260 320L350 380L440 320M210 420L350 480L490 420" stroke="#a4ffae" strokeWidth="4" opacity=".7" />
          <path d="M350 540V610" stroke="#a4ffae" strokeWidth="18" strokeLinecap="round" />
          <circle cx="350" cy="350" r="240" stroke="#a4ffae" strokeDasharray="2 14" opacity=".5" />
        </g>
        <circle cx="490" cy="180" r="16" fill="#a4ffae" className="u-pulse" />
      </svg>
    ),
  },
  {
    id: 'break', cls: 'break', number: '06 / LIFESTYLE', accent: '#ff8eae', bg: '#20121a',
    title: <>ПЕРЕКУР<span style={{ color: 'var(--accent)' }}>+</span></>, subtitle: 'Пауза — тоже часть движения.',
    desc: 'Небольшой цифровой ритуал для перезагрузки. Иногда лучший способ двигаться дальше — на секунду остановиться.',
    meta: ['UTILITY', 'LIFESTYLE'], linkLabel: 'Explore project', url: 'https://visiontripin.github.io/IIepekyp/',
    art: (
      <svg viewBox="0 0 700 700" fill="none" aria-hidden="true">
        <defs><linearGradient id="uPink" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffd3e2" /><stop offset=".5" stopColor="#ff8eae" /><stop offset="1" stopColor="#813e62" /></linearGradient></defs>
        <g className="u-float">
          <path d="M350 115C470 110 570 220 565 350C560 485 460 570 350 580C230 590 130 480 135 350C140 220 230 120 350 115Z" fill="url(#uPink)" opacity=".18" stroke="#ff8eae" strokeWidth="2" />
          <path d="M350 190C440 190 500 260 500 350C500 440 430 500 350 500C260 500 200 430 200 350C200 260 260 190 350 190Z" stroke="#ff8eae" strokeWidth="2" strokeDasharray="8 12" />
          <path d="M290 355C310 300 390 300 410 355C430 410 370 455 330 420" stroke="#ffd3e2" strokeWidth="12" strokeLinecap="round" />
          <circle cx="350" cy="350" r="18" fill="#ff8eae" />
        </g>
        <circle cx="530" cy="210" r="11" fill="#ff8eae" className="u-pulse" />
      </svg>
    ),
  },
  {
    id: 'ex', cls: 'ex', number: '07 / EXPERIMENTAL ZONE', accent: '#f1e4a0', bg: '#1d1b14',
    title: <>EX.</>, subtitle: 'No rules. No labels. Just EX.',
    desc: 'Территория экспериментов. Здесь идеи не обязаны быть понятными с первого взгляда. Иногда именно так начинается что-то новое.',
    meta: ['EXPERIMENT', 'UNDEFINED'], linkLabel: 'Enter the unknown', url: `${basePath}/EX/index.html`,
    art: (
      <svg viewBox="0 0 700 700" fill="none" aria-hidden="true">
        <g className="u-float">
          <path d="M170 170L530 530M530 170L170 530" stroke="#f1e4a0" strokeWidth="70" strokeLinecap="round" />
          <path d="M170 170L530 530M530 170L170 530" stroke="#1d1b14" strokeWidth="2" strokeDasharray="8 15" />
          <circle cx="350" cy="350" r="255" stroke="#f1e4a0" strokeWidth="1" strokeDasharray="2 15" />
        </g>
        <circle cx="350" cy="350" r="70" fill="#f1e4a0" />
        <circle cx="350" cy="350" r="15" fill="#1d1b14" />
      </svg>
    ),
  },
];

const WAVE = [
  [20, 0.6], [38, 0.8], [25, 0.5], [48, 0.9], [32, 0.7], [53, 0.5], [23, 0.8], [42, 0.6],
  [30, 0.9], [50, 0.7], [18, 0.5], [39, 0.8], [27, 0.6], [47, 0.9], [33, 0.5], [22, 0.7],
];

export default function UniversePage({ active = false, onBackToPills, onMatrix, onDope }) {
  const rootRef = useRef(null);
  const progressRef = useRef(null);
  const cursorRef = useRef(null);
  const ringRef = useRef(null);
  const heroArtRef = useRef(null);

  const pageEl = () => (typeof document !== 'undefined' ? document.getElementById('page-universe') : null);

  // ===== Прогресс прокрутки + reveal + курсор + параллакс + magnetic + якоря =====
  useEffect(() => {
    if (!active) return undefined;
    const page = pageEl();
    const root = rootRef.current;
    if (!page || !root) return undefined;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const cleanups = [];

    // Прогресс
    const progress = progressRef.current;
    function updateProgress() {
      const max = page.scrollHeight - page.clientHeight;
      if (progress) progress.style.width = (max > 0 ? (page.scrollTop / max) * 100 : 0) + '%';
    }
    page.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
    cleanups.push(() => page.removeEventListener('scroll', updateProgress));

    // Reveal
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
    }, { root: page, threshold: 0.12 });
    root.querySelectorAll('.u-reveal').forEach((el) => io.observe(el));
    cleanups.push(() => io.disconnect());

    // Плавные якоря внутри контейнера
    function onAnchorClick(e) {
      const a = e.target.closest('a[href^="#"]');
      if (!a || !root.contains(a)) return;
      const id = a.getAttribute('href').slice(1);
      const target = id ? document.getElementById(id) : null;
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }
    root.addEventListener('click', onAnchorClick);
    cleanups.push(() => root.removeEventListener('click', onAnchorClick));

    if (fine && !reduced) {
      root.classList.add('u-fine-cursor');
      cleanups.push(() => root.classList.remove('u-fine-cursor'));

      // Курсор: точка + кольцо с инерцией
      const cursor = cursorRef.current;
      const ring = ringRef.current;
      let mx = window.innerWidth / 2; let my = window.innerHeight / 2;
      let rx = mx; let ry = my; let raf = 0;
      function onMove(e) {
        mx = e.clientX; my = e.clientY;
        if (cursor) { cursor.style.left = mx + 'px'; cursor.style.top = my + 'px'; }
      }
      function loop() {
        rx += (mx - rx) * 0.14; ry += (my - ry) * 0.14;
        if (ring) { ring.style.left = rx + 'px'; ring.style.top = ry + 'px'; }
        raf = requestAnimationFrame(loop);
      }
      window.addEventListener('mousemove', onMove);
      loop();
      cleanups.push(() => { window.removeEventListener('mousemove', onMove); cancelAnimationFrame(raf); });

      const grow = () => ring && ring.classList.add('active');
      const shrink = () => ring && ring.classList.remove('active');
      root.querySelectorAll('a, button').forEach((el) => {
        el.addEventListener('mouseenter', grow);
        el.addEventListener('mouseleave', shrink);
        cleanups.push(() => { el.removeEventListener('mouseenter', grow); el.removeEventListener('mouseleave', shrink); });
      });

      // Параллакс героя
      const heroArt = heroArtRef.current;
      function onParallax(e) {
        if (window.innerWidth < 800 || !heroArt) return;
        const x = (e.clientX / window.innerWidth - 0.5) * 18;
        const y = (e.clientY / window.innerHeight - 0.5) * 18;
        heroArt.style.marginLeft = x + 'px';
        heroArt.style.marginTop = y + 'px';
      }
      window.addEventListener('mousemove', onParallax);
      cleanups.push(() => window.removeEventListener('mousemove', onParallax));

      // Magnetic-ссылки проектов
      root.querySelectorAll('.u-project-link').forEach((link) => {
        const move = (e) => {
          const r = link.getBoundingClientRect();
          const x = e.clientX - r.left - r.width / 2;
          const y = e.clientY - r.top - r.height / 2;
          link.style.transform = `translate(${x * 0.08}px, ${y * 0.08}px)`;
        };
        const leave = () => { link.style.transform = 'translate(0,0)'; };
        link.addEventListener('mousemove', move);
        link.addEventListener('mouseleave', leave);
        cleanups.push(() => { link.removeEventListener('mousemove', move); link.removeEventListener('mouseleave', leave); });
      });
    }

    return () => cleanups.forEach((fn) => fn());
  }, [active]);

  return (
    <div className="u-root" ref={rootRef}>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Manrope:wght@400;500;600;700;800;900&display=swap" />

      <div className="u-progress" ref={progressRef} aria-hidden="true" />
      <div className="u-cursor" ref={cursorRef} aria-hidden="true" />
      <div className="u-cursor-ring" ref={ringRef} aria-hidden="true" />
      <div className="u-noise" aria-hidden="true" />

      <header className="u-header">
        <button type="button" className="u-logo" onClick={onBackToPills} title="К пилюлям" data-frag="chip">
          ONE<span>DOPEA</span>
        </button>
        <nav className="u-nav" aria-label="Разделы вселенной">
          <a href="#about" data-frag="chip">Вселенная</a>
          <a href="#projects" data-frag="chip">Проекты</a>
          <a href="#sound" data-frag="chip">Музыка</a>
          <a href="#contact" data-frag="chip">Контакт</a>
        </nav>
        <div className="u-head-right">
          <span className="u-nav-label" data-frag="lines">Independent universe®</span>
          <div className="u-world-actions">
            <button type="button" className="u-world-btn u-pills-btn" onClick={onBackToPills} data-frag="chip">
              <i className="pills-mini-icon" aria-hidden="true" /><span>К пилюлям</span>
            </button>
            <button type="button" className="u-world-btn" onClick={onMatrix} data-frag="chip">↶ One</button>
            <button type="button" className="u-world-btn" onClick={onDope} data-frag="chip">✦ Dope</button>
          </div>
        </div>
      </header>

      <main id="top">
        <section className="u-hero">
          <div className="u-hero-topline" data-frag="lines">
            <span>Independent digital universe</span>
            <span>Est. beyond limits / 001</span>
          </div>
          <div className="u-hero-glow" aria-hidden="true" />
          <div className="u-hero-art" ref={heroArtRef} data-frag="panel" aria-hidden="true">
            <svg viewBox="0 0 700 700" fill="none">
              <defs>
                <radialGradient id="uSphere" cx="35%" cy="25%" r="75%">
                  <stop offset="0" stopColor="#f0ffb0" /><stop offset=".18" stopColor="#c8ff36" /><stop offset=".48" stopColor="#8ba52d" /><stop offset=".72" stopColor="#353c1e" /><stop offset="1" stopColor="#11130c" />
                </radialGradient>
                <linearGradient id="uMetal" x1="0" y1="0" x2="1" y2="1">
                  <stop stopColor="#fff" /><stop offset=".25" stopColor="#555" /><stop offset=".48" stopColor="#ddd" /><stop offset=".7" stopColor="#444" /><stop offset="1" stopColor="#eee" />
                </linearGradient>
                <filter id="uBlur"><feGaussianBlur stdDeviation="18" /></filter>
              </defs>
              <circle cx="350" cy="350" r="205" fill="#b5ff31" opacity=".14" filter="url(#uBlur)" />
              <g className="u-orbit">
                <ellipse cx="350" cy="350" rx="300" ry="115" stroke="url(#uMetal)" strokeWidth="2" transform="rotate(-35 350 350)" opacity=".8" />
                <ellipse cx="350" cy="350" rx="270" ry="95" stroke="#c8ff36" strokeWidth="1" transform="rotate(42 350 350)" opacity=".6" />
              </g>
              <g className="u-orbit reverse">
                <ellipse cx="350" cy="350" rx="240" ry="165" stroke="#eee" strokeWidth="1" transform="rotate(72 350 350)" opacity=".5" />
              </g>
              <circle cx="350" cy="350" r="155" fill="url(#uSphere)" />
              <path d="M235 280C270 185 405 170 468 254C508 310 466 369 400 384C337 398 291 350 251 390C218 420 203 352 235 280Z" fill="#eaff9b" opacity=".25" />
              <path d="M255 250C315 185 415 207 453 263" stroke="white" strokeWidth="3" opacity=".45" strokeLinecap="round" />
              <path d="M232 420C300 470 408 475 465 395" stroke="#d6ff6a" strokeWidth="2" opacity=".5" />
              <circle cx="510" cy="190" r="13" fill="#c8ff36" />
              <circle cx="175" cy="455" r="7" fill="#fff" />
              <circle cx="520" cy="510" r="5" fill="#c8ff36" />
            </svg>
          </div>

          <h1 className="u-hero-title" data-frag="lines">
            <span className="u-line"><span>ONE</span></span>
            <span className="u-line u-outline"><span>DOPEA.</span></span>
          </h1>

          <div className="u-hero-bottom">
            <p className="u-hero-description" data-frag="lines">
              <strong>Одна голова. Бесконечность идей.</strong><br />
              Цифровая территория, где технологии встречаются с воображением. Здесь создают не по инструкции.
            </p>
            <div className="u-hero-index" data-frag="chip">SCROLL TO EXPLORE ↓</div>
          </div>
          <div className="u-scroll-note" data-frag="lines"><i /> Welcome to the dope side</div>
        </section>

        <div className="u-marquee" aria-hidden="true">
          <div className="u-marquee-track" data-frag="lines">
            <span>ONE MIND <b>✳</b> INFINITE DOPE <b>✳</b> ZERO LIMITS <b>✳</b> NO DEFAULT MODE <b>✳</b></span>
            <span>ONE MIND <b>✳</b> INFINITE DOPE <b>✳</b> ZERO LIMITS <b>✳</b> NO DEFAULT MODE <b>✳</b></span>
          </div>
        </div>

        <section className="u-intro u-reveal" id="about">
          <div className="u-eyebrow" data-frag="lines">01 / The philosophy</div>
          <h2 data-frag="lines">NOT A PORTFOLIO.<br /><span>A STATE</span> OF MIND.</h2>
          <div className="u-intro-bottom">
            <p data-frag="lines">
              ONEDOPEA — не витрина ради красивых картинок. Это живая коллекция идей, цифровых продуктов и экспериментов.
              У каждого проекта свой характер. У всех — один источник энергии.
            </p>
          </div>
        </section>

        <section className="u-projects" id="projects">
          <div className="u-section-heading u-reveal">
            <div>
              <div className="u-eyebrow" data-frag="lines">02 / Selected realities</div>
              <h2 data-frag="lines">MADE IN<br />THIS UNIVERSE.</h2>
            </div>
            <small data-frag="chip">01 — 07 / PROJECT ARCHIVE</small>
          </div>

          {PROJECTS.map((p) => (
            <article key={p.id} className={`u-project ${p.cls}`} style={{ '--accent': p.accent, '--project-bg': p.bg }} data-frag="panel">
              <div className="u-project-content u-reveal">
                <div className="u-project-number" data-frag="lines">{p.number}</div>
                <h3 data-frag="lines">{p.title}</h3>
                <div className="u-project-subtitle" data-frag="lines">{p.subtitle}</div>
                <p className="u-project-desc" data-frag="lines">{p.desc}</p>
                <div className="u-project-meta">{p.meta.map((m) => <span key={m} data-frag="chip">{m}</span>)}</div>
                <a
                  className="u-project-link"
                  href={p.url}
                  target={p.url.startsWith('http') ? '_blank' : undefined}
                  rel={p.url.startsWith('http') ? 'noreferrer' : undefined}
                  data-frag="chip"
                >
                  <span>{p.linkLabel}</span><i>↗</i>
                </a>
              </div>
              <div className="u-project-visual" aria-hidden="true">{p.art}</div>
            </article>
          ))}
        </section>

        <section className="u-music" id="sound">
          <div className="u-music-orb" aria-hidden="true">
            <svg viewBox="0 0 600 600" fill="none">
              <defs>
                <radialGradient id="uSoundSphere">
                  <stop stopColor="#f0e6ff" /><stop offset=".2" stopColor="#c5a5ff" /><stop offset=".55" stopColor="#6f42b8" /><stop offset="1" stopColor="#171020" />
                </radialGradient>
              </defs>
              <g className="u-spin">
                <ellipse cx="300" cy="300" rx="275" ry="100" stroke="#b89aff" strokeWidth="2" transform="rotate(-35 300 300)" />
                <ellipse cx="300" cy="300" rx="245" ry="145" stroke="#fff" strokeWidth="1" opacity=".5" transform="rotate(55 300 300)" />
              </g>
              <circle cx="300" cy="300" r="170" fill="url(#uSoundSphere)" />
              <circle cx="300" cy="300" r="125" stroke="#e7d8ff" opacity=".4" />
              <circle cx="300" cy="300" r="90" stroke="#e7d8ff" opacity=".5" />
              <path d="M175 300H425M300 175V425" stroke="#fff" opacity=".2" />
              <circle cx="430" cy="180" r="10" fill="#fff" />
              <circle cx="155" cy="420" r="7" fill="#c6a5ff" />
            </svg>
          </div>
          <div className="u-music-content u-reveal">
            <div className="u-eyebrow" data-frag="lines">03 / Beyond the visuals</div>
            <h2 data-frag="lines">FEEL<br />THE <span>FREQ.</span></h2>
            <p className="u-music-description" data-frag="lines">
              У каждой вселенной есть свой саундтрек. Музыкальные эксперименты, авторские релизы и звуковая эстетика ONEDOPEA.
            </p>
            <div className="u-wave-bars" aria-hidden="true">
              {WAVE.map(([h, d], i) => <i key={i} style={{ '--h': `${h}px`, '--d': `${d}s` }} />)}
            </div>
            <a className="u-music-link" href="https://soundcloud.com/onedopea" target="_blank" rel="noreferrer" data-frag="chip">Discover the sound ↗</a>
          </div>
        </section>

        <section className="u-manifesto u-reveal">
          <svg className="u-manifesto-orbit" viewBox="0 0 500 500" fill="none" aria-hidden="true">
            <circle cx="250" cy="250" r="210" stroke="#c8ff36" strokeWidth="1" />
            <ellipse cx="250" cy="250" rx="230" ry="75" stroke="#c8ff36" transform="rotate(45 250 250)" />
            <ellipse cx="250" cy="250" rx="230" ry="75" stroke="#c8ff36" transform="rotate(-45 250 250)" />
            <circle cx="250" cy="250" r="80" stroke="#c8ff36" />
          </svg>
          <div className="u-eyebrow" data-frag="lines">04 / The manifesto</div>
          <h2 data-frag="lines">THINK<br /><span>DIFFERENT.</span><br />BUILD<br />SOMETHING<br /><span>UNEXPECTED.</span></h2>
          <p className="u-manifesto-note" data-frag="lines">
            Не жди идеального момента. Не спрашивай разрешения у шаблонов. Придумывай. Собирай. Запускай. Меняй правила, если они мешают.
          </p>
        </section>
      </main>

      <footer className="u-footer" id="contact">
        <div className="u-footer-top">
          <div>
            <div className="u-eyebrow" data-frag="lines">The universe is open</div>
            <div className="u-footer-title" data-frag="lines">STAY<br /><span>DOPE.</span></div>
          </div>
          <div className="u-footer-contact">
            <span>Have an idea?</span>
            <a href="https://t.me/onedopea" target="_blank" rel="noreferrer" data-frag="chip">t.me/onedopea ↗</a>
            <a href="https://github.com/visiontripin" target="_blank" rel="noreferrer" data-frag="chip">github.com/visiontripin ↗</a>
            <a href="#top" data-frag="chip">Back to the beginning ↑</a>
          </div>
        </div>
        <div className="u-footer-bottom">
          <span>© ONEDOPEA 2026</span>
          <span>ONE MIND. INFINITE DOPE. ZERO LIMITS.</span>
          <span>MADE OUTSIDE THE BOX</span>
        </div>
      </footer>
    </div>
  );
}

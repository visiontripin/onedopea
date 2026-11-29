'use client';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

const PROJECTS = [
  {
    id: 'botcontrol',
    number: '01 / AUTOMATION',
    status: 'LIVE / VERIFY',
    accent: '#c4ff38',
    name: 'BOTCONTROL',
    hook: 'Боты на свободе. Сервер не нужен.',
    text: 'Создавай, запускай и управляй Telegram-ботами прямо со смартфона или компьютера. Без VPS и серверной головной боли. Вся инфраструктура — у тебя под рукой.',
    tags: ['ANDROID', 'PYTHON', 'AI'],
    url: 'https://visiontripin.github.io/Bot-Control/',
  },
  {
    id: 'titan',
    number: '02 / ENGINEERING',
    status: 'LIVE / VERIFY',
    accent: '#ff9b59',
    name: 'ТИТАН',
    hook: 'Тяжёлые задачи. Точный расчёт.',
    text: 'Подбор автокранов, инженерные расчёты и готовые сметы. Когда задача весит сотни тонн, приблизительные ответы не подходят.',
    tags: ['ENGINEERING', 'B2B', 'CALCULATOR'],
    url: 'https://visiontripin.github.io/titan/',
  },
  {
    id: 'vision',
    number: '03 / MUSIC TECH',
    status: 'LIVE / VERIFY',
    accent: '#a68aff',
    name: 'VISION AUDIO',
    hook: 'Your music. Your rules.',
    text: 'Музыкальное пространство без лишнего шума. Локальная фонотека, офлайн-прослушивание и собственная звуковая вселенная.',
    tags: ['AUDIO', 'LOCAL-FIRST', 'WEB'],
    url: 'https://visiontripin.github.io/Vision/',
  },
  {
    id: 'podrabotka',
    number: '04 / JOBS',
    status: 'PROJECT',
    accent: '#50d9b2',
    name: 'ПОДРАБОТКА.МСК',
    hook: 'Свободное время — новые возможности.',
    text: 'Проект для тех, кто не хочет сидеть сложа руки. Ищи дополнительные возможности и находи занятие под свой ритм.',
    tags: ['JOBS', 'LOCAL', 'MOSCOW'],
    url: 'https://visiontripin.github.io/Podrabotka/',
  },
  {
    id: 'afisha',
    number: '05 / COMMUNITY',
    status: 'PROJECT',
    accent: '#f2a5d5',
    name: 'ЛЕСНОЕ·АФИША',
    hook: 'Жизнь происходит рядом.',
    text: 'Локальное пространство событий и встреч. Всё интересное не обязательно искать далеко — иногда оно начинается за углом.',
    tags: ['EVENTS', 'LOCAL', 'COMMUNITY'],
    url: 'https://visiontripin.github.io/Afisha-PL/',
  },
  {
    id: 'perekur',
    number: '06 / LIFESTYLE',
    status: 'PROJECT',
    accent: '#ffcc62',
    name: 'ПЕРЕКУР+',
    hook: 'Pause is part of the game.',
    text: 'Немного воздуха посреди цифрового шума. Проект с характером маленькой передышки в мире, который постоянно куда-то спешит.',
    tags: ['LIFESTYLE', 'UTILITY'],
    url: 'https://visiontripin.github.io/IIepekyp/',
  },
  {
    id: 'ex',
    number: '07 / EXPERIMENTAL ZONE',
    status: 'UNKNOWN',
    accent: '#c4ff38',
    name: 'EX',
    hook: 'No rules. No labels. Just EX.',
    text: 'Территория за пределами привычных категорий. Здесь идеи не спрашивают разрешения существовать. Эксперименты начинаются там, где заканчиваются инструкции.',
    tags: ['EXPERIMENTAL', 'UNKNOWN', 'FUTURE'],
    url: `${basePath}/EX/index.html`,
    wide: true,
  },
];

const TRACKS = [
  { name: 'ENOUGH Z', type: 'ONE DOPE / RELEASE', url: 'https://on.soundcloud.com/tycIj0ZcsdQJfBrTCu' },
  { name: 'AMEN', type: 'ONE DOPE / RELEASE', url: 'https://soundcloud.com/onedopea/amen' },
];

export default function UniversePage({ onBackToPills, onMatrix, onDope }) {
  return (
    <div className="u-root">
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap"
      />

      <div className="u-wrap">
        <header className="u-header stage-item">
          <button type="button" className="u-logo" onClick={onBackToPills} data-frag="chip" title="К пилюлям">
            ONE<span>DOPE</span>A.
          </button>
          <nav className="u-nav" aria-label="Разделы вселенной">
            <a href="#projects" data-frag="chip">PROJECTS</a>
            <a href="#music" data-frag="chip">SOUND</a>
            <a href="#about" data-frag="chip">ABOUT</a>
          </nav>
          <div className="u-head-right">
            <span className="u-online" data-frag="lines">● ALL SYSTEMS GO</span>
            <div className="u-world-actions">
              <button type="button" className="u-world-btn u-pills-btn" onClick={onBackToPills} data-frag="chip">
                <i className="pills-mini-icon" aria-hidden="true" />
                <span>К пилюлям</span>
              </button>
              <button type="button" className="u-world-btn" onClick={onMatrix} data-frag="chip">↶ One</button>
              <button type="button" className="u-world-btn" onClick={onDope} data-frag="chip">✦ Dope</button>
            </div>
          </div>
        </header>

        <section className="u-hero">
          <div className="u-hero-glow" aria-hidden="true" />
          <div className="u-hero-label u-mono stage-item" data-frag="lines">
            <span className="u-dot" data-frag="dot" />
            DIGITAL UNIVERSE / EST. 2024
          </div>
          <h1 className="stage-item" data-frag="lines">
            NOT A<br />
            <span className="u-outline">PORTFOLIO.</span><br />
            <span className="u-acid">A MIND.</span>
          </h1>
          <div className="u-hero-bottom stage-item">
            <div className="u-hero-copy" data-frag="lines">
              Идеи вышли из-под контроля.<br />
              Технологии встречаются с музыкой,
              полезные инструменты — с экспериментами.
              <strong> Здесь всё начинается с идеи.</strong>
            </div>
            <div className="u-hero-meta u-mono" data-frag="lines">
              CODE / MUSIC / TOOLS<br />
              EXPERIMENTS / CREATIVE CHAOS<br />
              <span className="u-acid">7 PROJECTS — INFINITE POSSIBILITIES</span>
            </div>
          </div>
          <a className="u-scroll u-mono stage-item" href="#projects" data-frag="chip">↓ EXPLORE THE UNIVERSE</a>
        </section>
      </div>

      <div className="u-marquee" aria-hidden="true">
        <span data-frag="lines">
          CODE <b>✳</b> MUSIC <b>✳</b> IDEAS <b>✳</b>
          EXPERIMENTS <b>✳</b> DIGITAL FREEDOM <b>✳</b>
          CODE <b>✳</b> MUSIC <b>✳</b> IDEAS <b>✳</b>
          EXPERIMENTS <b>✳</b> DIGITAL FREEDOM <b>✳</b>
        </span>
      </div>

      <div className="u-wrap">
        <section id="projects" className="u-section">
          <div className="u-section-head">
            <div>
              <div className="u-mono" data-frag="lines">01 — THE COLLECTION</div>
              <h2 data-frag="lines">MADE OF<br /><span className="u-acid">IDEAS.</span></h2>
            </div>
            <div className="u-count" data-frag="chip">[ 07 PROJECTS ]</div>
          </div>

          <div className="u-projects">
            {PROJECTS.map((p) => (
              <a
                key={p.id}
                className={`u-project${p.wide ? ' wide' : ''}`}
                href={p.url}
                target={p.url.startsWith('http') ? '_blank' : undefined}
                rel={p.url.startsWith('http') ? 'noreferrer' : undefined}
                style={{ '--accent': p.accent }}
                data-frag="panel"
              >
                <div className="u-project-top">
                  <span className="u-number" data-frag="lines">{p.number}</span>
                  <span className="u-status" data-frag="chip">{p.status}</span>
                </div>
                <div className="u-project-bottom">
                  <div>
                    <h3 data-frag="lines">{p.name}</h3>
                    <div className="u-hook" data-frag="lines">{p.hook}</div>
                    <p data-frag="lines">{p.text}</p>
                    <div className="u-tags">
                      {p.tags.map((t) => <span key={t} data-frag="chip">{t}</span>)}
                    </div>
                  </div>
                  <span className="u-arrow" data-frag="dot">↗</span>
                </div>
              </a>
            ))}
          </div>
        </section>
      </div>

      <section className="u-music" id="music">
        <div className="u-wrap u-music-content">
          <div className="u-mono" data-frag="lines">02 — SOUND DIMENSION / ONE DOPE</div>
          <h2 data-frag="lines">FEED YOUR<br /><span className="u-purple">EARS.</span></h2>
          <p className="u-music-desc" data-frag="lines">
            Звук — это тоже территория свободы.
            Ломаные ритмы, плотный бас, электронная энергия
            и никакой попытки звучать как кто-то другой.
            Добро пожаловать на свою частоту.
          </p>
          <div className="u-track-list">
            {TRACKS.map((t) => (
              <div className="u-track" key={t.name} data-frag="panel">
                <div>
                  <div className="u-track-name" data-frag="lines">{t.name}</div>
                  <div className="u-track-type" data-frag="lines">{t.type}</div>
                </div>
                <a href={t.url} target="_blank" rel="noreferrer" className="u-arrow" aria-label={`Слушать ${t.name} на SoundCloud`} data-frag="dot">↗</a>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="u-wrap">
        <section className="u-manifesto" id="about">
          <div className="u-mono" data-frag="lines">03 — THE PHILOSOPHY</div>
          <h2 data-frag="lines">ONE MIND.<br /><span className="u-acid">INFINITE DOPE.</span></h2>
          <p data-frag="lines">
            Не ждём подходящего момента.
            Не ищем разрешения.
            Не ставим фантазию на паузу.
            Просто берём идеи и превращаем их во что-то настоящее.
          </p>
          <div className="u-mono u-manifesto-cta" data-frag="chip">YOU&apos;VE SEEN NOTHING YET. ↗</div>
        </section>

        <footer className="u-footer">
          <button type="button" className="u-logo" onClick={onBackToPills} data-frag="chip">
            ONE<span>DOPE</span>A.
          </button>
          <div className="u-mono" data-frag="lines">INDEPENDENT DIGITAL UNIVERSE © 2026</div>
          <div className="u-nav">
            <a href="https://github.com/visiontripin" target="_blank" rel="noreferrer" data-frag="chip">GITHUB ↗</a>
            <a href="https://t.me/onedopea" target="_blank" rel="noreferrer" data-frag="chip">TELEGRAM ↗</a>
          </div>
        </footer>
      </div>
    </div>
  );
}

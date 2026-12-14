'use client';

import { useEffect, useRef, useState } from 'react';
import Feed from './Feed';
import SinceTimer from './SinceTimer';
import PillTransition from './PillTransition';
import AsciiReturnTransition from './AsciiReturnTransition';
import UniversePage from './UniversePage';
import { createClient } from '@/lib/supabase/client';
import { ensureThreeLoaded, mountCapsulesEngine, SEGMENT_CONFIG } from '@/lib/capsules-engine';

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

function isAmenAlbum(post) {
  if (post.id === 'botcontrol-audio') return true;
  if ((post.kind || post.type) !== 'audio') return false;
  const albumTitle = post.albumTitle || post.album_title || '';
  const albumUrl = post.albumUrl || post.album_url || '';
  const caption = post.caption || '';
  return /amen/i.test(albumTitle) || /\/sets\/amen(?:[/?#]|$)/i.test(albumUrl) || /\bamen\s*[—-]\s*ep\b/i.test(caption);
}

function isSoundCloudOnlyAudio(post) {
  if ((post.kind || post.type) !== 'audio') return false;
  const hasLocalAudio = Boolean(post.mediaUrl || post.media_url || post.tracks?.some((track) => track.mediaUrl || track.media_url));
  const hasSoundCloudSource = Boolean(post.soundcloudUrl || post.soundcloud_url || post.tracks?.some((track) => track.soundcloudUrl || track.soundcloud_url));
  return !hasLocalAudio && hasSoundCloudSource;
}

export default function V3Experience({ posts: initialPosts }) {
  const [worldTheme, setWorldTheme] = useState('default');
  const [visibleStage, setVisibleStage] = useState('default');
  const [pillsHidden, setPillsHidden] = useState(false);
  const [dopeScrolled, setDopeScrolled] = useState(false);
  const [fallbackMode, setFallbackMode] = useState(false);
  const [pillTransition, setPillTransition] = useState(null);
  const [returnTransition, setReturnTransition] = useState(null);
  const returnStartedRef = useRef(false);
  const [posts, setPosts] = useState(initialPosts);

  const webglRef = useRef(null);
  const matrixCanvasRef = useRef(null);
  const pageOneRef = useRef(null);
  const pageDopeRef = useRef(null);
  const pageUniverseRef = useRef(null);
  const matrixIframeRef = useRef(null);
  const engineRef = useRef(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const forced = params.get('style');
    const universeHashes = ['#universe', '#projects', '#music', '#sound', '#about', '#contact'];
    const routeTheme = ['matrix', 'one', 'red'].includes(forced)
      ? 'red'
      : ['dope', 'feed', 'antigravity', 'blue'].includes(forced)
        ? 'blue'
        : ['universe', 'silver', 'gray', 'black'].includes(forced) || universeHashes.includes(window.location.hash)
          ? 'silver'
          : window.location.hash && window.location.hash.length > 1 && window.location.hash !== '#top'
            ? 'blue'
            : null;

    if (routeTheme) {
      setWorldTheme(routeTheme);
      setVisibleStage(routeTheme);
      setPillsHidden(true);
      return undefined;
    }

    let active = true;
    let engine = null;
    ensureThreeLoaded(basePath)
      .then(() => {
        if (!active || !webglRef.current || !matrixCanvasRef.current) return;
        engine = mountCapsulesEngine({
          webglContainer: webglRef.current,
          matrixCanvas: matrixCanvasRef.current,
          pageOneEl: pageOneRef.current,
          pageDopeEl: pageDopeRef.current,
          pageUniverseEl: pageUniverseRef.current,
          onThemeChange: (nextTheme) => {
            if (active) setWorldTheme(nextTheme);
          },
          onStageChange: (nextStage) => {
            if (active) {
              setVisibleStage(nextStage);
              if (nextStage !== 'blue') setDopeScrolled(false);
            }
          },
          onPillsHiddenChange: (hidden) => {
            if (active) setPillsHidden(hidden);
          },
          onWebGLFallback: () => {
            if (active) setFallbackMode(true);
          },
          onPillTransition: (theme, origin) => {
            if (active) setPillTransition({ theme, origin, key: Date.now() });
          },
        });
        engineRef.current = engine;
      })
      .catch(() => {
        if (active) setFallbackMode(true);
      });

    return () => {
      active = false;
      engineRef.current = null;
      if (engine) engine.destroy();
    };
  }, []);

  useEffect(() => {
    const dopeEl = pageDopeRef.current;
    if (!dopeEl) return;
    const onScroll = () => {
      setDopeScrolled(dopeEl.scrollTop > 120);
    };
    dopeEl.addEventListener('scroll', onScroll, { passive: true });
    return () => dopeEl.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const supabase = createClient();
    if (!supabase) return;
    let active = true;
    supabase
      .from('posts')
      .select('*')
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (active && data?.length) {
          const remote = data
            .filter((post) => !isAmenAlbum(post) && !isSoundCloudOnlyAudio(post))
            .map((post) => ({
            ...post,
            type: post.kind,
            mediaUrl: post.media_url,
            tracks: post.tracks?.filter((track) => track.mediaUrl || track.media_url).map((track) => ({
              ...track,
              mediaUrl: track.mediaUrl || track.media_url,
              soundcloudUrl: undefined,
              shareUrl: undefined,
            })),
            svgMarkup: post.svg_markup,
            likes: post.likes ?? 0,
            comments: post.comments ?? 0,
            reposts: post.reposts ?? 0,
            saves: post.saves ?? 0,
            date: new Intl.DateTimeFormat('ru', { dateStyle: 'medium' }).format(new Date(post.created_at)),
          }));
          const remoteIds = new Set(remote.map((item) => item.id));
          setPosts([...remote, ...initialPosts.filter((item) => !remoteIds.has(item.id))]);
        }
      });
    return () => {
      active = false;
    };
  }, [initialPosts]);

  const showOne = visibleStage === 'red';
  const showDope = visibleStage === 'blue';
  const showUniverse = visibleStage === 'silver';
  const mountOneIframe = worldTheme === 'red' || showOne;
  const hideCaption = SEGMENT_CONFIG.hideCaptionWhenOpen && worldTheme !== 'default';
  const hidePills = !SEGMENT_CONFIG.keepCornerPillsVisible && pillsHidden;

  function handleBackToPills() {
    if (returnStartedRef.current) return;
    returnStartedRef.current = true;

    const activePage = document.querySelector('.page-stage.is-visible');
    const objects = activePage
      ? Array.from(activePage.querySelectorAll('.stage-item, .u-hero, .u-project, .u-music, .u-manifesto, .u-footer'))
          .filter((element) => {
            const rect = element.getBoundingClientRect();
            const visible = getComputedStyle(element).visibility !== 'hidden';
            return visible && rect.width > 24 && rect.height > 18 && rect.bottom > 0 && rect.top < window.innerHeight;
          })
          .slice(0, 22)
      : [];
    const origins = objects.map((element) => {
      const rect = element.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    });

    [...objects].reverse().forEach((element, index) => {
      element.style.transition = `opacity 320ms ease ${index * 42}ms, transform 360ms cubic-bezier(.22,1,.36,1) ${index * 42}ms`;
      element.style.opacity = '0';
      element.style.transform = 'translateY(12px) scale(.985)';
    });

    const vanishDuration = Math.max(360, Math.min(1300, (objects.length - 1) * 42 + 430));
    window.setTimeout(() => {
      setReturnTransition({ theme: worldTheme, origins, key: Date.now() });
    }, vanishDuration);
  }

  function startFallbackTransition(theme) {
    setPillTransition({ theme, origin: null, key: Date.now() });
  }

  function handleSwitchToRed() {
    setPillsHidden(false);
    if (engineRef.current) engineRef.current.switchToRed();
    else {
      startFallbackTransition('red');
      setWorldTheme('red');
      setVisibleStage('red');
    }
  }

  function handleSwitchToBlue() {
    setPillsHidden(false);
    if (engineRef.current) engineRef.current.switchToBlue();
    else {
      startFallbackTransition('blue');
      setWorldTheme('blue');
      setVisibleStage('blue');
    }
  }

  function handleSwitchToSilver() {
    setPillsHidden(false);
    if (engineRef.current) engineRef.current.switchToSilver();
    else {
      startFallbackTransition('silver');
      setWorldTheme('silver');
      setVisibleStage('silver');
    }
  }

  return (
    <div className={`capsules-world${worldTheme !== 'default' ? ` theme-${worldTheme}` : ''}`}>
      {/* 1. Фоновые слои тем */}
      <div id="theme-red-layer">
        <canvas id="matrix-canvas" ref={matrixCanvasRef} />
        <div className="matrix-scanlines" />
      </div>
      <div id="theme-blue-layer" />
      <div id="theme-silver-layer" />

      {/* 2. Страница One (появляется из фрагментов после красной пилюли) */}
      <section
        id="page-one"
        ref={pageOneRef}
        className={`page-stage${showOne ? ' is-visible' : ''}`}
        aria-hidden={!showOne}
      >
        <div className="one-topbar stage-item">
          <button type="button" className="one-nav-btn one-pills-btn" onClick={handleBackToPills} data-frag="chip">
            <i className="pills-mini-icon" aria-hidden="true" />
            <span>мяу</span>
          </button>
        </div>

        {/* Невидимый макет для точного съёма геометрии CRT-экрана фрагментами красной капсулы */}
        <div className="one-frag-blueprint" aria-hidden="true">
          <div className="one-crt-card" data-frag="panel">
            <div className="one-kicker" data-frag="lines">
              <span>ONEDOPEA // ONE</span>
              <span>КАНАЛ 01 / 07</span>
            </div>
            <div className="one-title" data-frag="lines">BOTCONTROL</div>
            <div className="one-lead" data-frag="lines">
              Автономная среда сборки и круглосуточного запуска Telegram-ботов со смартфона или ПК без аренды VPS: шифрование ключей Android Keystore, визуальные сценарии и локальные нейросети LiteRT-LM.
            </div>
            <div className="one-channels">
              <span className="one-ch-btn" data-frag="chip">01 BotControl</span>
              <span className="one-ch-btn" data-frag="chip">02 ТИТАН</span>
              <span className="one-ch-btn" data-frag="chip">03 Vision Audio</span>
              <span className="one-ch-btn" data-frag="chip">04 Подработка.МСК</span>
              <span className="one-ch-btn" data-frag="chip">05 Лесное·Афиша</span>
              <span className="one-ch-btn" data-frag="chip">06 Перекур+</span>
              <span className="one-ch-btn" data-frag="chip">07 EX</span>
            </div>
            <div className="one-actions">
              <span className="one-link" data-frag="chip">Открыть проект ↗</span>
              <span className="one-link ghost" data-frag="chip">Telegram ↗</span>
            </div>
          </div>
        </div>

        {mountOneIframe && (
          <iframe
            ref={matrixIframeRef}
            className="one-matrix-iframe stage-item"
            title="ONEDOPEA — One (7 каналов)"
            src={`${basePath}/matrix.html`}
            onLoad={() => engineRef.current?.bindIframeWindow(matrixIframeRef.current?.contentWindow)}
          />
        )}
      </section>

      {/* 3. Страница Dope (собирается из фрагментов после синей пилюли) */}
      <section
        id="page-dope"
        ref={pageDopeRef}
        className={`page-stage${showDope ? ' is-visible' : ''}`}
        aria-hidden={!showDope}
      >
        <Feed posts={posts} onChooseStyle={handleBackToPills} active={showDope} />
      </section>

      {/* 3b. Страница Universe (собирается из фрагментов после серебристой пилюли) */}
      <section
        id="page-universe"
        ref={pageUniverseRef}
        className={`page-stage${showUniverse ? ' is-visible' : ''}`}
        aria-hidden={!showUniverse}
      >
        <UniversePage
          active={showUniverse}
          onBackToPills={handleBackToPills}
        />
      </section>

      {/* Плавающая верхняя кнопка «К пилюлям» при прокрутке ленты Dope */}
      <button
        type="button"
        className={`dope-floating-pills-btn${showDope && dopeScrolled ? ' is-shown' : ''}`}
        onClick={handleBackToPills}
        tabIndex={showDope && dopeScrolled ? 0 : -1}
      >
        <i className="pills-mini-icon" aria-hidden="true" />
        <span>мяу</span>
      </button>

      {pillTransition && <PillTransition key={pillTransition.key} theme={pillTransition.theme} origin={pillTransition.origin} onComplete={() => setPillTransition(null)} />}
      {returnTransition && <AsciiReturnTransition key={returnTransition.key} theme={returnTransition.theme} origins={returnTransition.origins} onComplete={() => window.location.assign(`${basePath}/` || '/')} />}

      {/* 4. Слой 3D-капсул и надпись «Выбирай!» */}
      <div
        id="webgl-container"
        ref={webglRef}
        className={hidePills ? 'pills-hidden' : ''}
      />

      <div id="v3-fallback" className={`${fallbackMode ? 'show' : ''}${showOne || showDope || showUniverse ? ' page-open' : ''}`}>
        <div className="v3-fb-grid">
          <button type="button" className="v3-fb-pill" onClick={handleSwitchToSilver} aria-label="Красная капсула">
            <span className="v3-fb-cap red" />
          </button>
          <button type="button" className="v3-fb-pill" onClick={handleSwitchToBlue} aria-label="Синяя капсула">
            <span className="v3-fb-cap blue" />
          </button>
          <button type="button" className="v3-fb-pill" onClick={handleSwitchToRed} aria-label="Серебристая капсула">
            <span className="v3-fb-cap silver" />
          </button>
        </div>
      </div>

      <div id="choose-caption" className={hideCaption ? 'is-hidden' : ''}>
        Выбирай!
      </div>

      {/* 5. Живой таймер «с 16 ноября 2026» — только на главном экране с пилюлями */}
      <SinceTimer hidden={worldTheme !== 'default'} />
    </div>
  );
}

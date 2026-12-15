'use client';

import { useEffect, useRef, useState } from 'react';
import { claimAudio, releaseAudio } from '@/lib/audio-manager';

function loadSoundCloudApi() {
  if (window.SC?.Widget) return Promise.resolve(window.SC.Widget);
  if (!window.__onedopeaSoundCloudApi) {
    window.__onedopeaSoundCloudApi = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://w.soundcloud.com/player/api.js';
      script.async = true;
      script.onload = () => (window.SC?.Widget ? resolve(window.SC.Widget) : reject(new Error('SoundCloud API unavailable')));
      script.onerror = () => reject(new Error('SoundCloud API failed to load'));
      document.head.appendChild(script);
    });
  }
  return window.__onedopeaSoundCloudApi;
}

function upgradeArtworkUrl(url) {
  if (!url) return '';
  return url.replace(/-large\.(jpg|png)$/i, '-t500x500.$1');
}

function readArtworkAccent(url, onColor) {
  if (!url || typeof window === 'undefined') return undefined;
  let cancelled = false;
  const image = new Image();
  image.crossOrigin = 'anonymous';
  image.onload = () => {
    if (cancelled) return;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = 28;
      const context = canvas.getContext('2d', { willReadFrequently: true });
      context.drawImage(image, 0, 0, 28, 28);
      const pixels = context.getImageData(0, 0, 28, 28).data;
      const bins = new Map();
      for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i] / 255, g = pixels[i + 1] / 255, b = pixels[i + 2] / 255;
        if (pixels[i + 3] < 180) continue;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        const saturation = max ? (max - min) / max : 0;
        if (saturation < 0.16 || max < 0.12 || max > 0.96) continue;
        const key = [r, g, b].map((value) => Math.round(value * 7)).join(',');
        const bin = bins.get(key) || { r: 0, g: 0, b: 0, count: 0, saturation: 0 };
        bin.r += r; bin.g += g; bin.b += b; bin.count += 1; bin.saturation += saturation;
        bins.set(key, bin);
      }
      const best = [...bins.values()].sort((a, b) => b.count * (1 + b.saturation / b.count) - a.count * (1 + a.saturation / a.count))[0];
      if (!best) return;
      const average = [best.r, best.g, best.b].map((value) => value / best.count);
      const brightest = Math.max(...average);
      const lift = brightest < 0.58 ? 0.72 / Math.max(brightest, 0.01) : 0.92;
      const [red, green, blue] = average.map((value) => Math.round(Math.min(1, value * lift) * 255));
      onColor(`#${[red, green, blue].map((value) => value.toString(16).padStart(2, '0')).join('')}`);
    } catch {
      // Some artwork CDNs do not grant canvas read access; keep the neutral fallback.
    }
  };
  image.src = url;
  return () => {
    cancelled = true;
    image.onload = null;
  };
}

function createWaveformPeaks(count, seedSource) {
  let seed = Array.from(seedSource || 'onedopea').reduce((value, character) => (Math.imul(value, 31) + character.charCodeAt(0)) | 0, 7) || 1;
  const random = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967295;
  };
  const phase = random() * Math.PI * 2;
  const peaks = Array.from({ length: count }, (_, index) => {
    const position = index / Math.max(1, count - 1);
    const broadShape = 0.46 + Math.abs(Math.sin(position * Math.PI * 3 + phase)) * 0.22
      + Math.abs(Math.sin(position * Math.PI * 9 + phase * 0.7)) * 0.17;
    return Math.max(0.46, Math.min(1, 0.34 + broadShape * (0.38 + random() * 0.62)));
  });
  return peaks.map((peak, index) => {
    const left = peaks[Math.max(0, index - 1)];
    const right = peaks[Math.min(peaks.length - 1, index + 1)];
    return Math.max(0.44, Math.min(1, peak * 0.62 + left * 0.19 + right * 0.19));
  });
}

function Waveform({ audioRef, src, waveformUrl, progress = 0, onSeek, onProgressChange, accentColor = '#788fe2', playing = false }) {
  const canvasRef = useRef(null);
  const drawRef = useRef(null);
  const profileRef = useRef({ key: '', values: [] });
  const progressRef = useRef(progress);
  const accentRef = useRef(accentColor);
  const playingRef = useRef(playing);
  progressRef.current = progress;
  accentRef.current = accentColor;
  playingRef.current = playing;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const audio = src ? audioRef.current : null;
    let audioContext;
    let analyser;
    let frequencyData;
    let frame = 0;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (src && audio && AudioContextClass) {
        audioContext = new AudioContextClass();
        const source = audioContext.createMediaElementSource(audio);
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.82;
        frequencyData = new Uint8Array(analyser.frequencyBinCount);
        source.connect(analyser);
        analyser.connect(audioContext.destination);
      }
    } catch {
      analyser = null;
    }

    const context = canvas.getContext('2d');
    const draw = (timestamp = performance.now()) => {
      const width = canvas.clientWidth || 600;
      const height = canvas.clientHeight || 62;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const pixelWidth = Math.round(width * dpr);
      const pixelHeight = Math.round(height * dpr);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);
      const count = Math.max(1, Math.floor(width / 3.8));
      const profileKey = `${waveformUrl || src || 'onedopea'}:${count}`;
      if (profileRef.current.key !== profileKey) {
        profileRef.current = { key: profileKey, values: createWaveformPeaks(count, profileKey) };
      }
      const isPlaying = audio ? !audio.paused : playingRef.current;
      if (analyser && isPlaying) analyser.getByteFrequencyData(frequencyData);
      const playbackProgress = audio?.duration ? audio.currentTime / audio.duration : progressRef.current;
      const gap = 0.8;
      const barWidth = Math.max(1.4, (width - count * gap) / count);
      const baselineY = Math.floor(height / 2);
      context.fillStyle = '#d9dfef';
      context.fillRect(0, baselineY, width, 2);
      context.fillStyle = accentRef.current;
      context.fillRect(0, baselineY, width * Math.max(0, Math.min(1, playbackProgress)), 2);
      for (let i = 0; i < count; i++) {
        const peak = profileRef.current.values[i] || 0.5;
        const liveEnergy = analyser
          ? frequencyData[Math.floor((i / count) * frequencyData.length)] / 255
          : 0.5 + Math.sin(timestamp * 0.004 + i * 0.24) * 0.5;
        const motion = isPlaying ? 0.88 + liveEnergy * 0.28 : 1;
        const barHeight = Math.max(height * 0.44, (0.3 + peak * 0.66) * motion * height);
        const x = i * (barWidth + gap);
        const y = (height - barHeight) / 2;
        context.fillStyle = i / count <= playbackProgress ? accentRef.current : '#d9dfef';
        context.beginPath();
        context.roundRect(x, y, barWidth, barHeight, barWidth);
        context.fill();
      }
      if (isPlaying) frame = requestAnimationFrame(draw);
    };
    const redraw = () => {
      cancelAnimationFrame(frame);
      draw();
    };
    drawRef.current = redraw;
    const resume = () => {
      audioContext?.resume();
      redraw();
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      draw();
    };
    const observer = new ResizeObserver(redraw);
    observer.observe(canvas);
    audio?.addEventListener('play', resume);
    audio?.addEventListener('pause', stop);
    draw();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      audio?.removeEventListener('play', resume);
      audio?.removeEventListener('pause', stop);
      audioContext?.close();
      drawRef.current = null;
    };
  }, [audioRef, src, waveformUrl]);

  useEffect(() => {
    drawRef.current?.();
  }, [progress, accentColor, playing]);

  function seek(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    onProgressChange?.(ratio);
    if (onSeek) {
      onSeek(ratio);
      return;
    }
    const audio = audioRef.current;
    if (audio?.duration) audio.currentTime = ratio * audio.duration;
  }

  const interactive = Boolean(src || onSeek);
  return (
    <canvas
      className={interactive ? 'waveform interactive' : 'waveform'}
      ref={canvasRef}
      role={interactive ? 'slider' : undefined}
      aria-label={interactive ? 'Аудиоволна: нажмите для перемотки' : 'Декоративная звуковая волна'}
      aria-valuenow={interactive ? Math.round(progress * 100) : undefined}
      aria-valuemin={interactive ? 0 : undefined}
      aria-valuemax={interactive ? 100 : undefined}
      tabIndex={interactive ? 0 : -1}
      onClick={seek}
      onKeyDown={(event) => {
        if (interactive && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) {
          onSeek?.(Math.max(0, Math.min(1, progress + (event.key === 'ArrowRight' ? 0.03 : -0.03))));
        }
      }}
    />
  );
}

export default function AudioPost({ post }) {
  const tracks = post.tracks?.length
    ? post.tracks
    : [
        {
          id: post.id || 'track-0',
          title: post.trackTitle || 'Звуковой дневник',
          audioBy: post.audioBy || 'ONEDOPEA',
          soundcloudUrl: post.soundcloudUrl,
          shareUrl: post.shareUrl || post.soundcloudUrl,
          mediaUrl: post.mediaUrl,
        },
      ];

  const [activeIndex, setActiveIndex] = useState(0);
  const activeTrack = tracks[activeIndex] || tracks[0];

  const audioPostRef = useRef(null);
  const audioRef = useRef(null);
  const iframeRef = useRef(null);
  const widgetRef = useRef(null);
  const widgetControllerRef = useRef(null);
  const pendingAutoPlayRef = useRef(false);
  const activeIndexRef = useRef(activeIndex);
  const tracksRef = useRef(tracks);
  activeIndexRef.current = activeIndex;
  tracksRef.current = tracks;

  const [playing, setPlaying] = useState(false);
  const [soundCloudRequestUrl, setSoundCloudRequestUrl] = useState('');
  const [widgetReady, setWidgetReady] = useState(false);
  const [widgetError, setWidgetError] = useState(false);
  const [progress, setProgress] = useState(0);
  const [localProgress, setLocalProgress] = useState(0);
  const [waveformUrl, setWaveformUrl] = useState('');
  const [dynamicCoverUrl, setDynamicCoverUrl] = useState('');
  const [coverFailed, setCoverFailed] = useState(false);
  const [coverAccent, setCoverAccent] = useState('#788fe2');

  const usesSoundCloud = !activeTrack.mediaUrl && Boolean(activeTrack.soundcloudUrl);
  const shouldLoadSoundCloud = usesSoundCloud && soundCloudRequestUrl === activeTrack.soundcloudUrl;
  const resolvedCover = !coverFailed ? post.coverUrl || dynamicCoverUrl : '';

  useEffect(() => {
    setCoverAccent('#788fe2');
    return readArtworkAccent(resolvedCover, setCoverAccent);
  }, [resolvedCover]);

  useEffect(() => {
    setCoverFailed(false);
  }, [post.coverUrl]);

  function advanceToNext() {
    const nextIndex = activeIndexRef.current + 1;
    if (nextIndex >= tracksRef.current.length) {
      pendingAutoPlayRef.current = false;
      setPlaying(false);
      setProgress(0);
      setLocalProgress(0);
      return;
    }
    pendingAutoPlayRef.current = true;
    setPlaying(false);
    setProgress(0);
    setLocalProgress(0);
    setWaveformUrl('');
    setActiveIndex(nextIndex);
  }

  useEffect(() => {
    if (!usesSoundCloud || shouldLoadSoundCloud) return undefined;
    const container = audioPostRef.current;
    if (!container) return undefined;
    const soundCloudUrl = activeTrack.soundcloudUrl;
    if (typeof IntersectionObserver === 'undefined') {
      setSoundCloudRequestUrl(soundCloudUrl);
      return undefined;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setSoundCloudRequestUrl(soundCloudUrl);
        observer.disconnect();
      }
    }, { rootMargin: '320px 0px' });
    observer.observe(container);
    return () => observer.disconnect();
  }, [usesSoundCloud, activeTrack.soundcloudUrl, shouldLoadSoundCloud]);

  useEffect(() => {
    if (!usesSoundCloud || !shouldLoadSoundCloud || !iframeRef.current) return;
    let active = true;
    let widget;
    let widgetDuration = 0;
    setWidgetReady(false);
    setWidgetError(false);

    loadSoundCloudApi()
      .then((Widget) => {
        if (!active || !iframeRef.current) return;
        widget = Widget(iframeRef.current);
        widgetRef.current = widget;
        widgetControllerRef.current = { pause: () => widget.pause() };

        const loadTrackMetadata = () =>
          widget.getCurrentSound((sound) => {
            if (!active || !sound) return;
            const waveform = sound.waveform_url || sound.waveformUrl;
            if (waveform) setWaveformUrl(waveform);
            if (!post.coverUrl && sound.artwork_url) {
              setDynamicCoverUrl(upgradeArtworkUrl(sound.artwork_url));
            }
          });

        widget.bind(Widget.Events.READY, () => {
          if (!active) return;
          setWidgetReady(true);
          loadTrackMetadata();
          widget.getDuration((duration) => {
            if (active && Number.isFinite(duration) && duration > 0) widgetDuration = duration;
          });
          if (pendingAutoPlayRef.current) {
            pendingAutoPlayRef.current = false;
            widget.play();
          }
        });
        widget.bind(Widget.Events.PLAY, () => {
          loadTrackMetadata();
          claimAudio(widgetControllerRef.current);
          if (active) setPlaying(true);
        });
        widget.bind(Widget.Events.PAUSE, () => {
          releaseAudio(widgetControllerRef.current);
          if (active) setPlaying(false);
        });
        widget.bind(Widget.Events.FINISH, () => {
          releaseAudio(widgetControllerRef.current);
          if (!active) return;
          advanceToNext();
        });
        widget.bind(Widget.Events.PLAY_PROGRESS, (event) => {
          const duration = event?.duration || widgetDuration;
          const currentPosition = event?.currentPosition;
          if (active && duration > 0 && Number.isFinite(currentPosition)) {
            setProgress(Math.max(0, Math.min(1, currentPosition / duration)));
          }
        });
      })
      .catch(() => {
        if (active) setWidgetError(true);
      });

    return () => {
      active = false;
      if (widget) {
        try {
          widget.pause();
        } catch {}
        releaseAudio(widgetControllerRef.current);
      }
      widgetRef.current = null;
      widgetControllerRef.current = null;
    };
  }, [usesSoundCloud, shouldLoadSoundCloud, activeTrack.soundcloudUrl, activeIndex, tracks.length, post.coverUrl]);

  useEffect(() => {
    if (usesSoundCloud || !activeTrack.mediaUrl || !pendingAutoPlayRef.current) return;
    const audio = audioRef.current;
    if (!audio) return;
    pendingAutoPlayRef.current = false;
    claimAudio(audio);
    audio.play().then(() => setPlaying(true)).catch(() => {
      releaseAudio(audio);
      setPlaying(false);
    });
  }, [usesSoundCloud, activeTrack.mediaUrl, activeIndex]);

  function togglePlayback() {
    if (usesSoundCloud) {
      const widget = widgetRef.current;
      if (!widgetReady || !widget) return;
      if (playing) widget.pause();
      else widget.play();
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      claimAudio(audio);
      audio
        .play()
        .then(() => setPlaying(true))
        .catch(() => {
          releaseAudio(audio);
          setPlaying(false);
        });
    } else {
      audio.pause();
      releaseAudio(audio);
      setPlaying(false);
    }
  }

  function selectTrack(index) {
    if (index === activeIndex) {
      togglePlayback();
      return;
    }
    pendingAutoPlayRef.current = true;
    setPlaying(false);
    setProgress(0);
    setLocalProgress(0);
    setWaveformUrl('');
    setActiveIndex(index);
  }

  function seekSoundCloud(ratio) {
    setProgress(ratio);
    const widget = widgetRef.current;
    if (widget) widget.getDuration((duration) => widget.seekTo(duration * ratio));
  }

  const iframeSrc = usesSoundCloud
    ? `https://w.soundcloud.com/player/?url=${encodeURIComponent(activeTrack.soundcloudUrl)}&auto_play=${pendingAutoPlayRef.current ? 'true' : 'false'}&hide_related=true&visual=false&show_comments=false&show_user=false&show_reposts=false&show_teaser=false&sharing=false&download=false&buying=false&liking=false&show_playcount=false`
    : undefined;

  return (
    <div className="audio-post" ref={audioPostRef} style={{ '--wave-accent': coverAccent }}>
      {activeTrack.mediaUrl && (
        <audio
          key={activeTrack.mediaUrl}
          ref={audioRef}
          src={activeTrack.mediaUrl}
          crossOrigin="anonymous"
          preload="none"
          loop={tracks.length === 1}
          onTimeUpdate={(event) => {
            const audio = event.currentTarget;
            if (audio.duration) setLocalProgress(audio.currentTime / audio.duration);
          }}
          onEnded={() => {
            releaseAudio(audioRef.current);
            advanceToNext();
          }}
          onPause={() => {
            setPlaying(false);
            releaseAudio(audioRef.current);
          }}
        />
      )}

      {shouldLoadSoundCloud && (
        <iframe
          key={activeTrack.soundcloudUrl}
          ref={iframeRef}
          className="soundcloud-widget-frame"
          title={`SoundCloud player: ${activeTrack.title}`}
          allow="autoplay"
          loading="eager"
          src={iframeSrc}
        />
      )}

      <div className={resolvedCover ? 'audio-cover has-artwork' : 'audio-cover'} data-frag="panel">
        {resolvedCover ? (
          <>
            <div
              className="audio-cover-backdrop"
              style={{ backgroundImage: `url(${resolvedCover})` }}
              aria-hidden="true"
            />
            <img
              className="audio-cover-art"
              src={resolvedCover}
              alt={post.coverAlt || `${activeTrack.title} — обложка релиза`}
              data-frag="panel"
              onError={() => setCoverFailed(true)}
            />
          </>
        ) : (
          <>
            <div className="cover-orb" data-frag="dot" />
            <span className="cover-mark">O.</span>
          </>
        )}
        <span className="cover-label">
          {post.albumTitle ? `ONE DOPE • ${post.albumTitle}` : tracks.length > 1 ? `ONE DOPE • ${tracks.length} ТРЕКОВ` : 'ONEDOPEA • AUDIO'}
        </span>
      </div>

      <div className="audio-controls">
        <button
          type="button"
          className="play-button"
          data-frag="dot"
          onClick={togglePlayback}
          disabled={usesSoundCloud && !widgetReady && !widgetError}
          aria-label={playing ? 'Пауза' : 'Воспроизвести'}
        >
          {playing ? 'Ⅱ' : '▶'}
        </button>
        <div className="audio-details" data-frag="lines">
          <strong>{activeTrack.title}</strong>
          <span>
            {activeTrack.audioBy || post.audioBy || 'ONE DOPE'} · {usesSoundCloud ? 'SoundCloud' : 'MP3'}
            {tracks.length > 1 ? ` · Трек ${activeIndex + 1} из ${tracks.length}` : ''}
          </span>
        </div>
        <span className="audio-duration">
          {widgetError
            ? 'ОШИБКА ПЛЕЕРА'
            : playing
              ? 'PLAYING'
              : usesSoundCloud && !widgetReady
                ? 'ЗАГРУЗКА…'
                : 'AUDIO'}
        </span>
      </div>

      <Waveform
        audioRef={audioRef}
        src={activeTrack.mediaUrl}
        waveformUrl={waveformUrl}
        progress={usesSoundCloud ? progress : localProgress}
        onSeek={usesSoundCloud ? seekSoundCloud : undefined}
        onProgressChange={usesSoundCloud ? undefined : setLocalProgress}
        accentColor={coverAccent}
        playing={playing}
      />

      {post.albumUrl && (
        <div className="sc-link-row"><span>{post.albumTitle}</span><a href={post.albumUrl} target="_blank" rel="noreferrer">Открыть EP на SoundCloud ↗</a></div>
      )}
      {tracks.length > 1 ? (
        <div className="audio-tracklist" role="list" aria-label="Список треков">
          {tracks.map((track, idx) => {
            const isCurrent = idx === activeIndex;
            const isTrackPlaying = isCurrent && playing;
            return (
              <div
                key={track.id || track.soundcloudUrl || idx}
                role="listitem"
                data-frag="chip"
                className={isCurrent ? 'audio-track-row active' : 'audio-track-row'}
              >
                <button
                  type="button"
                  className="audio-track-select"
                  onClick={() => selectTrack(idx)}
                  aria-label={`${isTrackPlaying ? 'Пауза' : 'Включить'} ${track.title}`}
                >
                  <span className="audio-track-num">
                    {isTrackPlaying ? '❚❚' : isCurrent ? '▶' : String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="audio-track-meta">
                    <strong>{track.title}</strong>
                    <small>{track.subtitle || track.audioBy || 'ONE DOPE'}</small>
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

'use client';

import { useEffect, useRef } from 'react';

const PALETTES = {
  blue: { color: '#eff3fb', glyph: '#dce8ff' },
  red: { color: '#020603', glyph: '#41ff80' },
  silver: { color: '#090909', glyph: '#c8ff36' },
};
const CHARS = '01ｱｲｳｴｵ<>[]{}/*+%#';
const ease = (t) => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);

export default function PillTransition({ theme = 'blue', origin, onComplete }) {
  const canvasRef = useRef(null);
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d', { alpha: true });
    if (!canvas || !ctx) {
      completeRef.current?.();
      return undefined;
    }

    const palette = PALETTES[theme] || PALETTES.blue;
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let started = 0;
    const duration = reduceMotion ? 520 : 1900;
    const cellW = 17;
    const cellH = 21;
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const x0 = origin?.x ?? width * 0.5;
    const y0 = origin?.y ?? height * 0.5;
    const render = (now) => {
      if (!started) started = now;
      const t = Math.min(1, (now - started) / duration);
      const spread = ease(Math.min(1, t / 0.63));
      const fill = ease(Math.max(0, Math.min(1, (t - 0.39) / 0.32)));
      const fade = reduceMotion ? t : ease(Math.max(0, Math.min(1, (t - 0.72) / 0.28)));
      const alpha = 1 - fade;
      ctx.clearRect(0, 0, width, height);
      if (fill > 0) {
        ctx.globalAlpha = alpha * fill;
        ctx.fillStyle = palette.color;
        ctx.fillRect(0, 0, width, height);
      }

      const cols = Math.ceil(width / cellW);
      const rows = Math.ceil(height / cellH);
      const total = cols * rows;
      const count = Math.floor(total * spread);
      ctx.globalAlpha = alpha * (1 - fill * 0.75);
      ctx.fillStyle = palette.glyph;
      ctx.font = '600 13px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < count; i++) {
        // Deterministic shuffled-ish traversal: the glyph cloud expands out from the click.
        const index = (i * 7919) % total;
        const col = index % cols;
        const row = Math.floor(index / cols);
        const x = col * cellW + cellW / 2;
        const y = row * cellH + cellH / 2;
        const dx = x - x0;
        const dy = y - y0;
        const distance = Math.hypot(dx / Math.max(width, 1), dy / Math.max(height, 1));
        if (distance > spread * 1.05 + 0.025) continue;
        const glyph = CHARS[(index * 13 + Math.floor(now / 90)) % CHARS.length];
        ctx.globalAlpha = alpha * (1 - fill * 0.82) * (0.55 + Math.random() * 0.45);
        ctx.fillText(glyph, x, y);
      }
      if (t < 1) frame = requestAnimationFrame(render);
      else completeRef.current?.();
    };
    frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [theme, origin]);

  return <canvas className="pill-transition" ref={canvasRef} aria-hidden="true" />;
}

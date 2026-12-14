'use client';

import { useEffect, useRef } from 'react';

const PALETTES = {
  blue: { color: '#eff3fb', glyph: '#dce8ff' },
  red: { color: '#020603', glyph: '#41ff80' },
  silver: { color: '#090909', glyph: '#c8ff36' },
};
const CHARS = '01ｱｲｳｴｵ<>[]{}/*+%#';
const clamp01 = (value) => Math.max(0, Math.min(1, value));
const ease = (value) => 1 - Math.pow(1 - clamp01(value), 3);

function makeCells(width, height, cellW, cellH, origin) {
  const cells = [];
  for (let y = cellH / 2; y < height + cellH; y += cellH) {
    for (let x = cellW / 2; x < width + cellW; x += cellW) {
      cells.push({ x, y, distance: Math.hypot(x - origin.x, y - origin.y) });
    }
  }
  return cells.sort((a, b) => a.distance - b.distance);
}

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
    const duration = reduceMotion ? 520 : 1900;
    const cellW = 16;
    const cellH = 19;
    let frame = 0;
    let started = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let cells = [];
    let denseCells = [];
    let x0 = 0;
    let y0 = 0;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      x0 = Math.max(0, Math.min(width, origin?.x ?? width * 0.5));
      y0 = Math.max(0, Math.min(height, origin?.y ?? height * 0.5));
      cells = makeCells(width, height, cellW, cellH, { x: x0, y: y0 });
      // A finer second layer provides the extra multiplication after the screen is 35% covered.
      denseCells = makeCells(width, height, 9, 11, { x: x0, y: y0 });
    };

    const render = (now) => {
      if (!started) started = now;
      const t = clamp01((now - started) / duration);
      const progress = reduceMotion ? ease(t) : t;
      const threshold = 0.35;
      const stageOne = ease(Math.min(1, progress / 0.48)) * threshold;
      const stageTwo = ease(Math.max(0, (progress - 0.48) / 0.52));
      const coverage = threshold + (1 - threshold) * stageTwo;
      const smallCount = Math.floor(cells.length * (progress < 0.48 ? stageOne : coverage));
      const largeCount = Math.floor(denseCells.length * stageTwo * 0.58);
      const backdrop = progress < 0.48 ? 0 : 0.82 * stageTwo;

      ctx.clearRect(0, 0, width, height);
      if (backdrop > 0) {
        ctx.globalAlpha = backdrop;
        ctx.fillStyle = palette.color;
        ctx.fillRect(0, 0, width, height);
      }

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = palette.glyph;
      const growth = progress < 0.48 ? 1 : 1 + 0.7 * stageTwo;
      ctx.font = `700 ${Math.round(13 * growth)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      for (let i = 0; i < smallCount; i++) {
        const cell = cells[i];
        const flicker = 0.58 + 0.42 * Math.abs(Math.sin(now * 0.012 + i * 12.9898));
        ctx.globalAlpha = (1 - backdrop * 0.28) * flicker;
        ctx.fillText(CHARS[(i * 13 + Math.floor(now / 75)) % CHARS.length], cell.x, cell.y);
      }

      if (stageTwo > 0) {
        ctx.font = `600 ${Math.max(8, Math.round(10 + 5 * stageTwo))}px ui-monospace, SFMono-Regular, Menlo, monospace`;
        for (let i = 0; i < largeCount; i++) {
          const cell = denseCells[i];
          const flicker = 0.38 + 0.62 * Math.abs(Math.sin(now * 0.017 + i * 4.321));
          ctx.globalAlpha = (1 - backdrop * 0.18) * flicker;
          ctx.fillText(CHARS[(i * 7 + Math.floor(now / 58)) % CHARS.length], cell.x, cell.y);
        }
      }
      ctx.globalAlpha = 1;

      if (t < 1) frame = requestAnimationFrame(render);
      else completeRef.current?.();
    };

    resize();
    window.addEventListener('resize', resize);
    frame = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [theme, origin]);

  return <canvas className="pill-transition" ref={canvasRef} aria-hidden="true" />;
}

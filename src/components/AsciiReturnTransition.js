'use client';

import { useEffect, useRef } from 'react';

const PALETTES = {
  red: { page: '#020603', glyph: '#43ff8d' },
  blue: { page: '#eff3fb', glyph: '#6e86df' },
  silver: { page: '#090909', glyph: '#c8ff36' },
};
const HOME = '#02040b';
const GLYPHS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZｱｲｳｴｵ<>[]{}/*+=#%';
const clamp01 = (n) => Math.max(0, Math.min(1, n));
const easeOut = (n) => 1 - Math.pow(1 - clamp01(n), 3);

export default function AsciiReturnTransition({ theme, origins = [], onComplete }) {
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
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const duration = reducedMotion ? 520 : 1850;
    const cellW = 16;
    const cellH = 19;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = 0;
    let height = 0;
    let cells = [];
    let started = 0;
    let raf = 0;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const points = (origins.length ? origins : [{ x: width / 2, y: height / 2 }])
        .slice(0, 18)
        .map(({ x, y }) => ({ x: Math.max(0, Math.min(width, x)), y: Math.max(0, Math.min(height, y)) }));
      cells = [];
      const maxDistance = Math.hypot(width, height);
      for (let y = cellH / 2; y < height + cellH; y += cellH) {
        for (let x = cellW / 2; x < width + cellW; x += cellW) {
          let distance = maxDistance;
          for (const point of points) distance = Math.min(distance, Math.hypot(x - point.x, y - point.y));
          cells.push({ x, y, distance });
        }
      }
      cells.sort((a, b) => a.distance - b.distance);
    }

    function mixHex(fromHex, toHex, amount) {
      const from = fromHex.match(/[0-9a-f]{2}/gi).map((part) => parseInt(part, 16));
      const to = toHex.match(/[0-9a-f]{2}/gi).map((part) => parseInt(part, 16));
      const t = clamp01(amount);
      return `rgb(${from.map((value, i) => Math.round(value + (to[i] - value) * t)).join(',')})`;
    }

    function draw(now) {
      if (!started) started = now;
      const progress = clamp01((now - started) / duration);
      const spread = easeOut(Math.min(1, progress / (reducedMotion ? 0.55 : 0.63)));
      const count = Math.floor(cells.length * spread);
      const solid = reducedMotion ? spread : easeOut((progress - 0.59) / 0.16);
      const morph = reducedMotion ? spread : easeOut((progress - 0.75) / 0.23);

      ctx.clearRect(0, 0, width, height);
      if (solid > 0) {
        ctx.globalAlpha = solid;
        ctx.fillStyle = mixHex(palette.page, HOME, morph);
        ctx.fillRect(0, 0, width, height);
      }
      ctx.globalAlpha = 1 - solid;
      ctx.fillStyle = palette.glyph;
      ctx.font = '600 13px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < count; i++) {
        const cell = cells[i];
        ctx.fillText(GLYPHS[(i * 17 + Math.floor(now / 75)) % GLYPHS.length], cell.x, cell.y);
      }
      ctx.globalAlpha = 1;

      if (progress < 1) raf = requestAnimationFrame(draw);
      else completeRef.current?.();
    }

    resize();
    window.addEventListener('resize', resize);
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [theme, origins]);

  return <canvas className="ascii-return-transition" ref={canvasRef} aria-hidden="true" />;
}

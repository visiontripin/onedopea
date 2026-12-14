'use client';

import { useEffect, useRef } from 'react';

const GLYPHS = '01<>[]{}/*+#%ｱｲｳｴｵ';
const clamp = (value) => Math.max(0, Math.min(1, value));
const ease = (value) => 1 - Math.pow(1 - clamp(value), 3);

export default function AsciiPressTransition({ origin, color = '#7e9bea', onComplete }) {
  const canvasRef = useRef(null);
  const completeRef = useRef(onComplete);
  completeRef.current = onComplete;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) {
      completeRef.current?.();
      return undefined;
    }

    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      completeRef.current?.();
      return undefined;
    }

    const started = performance.now();
    const duration = 1250;
    const cellW = 15;
    const cellH = 18;
    let frame = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let cells = [];
    let denseCells = [];

    const makeCells = (w, h, cw, ch) => {
      const list = [];
      for (let y = ch / 2; y < h + ch; y += ch) {
        for (let x = cw / 2; x < w + cw; x += cw) {
          list.push({ x, y, distance: Math.hypot(x - origin.x, y - origin.y) });
        }
      }
      return list.sort((a, b) => a.distance - b.distance);
    };
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cells = makeCells(width, height, cellW, cellH);
      denseCells = makeCells(width, height, 8, 10);
    };

    const draw = (now) => {
      const progress = clamp((now - started) / duration);
      const firstPhase = ease(Math.min(1, progress / 0.54)) * 0.35;
      const secondPhase = ease(Math.max(0, (progress - 0.54) / 0.46));
      const coverage = progress < 0.54 ? firstPhase : 0.35 + 0.65 * secondPhase;
      const smallCount = Math.floor(cells.length * coverage);
      const extraCount = Math.floor(denseCells.length * secondPhase * 0.5);
      const size = progress < 0.54 ? 12 : 12 + 9 * secondPhase;
      const backdrop = secondPhase * 0.58;

      ctx.clearRect(0, 0, width, height);
      if (backdrop > 0) {
        ctx.globalAlpha = backdrop;
        ctx.fillStyle = '#101827';
        ctx.fillRect(0, 0, width, height);
      }
      ctx.fillStyle = color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `700 ${Math.round(size)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      for (let i = 0; i < smallCount; i++) {
        const cell = cells[i];
        const flicker = 0.56 + 0.44 * Math.abs(Math.sin(now * 0.013 + i * 9.71));
        ctx.globalAlpha = flicker;
        ctx.fillText(GLYPHS[(i * 13 + Math.floor(now / 60)) % GLYPHS.length], cell.x, cell.y);
      }
      ctx.font = `600 ${Math.max(8, Math.round(10 + 5 * secondPhase))}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      for (let i = 0; i < extraCount; i++) {
        const cell = denseCells[i];
        const flicker = 0.32 + 0.68 * Math.abs(Math.sin(now * 0.019 + i * 4.17));
        ctx.globalAlpha = flicker;
        ctx.fillText(GLYPHS[(i * 7 + Math.floor(now / 48)) % GLYPHS.length], cell.x, cell.y);
      }
      ctx.globalAlpha = 1;

      if (progress < 1) frame = requestAnimationFrame(draw);
      else completeRef.current?.();
    };

    resize();
    window.addEventListener('resize', resize);
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [color, origin]);

  return <canvas className="ascii-press-transition" ref={canvasRef} aria-hidden="true" />;
}

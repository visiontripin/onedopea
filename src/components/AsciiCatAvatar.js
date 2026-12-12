'use client';

import { useEffect, useRef } from 'react';

const GLYPHS = 'Z8A0+|./<>*';
const HEAD_COLORS = ['#4c639d', '#6077b3', '#7965a8', '#3e806f'];
const MINI_COLORS = ['#e3f4ff', '#a7ffdd', '#e4d8ff', '#c5d6ff'];

function insideTriangle(x, y, a, b, c) {
  const sign = (p1, p2, px, py) => (px - p2[0]) * (p1[1] - p2[1]) - (p1[0] - p2[0]) * (py - p2[1]);
  const d1 = sign(a, b, x, y);
  const d2 = sign(b, c, x, y);
  const d3 = sign(c, a, x, y);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
}

function catPart(x, y) {
  const dx = (x - 0.5) / 0.325;
  const dy = (y - 0.60) / 0.31;
  const face = dx * dx + dy * dy <= 1;
  const leftEar = insideTriangle(x, y, [0.075, 0.47], [0.105, 0.25], [0.32, 0.40]);
  const rightEar = insideTriangle(x, y, [0.925, 0.47], [0.895, 0.25], [0.68, 0.40]);
  return face || leftEar || rightEar;
}

function drawCat(canvas, time, mini) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const rect = canvas.getBoundingClientRect();
  const width = rect.width;
  const height = rect.height;
  if (!width || !height) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const pixelWidth = Math.round(width * dpr);
  const pixelHeight = Math.round(height * dpr);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const columns = mini ? 9 : Math.max(13, Math.min(25, Math.round(width / 6.7)));
  const rows = Math.round(columns * height / width);
  const cellW = width / columns;
  const cellH = height / rows;
  const fontSize = Math.max(mini ? 3.2 : 5.5, Math.min(cellW, cellH) * 0.94);
  const blinkPhase = (time % 4.2) / 4.2;
  let blink = 0;
  if (blinkPhase > 0.43 && blinkPhase < 0.48) {
    blink = Math.sin(Math.PI * (blinkPhase - 0.43) / 0.05);
  }
  const colors = mini ? MINI_COLORS : HEAD_COLORS;
  const paletteIndex = (time) => Math.floor(time * 3.2) % GLYPHS.length;

  ctx.save();
  ctx.translate(width / 2, height / 2 + Math.sin(time * 1.35) * height * 0.012);
  ctx.rotate(Math.sin(time * 0.82) * 0.035);
  ctx.translate(-width / 2, -height / 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;

  for (let row = 0; row < rows; row++) {
    const ny = (row + 0.5) / rows;
    for (let col = 0; col < columns; col++) {
      const nx = (col + 0.5) / columns;
      const x = nx * width;
      const y = ny * height;
      const eye = (nx - 0.32) ** 2 / 0.12 ** 2 + (ny - 0.59) ** 2 / 0.105 ** 2 <= 1
        ? 'left'
        : (nx - 0.68) ** 2 / 0.12 ** 2 + (ny - 0.59) ** 2 / 0.105 ** 2 <= 1 ? 'right' : null;
      const nose = (nx - 0.5) ** 2 / 0.045 ** 2 + (ny - 0.735) ** 2 / 0.035 ** 2 <= 1;
      if (!eye && !nose && !catPart(nx, ny)) continue;

      const glyphIndex = (col * 7 + row * 11 + paletteIndex(time)) % GLYPHS.length;
      let glyph = GLYPHS[glyphIndex];
      let color = colors[(Math.floor(nx * 3) + Math.floor(ny * 3) + Math.floor(time * 1.7)) % colors.length];
      let alpha = 0.82 + 0.18 * Math.sin(time * 2.1 + col * 0.7 + row * 0.4);

      if (nose) {
        glyph = ['+', 'x', '*', '+'][Math.floor(time * 4) % 4];
        color = '#8edb79';
        alpha = 1;
      } else if (eye && blink > 0.12) {
        if (Math.abs(ny - 0.59) > 0.018 + (1 - blink) * 0.075) continue;
        glyph = col % 2 ? '-' : '_';
        color = mini ? '#eff9ff' : '#34466f';
        alpha = 1;
      } else if (eye) {
        const pupil = Math.abs(nx - (eye === 'left' ? 0.32 : 0.68)) < 0.026;
        glyph = pupil ? '|' : ['0', 'O', '<', '>'][Math.floor((col + row + time * 2) % 4)];
        color = pupil ? (mini ? '#334268' : '#28385f') : (mini ? '#f3fbff' : '#edf4ff');
        alpha = 1;
      }

      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillText(glyph, x, y);
    }
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

export default function AsciiCatAvatar({ active = true, mini = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let lastDraw = 0;
    let time = 1.05;

    const paint = () => drawCat(canvas, time, mini);
    const resizeObserver = new ResizeObserver(paint);
    resizeObserver.observe(canvas);
    paint();

    if (active && !reducedMotion) {
      const animate = (now) => {
        if (now - lastDraw >= 55) {
          time = now / 1000;
          paint();
          lastDraw = now;
        }
        frame = requestAnimationFrame(animate);
      };
      frame = requestAnimationFrame(animate);
    }

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
    };
  }, [active, mini]);

  return <canvas className={`ascii-cat-canvas${mini ? ' is-mini' : ''}`} ref={canvasRef} aria-hidden="true" />;
}

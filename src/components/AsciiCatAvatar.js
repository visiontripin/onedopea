'use client';

import { useEffect, useRef, useState } from 'react';
import AsciiPressTransition from './AsciiPressTransition';

const GLYPHS = 'Z8A0+|./<>*';
const HEAD_COLORS = ['#4c639d', '#6077b3', '#7965a8', '#3e806f'];
const MINI_COLORS = ['#e3f4ff', '#a7ffdd', '#e4d8ff', '#c5d6ff'];
const clamp = (value) => Math.max(0, Math.min(1, value));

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

function getPaw(nx, ny) {
  for (const centerX of [0.34, 0.66]) {
    const distance = ((nx - centerX) / 0.105) ** 2 + ((ny - 0.84) / 0.065) ** 2;
    if (distance <= 1) return centerX < 0.5 ? 'left' : 'right';
  }
  return null;
}

function drawCat(canvas, time, mini, interaction) {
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
  if (blinkPhase > 0.43 && blinkPhase < 0.48) blink = Math.sin(Math.PI * (blinkPhase - 0.43) / 0.05);
  const interactionProgress = interaction ? clamp((time * 1000 - interaction.startedAt) / 1250) : 1;
  const manualBlink = interaction ? 0.82 * Math.sin(Math.PI * interactionProgress) : 0;
  const colors = mini ? MINI_COLORS : HEAD_COLORS;
  const paletteIndex = (currentTime) => Math.floor(currentTime * 3.2) % GLYPHS.length;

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
      const nose = (nx - 0.5) ** 2 / 0.055 ** 2 + (ny - 0.735) ** 2 / 0.045 ** 2 <= 1;
      const paw = getPaw(nx, ny);
      if (!eye && !nose && !paw && !catPart(nx, ny)) continue;

      const glyphIndex = (col * 7 + row * 11 + paletteIndex(time)) % GLYPHS.length;
      let glyph = GLYPHS[glyphIndex];
      let color = colors[(Math.floor(nx * 3) + Math.floor(ny * 3) + Math.floor(time * 1.7)) % colors.length];
      let alpha = 0.82 + 0.18 * Math.sin(time * 2.1 + col * 0.7 + row * 0.4);

      if (paw) {
        const pawActive = interaction?.kind === 'paw' && interactionProgress < 1;
        const eyePress = interaction?.kind === 'eye' && interactionProgress < 1;
        const pawPulse = pawActive ? 1 + 0.12 * Math.sin(Math.PI * interactionProgress) : eyePress ? 1.1 : 1;
        glyph = ['o', 'O', '*', '+', '.', ':'][(col + row + Math.floor(time * 8)) % 6];
        color = pawActive ? '#f7ffad' : eyePress ? '#f1eaff' : (mini ? '#eff9ff' : '#e5edff');
        alpha = pawActive ? 1 : 0.88;
        if (pawPulse > 1) {
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(pawPulse, pawPulse);
          ctx.fillStyle = color;
          ctx.globalAlpha = alpha;
          ctx.fillText(glyph, 0, 0);
          ctx.restore();
          continue;
        }
      }

      if (nose) {
        glyph = ['+', 'x', '*', '+'][Math.floor(time * 4) % 4];
        color = '#8edb79';
        alpha = 1;
      } else if (eye) {
        const targetEye = interaction?.kind === 'eye' ? interaction.eye : null;
        const shouldBlink = Math.max(blink, interaction && (interaction.kind !== 'eye' || eye === targetEye) ? manualBlink : 0);
        if (shouldBlink > 0.12) {
          if (Math.abs(ny - 0.59) > 0.018 + (1 - shouldBlink) * 0.075) continue;
          glyph = col % 2 ? '-' : '_';
          color = mini ? '#eff9ff' : '#34466f';
          alpha = 1;
        } else {
          const pupil = Math.abs(nx - (eye === 'left' ? 0.32 : 0.68)) < 0.026;
          glyph = pupil ? '|' : ['0', 'O', '<', '>'][Math.floor((col + row + time * 2) % 4)];
          color = pupil ? (mini ? '#334268' : '#28385f') : (mini ? '#f3fbff' : '#edf4ff');
          alpha = 1;
        }
      }

      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillText(glyph, x, y);
    }
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function classifyPress(nx, ny) {
  const eye = (centerX) => ((nx - centerX) / 0.13) ** 2 + ((ny - 0.59) / 0.12) ** 2 <= 1;
  if (eye(0.32)) return { kind: 'eye', eye: 'left', color: '#a7c3ff' };
  if (eye(0.68)) return { kind: 'eye', eye: 'right', color: '#d8c4ff' };
  if (((nx - 0.5) / 0.07) ** 2 + ((ny - 0.735) / 0.06) ** 2 <= 1) return { kind: 'nose', color: '#8edb79' };
  if (getPaw(nx, ny)) return { kind: 'paw', color: '#d5f47d' };
  return null;
}

export default function AsciiCatAvatar({ active = true, mini = false }) {
  const canvasRef = useRef(null);
  const interactionRef = useRef(null);
  const paintRef = useRef(null);
  const interactionTimerRef = useRef(null);
  const [transition, setTransition] = useState(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let lastDraw = 0;
    let time = 1.05;

    const paint = () => drawCat(canvas, time, mini, interactionRef.current);
    paintRef.current = paint;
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
      if (interactionTimerRef.current) clearTimeout(interactionTimerRef.current);
      document.documentElement.classList.remove('ascii-cat-eye-press');
    };
  }, [active, mini]);

  const handlePress = (event) => {
    if (mini) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width;
    const ny = (event.clientY - rect.top) / rect.height;
    const target = classifyPress(nx, ny);
    if (!target) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const now = performance.now();
    interactionRef.current = { ...target, startedAt: reducedMotion ? now - 1250 : now };
    paintRef.current?.();
    if (!reducedMotion) {
      const root = document.documentElement;
      if (target.kind === 'eye') root.classList.add('ascii-cat-eye-press');
      if (interactionTimerRef.current) clearTimeout(interactionTimerRef.current);
      interactionTimerRef.current = setTimeout(() => {
        interactionRef.current = null;
        root.classList.remove('ascii-cat-eye-press');
        paintRef.current?.();
      }, 1250);
      setTransition({
        key: now,
        origin: { x: event.clientX, y: event.clientY },
        color: target.color,
      });
    } else {
      interactionRef.current = null;
      paintRef.current?.();
    }
  };

  return (
    <>
      <canvas
        className={`ascii-cat-canvas${mini ? ' is-mini' : ' is-interactive'}`}
        ref={canvasRef}
        aria-hidden={mini ? 'true' : undefined}
        role={mini ? undefined : 'button'}
        tabIndex={mini ? -1 : 0}
        aria-label={mini ? undefined : 'ASCII-кот: нажмите на глаза, лапки или нос'}
        onClick={handlePress}
        onKeyDown={mini ? undefined : (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            const rect = canvasRef.current?.getBoundingClientRect();
            if (rect) handlePress({ clientX: rect.left + rect.width * 0.5, clientY: rect.top + rect.height * 0.735 });
          }
        }}
      />
      {transition && <AsciiPressTransition key={transition.key} origin={transition.origin} color={transition.color} onComplete={() => setTransition(null)} />}
    </>
  );
}

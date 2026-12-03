'use client';

import { useEffect, useRef, useState } from 'react';

const LABELS = ['дни', 'часы', 'минуты', 'секунды'];
const INITIAL = ['00', '00', '00', '00'];

// Верхняя половина старой цифры и нижняя половина новой вращаются вокруг шва.
function FlipDigit({ digit }) {
  const previous = useRef(digit);
  const [flip, setFlip] = useState(null);

  useEffect(() => {
    if (previous.current !== digit) {
      setFlip({ from: previous.current, to: digit });
      previous.current = digit;
    }
  }, [digit]);

  return (
    <span className="since-digit">
      <span className="since-digit-face">{digit}</span>
      {flip && flip.to === digit && (
        <span className="since-flip" key={`${flip.from}-${flip.to}`} aria-hidden="true">
          <span className="since-flip-top"><span>{flip.from}</span></span>
          <span className="since-flip-bottom"><span>{flip.to}</span></span>
        </span>
      )}
    </span>
  );
}

export default function SinceTimer({ hidden = false }) {
  const [values, setValues] = useState(INITIAL);
  const nanosRef = useRef(null);

  useEffect(() => {
    if (hidden) return undefined;
    const start = new Date(2026, 10, 16).getTime();
    // performance.now() даёт дробные миллисекунды, но точность ограничена браузером.
    const originOffset = performance.timeOrigin - start;
    let lastSecond = -1;
    let frameId;

    function frame() {
      const milliseconds = Math.max(0, originOffset + performance.now());
      const totalSeconds = Math.floor(milliseconds / 1000);
      if (totalSeconds !== lastSecond) {
        lastSecond = totalSeconds;
        setValues([
          Math.floor(totalSeconds / 86400),
          Math.floor(totalSeconds / 3600) % 24,
          Math.floor(totalSeconds / 60) % 60,
          totalSeconds % 60,
        ].map((value) => String(value).padStart(2, '0')));
      }
      if (nanosRef.current) {
        nanosRef.current.textContent = String(Math.floor((milliseconds % 1000) * 1e6)).padStart(9, '0');
      }
      frameId = requestAnimationFrame(frame);
    }

    function onVisibility() {
      cancelAnimationFrame(frameId);
      if (!document.hidden) frameId = requestAnimationFrame(frame);
    }
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelAnimationFrame(frameId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [hidden]);

  return (
    <div id="since-timer" className={hidden ? 'is-hidden' : ''} role="timer"
      aria-hidden={hidden} aria-label={`${values[0]} дней, ${values[1]} часов, ${values[2]} минут, ${values[3]} секунд`}>
      <div className="since-grid" aria-hidden="true">
        {values.map((value, index) => (
          <div className="since-group" key={LABELS[index]}>
            {index > 0 && <span className="since-colon">:</span>}
            <div className="since-unit">
              <div className="since-digits">
                {value.split('').map((digit, digitIndex) => <FlipDigit digit={digit} key={digitIndex} />)}
              </div>
              <span className="since-unit-label">{LABELS[index]}</span>
            </div>
          </div>
        ))}
        <div className="since-group since-nanos-group">
          <span className="since-colon">:</span>
          <div className="since-unit">
            <span className="since-nanos" ref={nanosRef}>000000000</span>
            <span className="since-unit-label">наносекунды</span>
          </div>
        </div>
      </div>
    </div>
  );
}

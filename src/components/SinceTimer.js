'use client';

import { useEffect, useState } from 'react';

const LABELS = ['дни', 'часы', 'минуты', 'секунды'];
const INITIAL = ['00', '00', '00', '00'];

function FlipDigit({ digit, previous }) {
  const changing = previous != null && previous !== digit;
  return (
    <span className="since-digit">
      <span className="since-half since-half-top"><span>{digit}</span></span>
      <span className="since-half since-half-bottom"><span>{digit}</span></span>
      {changing && (
        <span className="since-flip" key={`${previous}-${digit}`}>
          <span className="since-half since-half-bottom since-old-bottom"><span>{previous}</span></span>
          <span className="since-half since-half-top since-flip-top"><span>{previous}</span></span>
          <span className="since-half since-half-bottom since-flip-bottom"><span>{digit}</span></span>
        </span>
      )}
    </span>
  );
}

export default function SinceTimer({ hidden = false }) {
  const [clock, setClock] = useState({ values: INITIAL, previous: null });

  useEffect(() => {
    if (hidden) return undefined;
    const start = new Date(2026, 10, 16).getTime();
    let interval;
    let lastSecond = -1;
    function update() {
      const totalSeconds = Math.floor(Math.max(0, Date.now() - start) / 1000);
      if (totalSeconds === lastSecond) return;
      lastSecond = totalSeconds;
      const values = [
        Math.floor(totalSeconds / 86400),
        Math.floor(totalSeconds / 3600) % 24,
        Math.floor(totalSeconds / 60) % 60,
        totalSeconds % 60,
      ].map((value) => String(value).padStart(2, '0'));
      setClock((current) => ({ values, previous: current.ready ? current.values : null, ready: true }));
    }
    function onVisibility() {
      clearInterval(interval);
      if (!document.hidden) {
        update();
        interval = setInterval(update, 250);
      }
    }
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [hidden]);

  const { values, previous } = clock;
  return (
    <div id="since-timer" className={hidden ? 'is-hidden' : ''} role="timer"
      aria-hidden={hidden} aria-label={`${values[0]} дней, ${values[1]} часов, ${values[2]} минут, ${values[3]} секунд`}>
      <div className="since-grid" aria-hidden="true">
        {values.map((value, index) => (
          <div className="since-unit" key={LABELS[index]}>
            <div className="since-digits">
              {value.split('').map((digit, digitIndex) => (
                <FlipDigit key={value.length - digitIndex} digit={digit}
                  previous={previous?.[index]?.at(digitIndex - value.length)} />
              ))}
            </div>
            <span className="since-unit-label">{LABELS[index]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

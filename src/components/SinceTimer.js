'use client';

import { useEffect, useState } from 'react';

// Полные часы сохраняют весь прошедший срок, не сбрасываясь каждые сутки.
function elapsed() {
  const start = new Date(2026, 10, 16).getTime();
  const seconds = Math.floor(Math.max(0, Date.now() - start) / 1000);
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((value) => String(value).padStart(2, '0'));
}

export default function SinceTimer({ hidden = false }) {
  const [values, setValues] = useState(['00', '00', '00']);

  useEffect(() => {
    if (hidden) return undefined;
    let interval;
    function update() { setValues(elapsed()); }
    function onVisibility() {
      clearInterval(interval);
      if (!document.hidden) {
        update();
        interval = setInterval(update, 1000);
      }
    }
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [hidden]);

  const labels = ['часы', 'минуты', 'секунды'];
  return (
    <div id="since-timer" className={hidden ? 'is-hidden' : ''} role="timer"
      aria-hidden={hidden} aria-label={`${values[0]} часов, ${values[1]} минут, ${values[2]} секунд`}>
      <div className="since-grid" aria-hidden="true">
        {values.map((value, index) => (
          <div className="since-group" key={labels[index]}>
            {index > 0 && <span className="since-colon">:</span>}
            <div className="since-unit">
              <div className="since-digits">
                {value.split('').map((digit, digitIndex) => <span className="since-digit" key={digitIndex}>{digit}</span>)}
              </div>
              <span className="since-unit-label">{labels[index]}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

'use client';

import { useEffect, useRef } from 'react';

// Точка отсчёта: 16 ноября 2026, 00:00 по локальному времени зрителя.
const SINCE_YEAR = 2026;
const SINCE_MONTH = 10; // ноябрь (месяцы в Date — с нуля)
const SINCE_DAY = 16;

const DAY_MS = 86400000;
const HOUR_MS = 3600000;
const MINUTE_MS = 60000;

/**
 * Небольшой живой таймер «с 16 ноября 2026» для главного экрана с пилюлями.
 * Дни, часы, минуты, секунды и сотые доли секунды. Обновляется через
 * requestAnimationFrame напрямую в DOM (без ре-рендеров React на каждый кадр),
 * засыпает при скрытой вкладке и когда экран пилюль закрыт.
 */
export default function SinceTimer({ hidden = false }) {
  const daysRef = useRef(null);
  const hoursRef = useRef(null);
  const minutesRef = useRef(null);
  const secondsRef = useRef(null);
  const fractionRef = useRef(null);

  useEffect(() => {
    if (hidden) return undefined;

    const start = new Date(SINCE_YEAR, SINCE_MONTH, SINCE_DAY, 0, 0, 0, 0).getTime();
    const reduceMotion = Boolean(
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
    const units = [
      { el: daysRef.current, prev: null },
      { el: hoursRef.current, prev: null },
      { el: minutesRef.current, prev: null },
      { el: secondsRef.current, prev: null },
    ];
    const fractionEl = fractionRef.current;
    let fractionPrev = null;
    let rafId = 0;

    function setUnit(unit, value) {
      const text = String(value).padStart(2, '0');
      if (!unit.el || unit.prev === text) return;
      const firstPaint = unit.prev === null;
      unit.prev = text;
      unit.el.textContent = text;
      // Лёгкий «тик» цифры при смене значения (кроме первого заполнения).
      if (!firstPaint && !reduceMotion && unit.el.animate) {
        unit.el.animate(
          [
            { transform: 'translateY(-0.5em)', opacity: 0 },
            { transform: 'translateY(0)', opacity: 1 },
          ],
          { duration: 260, easing: 'cubic-bezier(.22,1,.36,1)' }
        );
      }
    }

    function frame() {
      const diff = Math.max(0, Date.now() - start);
      setUnit(units[0], Math.floor(diff / DAY_MS));
      setUnit(units[1], Math.floor(diff / HOUR_MS) % 24);
      setUnit(units[2], Math.floor(diff / MINUTE_MS) % 60);
      setUnit(units[3], Math.floor(diff / 1000) % 60);
      const fraction = String(Math.floor((diff % 1000) / 10)).padStart(2, '0');
      if (fractionEl && fraction !== fractionPrev) {
        fractionPrev = fraction;
        fractionEl.textContent = fraction;
      }
      rafId = requestAnimationFrame(frame);
    }

    function onVisibility() {
      cancelAnimationFrame(rafId);
      if (!document.hidden) rafId = requestAnimationFrame(frame);
    }

    document.addEventListener('visibilitychange', onVisibility);
    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [hidden]);

  return (
    <div
      id="since-timer"
      className={hidden ? 'is-hidden' : ''}
      role="timer"
      aria-hidden={hidden}
      aria-label="Время, прошедшее с 16 ноября 2026 года"
    >
      <div className="since-pill">
        <i className="since-cap" aria-hidden="true" />
        <div className="since-grid" aria-hidden="true">
          <span className="since-unit">
            <b className="since-digits"><span ref={daysRef} className="since-num">00</span></b>
            <i>дн</i>
          </span>
          <span className="since-colon">:</span>
          <span className="since-unit">
            <b className="since-digits"><span ref={hoursRef} className="since-num">00</span></b>
            <i>час</i>
          </span>
          <span className="since-colon">:</span>
          <span className="since-unit">
            <b className="since-digits"><span ref={minutesRef} className="since-num">00</span></b>
            <i>мин</i>
          </span>
          <span className="since-colon">:</span>
          <span className="since-unit">
            <b className="since-digits">
              <span ref={secondsRef} className="since-num">00</span>
              <span className="since-fraction">.<span ref={fractionRef}>00</span></span>
            </b>
            <i>сек</i>
          </span>
        </div>
      </div>
      <span className="since-label">с 16 ноября 2026</span>
    </div>
  );
}

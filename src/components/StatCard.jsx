import React, { useEffect, useRef } from 'react';
import Icon from './Icon';

/**
 * StatCard — glassmorphic stat card with count-up animation.
 *
 * Props:
 *   icon      {string}  — emoji icon
 *   label     {string}  — stat label (rendered in --font-mono)
 *   value     {number}  — current numeric value to animate to
 *   unit      {string}  — short unit suffix (e.g. "pts", "meals")
 *   index     {number}  — 0/1/2 for staggered entrance delay
 *   accent    {boolean} — use --reward coral for the value (points card)
 *   style     {object}  — positioning styles (top/right/left/bottom)
 *
 * DOM Manipulation note:
 *   The number is animated by writing directly to the span's textContent
 *   via requestAnimationFrame — real DOM manipulation, not a CSS trick.
 *   This gives us precise easeOut timing and lets us replay from any
 *   current displayed value when the prop changes mid-session.
 */
export default function StatCard({ icon, label, value = 0, unit = '', index = 0, accent = false, style = {} }) {
  const valueRef  = useRef(null);   // DOM ref to the number span
  const rafRef    = useRef(null);   // requestAnimationFrame handle
  const currentRef = useRef(0);    // currently displayed number

  // easeOut cubic — feels natural for counting up
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);

  /**
   * animateCount — runs a requestAnimationFrame loop from `from` → `to`
   * over `duration` ms, writing directly to valueRef.current.textContent.
   *
   * DOM Manipulation note: we deliberately bypass React state here so
   * each animation frame doesn't trigger a re-render cycle.
   */
  const animateCount = (from, to, duration = 800) => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    const start = performance.now();

    const step = (now) => {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const current  = Math.round(from + (to - from) * easeOut(progress));
      currentRef.current = current;

      if (valueRef.current) {
        valueRef.current.textContent = current;
        // Flash the value element when a live update hits mid-session
        if (progress < 0.05 && from !== 0) {
          valueRef.current.classList.add('flashing');
          setTimeout(() => valueRef.current?.classList.remove('flashing'), 450);
        }
      }

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        currentRef.current = to;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  };

  // On mount: animate from 0 → value
  useEffect(() => {
    animateCount(0, value);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // On value change (live stat update): replay from current displayed value → new value
  useEffect(() => {
    if (currentRef.current !== value) {
      const cardEl = valueRef.current?.closest('.stat-card');
      if (cardEl) {
        // Trigger card-pop animation
        cardEl.classList.add('popping');
        setTimeout(() => cardEl?.classList.remove('popping'), 460);
      }
      animateCount(currentRef.current, value, 600);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return (
    <div
      className="stat-card"
      style={{ '--card-index': index, ...style }}
      aria-label={`${label}: ${value}${unit ? ' ' + unit : ''}`}
    >
      <span className="stat-card-icon" aria-hidden="true">
        {typeof icon === 'string' ? <Icon name={icon} /> : icon}
      </span>
      <div className="stat-card-body">
        <div className={`stat-card-value${accent ? ' accent' : ''}`}>
          {/* DOM manipulation target — textContent set via rAF */}
          <span ref={valueRef} id={`stat-value-${label.replace(/\s+/g,'-').toLowerCase()}`}>0</span>
          {unit && <span className="stat-card-unit">{unit}</span>}
        </div>
        <span className="stat-card-label">{label}</span>
      </div>
    </div>
  );
}

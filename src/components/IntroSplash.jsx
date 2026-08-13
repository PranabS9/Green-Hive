import Icon from './Icon';
import React, { useEffect, useState, useCallback } from 'react';

/**
 * IntroSplash — Minimalist Fade & Slide
 *
 * Sequence:
 *   - Fade in and slide up the logo and text
 *   - Hold for a brief moment
 *   - Fade out
 *
 * prefers-reduced-motion → skipped entirely (handled in App.jsx).
 * Clicking/tapping anywhere skips immediately.
 */

export default function IntroSplash({ onDone }) {
  const [phase, setPhase] = useState('in'); // 'in' | 'visible' | 'out'

  const finish = useCallback(() => {
    setPhase('out');
    setTimeout(() => onDone?.(), 600);
  }, [onDone]);

  useEffect(() => {
    // Phase timeline
    const t1 = setTimeout(() => setPhase('visible'), 100);
    const t2 = setTimeout(finish, 1400);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [finish]);

  return (
    <div
      className={`intro-splash ${phase === 'out' ? 'intro-splash--out' : ''}`}
      aria-hidden="true"
      role="presentation"
      onClick={finish}
      style={{ cursor: 'pointer' }}
    >
      <div className={`intro-splash-content ${phase === 'visible' ? 'intro-splash-content--visible' : ''}`}>
        <div className="intro-minimal-logo">
          <Icon name="leaf" />
        </div>
        <div className="intro-minimal-text">
          <span>Green</span> Hive
        </div>
      </div>
    </div>
  );
}

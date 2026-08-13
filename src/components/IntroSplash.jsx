import Icon from './Icon';
import React, { useEffect, useState, useCallback } from 'react';

/**
 * IntroSplash — enhanced layered animation (~1.8s), fully skippable.
 *
 * Sequence:
 *   0.00–0.50s  Glow ring expands behind mascot
 *   0.00–0.60s  <Icon name="leaf" /> mascot grows from 0.3× + slight unfurl rotate
 *   0.20–0.80s  6 leaf particles drift outward (amber + green)
 *   0.50–1.00s  "Green Hive" wordmark slides up + fades in
 *   0.90–1.20s  Amber underline sweeps left→right
 *   1.20–1.50s  Tagline fades in
 *   1.50–1.80s  Full overlay fades out (slide-up exit)
 *
 * prefers-reduced-motion → skipped entirely (handled in App.jsx).
 * Clicking/tapping anywhere skips immediately.
 */

const PARTICLES = [
  { angle: 30,  dist: 90,  size: 22, emoji: '🍃', delay: 0.2,  color: 'var(--accent)'  },
  { angle: 80,  dist: 110, size: 18, emoji: 'leaf', delay: 0.25, color: 'var(--primary)' },
  { angle: 140, dist: 95,  size: 20, emoji: 'zap', delay: 0.3,  color: 'var(--yellow)'  },
  { angle: 210, dist: 120, size: 24, emoji: 'recycle', delay: 0.4,  color: 'var(--sky)'     },
  { angle: 270, dist: 100, size: 19, emoji: 'zap', delay: 0.28, color: 'var(--yellow)'  },
  { angle: 330, dist: 88,  size: 17, emoji: 'leaf', delay: 0.18, color: 'var(--primary)' },
];

export default function IntroSplash({ onDone }) {
  const [phase, setPhase] = useState('in'); // 'in' | 'particles' | 'words' | 'out'

  const finish = useCallback(() => {
    setPhase('out');
    setTimeout(() => onDone?.(), 500);
  }, [onDone]);

  useEffect(() => {
    // Phase timeline
    const t1 = setTimeout(() => setPhase('particles'), 200);
    const t2 = setTimeout(() => setPhase('words'), 500);
    const t3 = setTimeout(finish, 1500);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [finish]);

  return (
    <div
      className={`intro-splash ${phase === 'out' ? 'intro-splash--out' : ''}`}
      aria-hidden="true"
      role="presentation"
      onClick={finish}
      style={{ cursor: 'pointer' }}
    >
      {/* Soft radial glow */}
      <div className="intro-glow-ring" />

      {/* Drifting leaf/sparkle particles */}
      {PARTICLES.map((p, i) => {
        const rad = (p.angle * Math.PI) / 180;
        const tx = Math.cos(rad) * p.dist;
        const ty = Math.sin(rad) * p.dist;
        return (
          <span
            key={i}
            className={`intro-particle ${phase !== 'in' ? 'intro-particle--fly' : ''}`}
            style={{
              fontSize: p.size,
              '--tx': `${tx}px`,
              '--ty': `${ty}px`,
              animationDelay: `${p.delay}s`,
            }}
            aria-hidden="true"
          >
            <Icon name={p.emoji} />
          </span>
        );
      })}

      <div className="intro-splash-content">
        {/* Mascot leaf — unfurls */}
        <div className="intro-leaf" aria-hidden="true"><Icon name="leaf" /></div>

        {/* Wordmark — slides up */}
        <div className={`intro-wordmark ${phase === 'words' || phase === 'out' ? 'intro-wordmark--visible' : ''}`}>
          <span className="intro-word-green">Green</span>
          <span className="intro-word-hive"> Hive</span>
        </div>

        {/* Amber underline sweep */}
        <div
          className={`intro-underline ${phase === 'words' || phase === 'out' ? 'intro-underline--sweep' : ''}`}
          aria-hidden="true"
        />

        {/* Tagline */}
        <p className={`intro-tagline ${phase === 'words' || phase === 'out' ? 'intro-tagline--visible' : ''}`}>
          Together We Create Change
        </p>

        {/* Skip hint */}
        <p className="intro-skip-hint">tap to skip</p>
      </div>
    </div>
  );
}

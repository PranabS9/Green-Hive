import Icon from './Icon';
import React, { useEffect, useRef, useState } from 'react';

/**
 * TreeHero — the hero illustration that IS the progress indicator.
 *
 * Canopy growth thresholds:
 *   0–49 pts   → base tree
 *   50–149 pts → + left leaf cluster
 *   150–299 pts → + right cluster + blossom bud
 *   300+ pts   → full bloom crown
 *
 * Design intent (simplified):
 *   - No dashed ring border; a soft radial gradient holds the composition.
 *   - Only 2 ambient decorations (one leaf, one cloud) at very low opacity.
 *   - Sun removed — it competed with the tree as a second focal point.
 *   - Recycling icon lives ONLY in the canopy; not repeated on stat cards.
 *   - Background decorations are ambient texture, not visual focal points.
 *
 * DOM Manipulation note:
 *   Leaf particles are created and removed imperatively (appendChild/removeChild)
 *   to avoid unnecessary React reconciler overhead during a brief 1.1 s animation.
 */
export default function TreeHero({ points = 0, justLogged = false }) {
  const containerRef  = useRef(null);
  const prevLoggedRef = useRef(false);
  const [canopyClass, setCanopyClass] = useState('');

  const tier = points >= 300 ? 4 : points >= 150 ? 3 : points >= 50 ? 2 : 1;

  useEffect(() => {
    if (justLogged && !prevLoggedRef.current) {
      setCanopyClass('canopy-pulsing');
      const t = setTimeout(() => setCanopyClass(''), 950);
      spawnLeafParticles(containerRef.current);
      return () => clearTimeout(t);
    }
    prevLoggedRef.current = justLogged;
  }, [justLogged]);

  return (
    <div className="hero-visual" style={{ position: 'relative' }}>
      {/* Soft radial glow ring — replaces the hard dashed circle border */}
      <div className="tree-glow-ring" aria-hidden="true" />

      <div
        className="hero-image-wrap"
        ref={containerRef}
        style={{ overflow: 'visible', position: 'relative', width: '100%', height: '100%' }}
      >
        <svg
          viewBox="0 0 420 420"
          xmlns="http://www.w3.org/2000/svg"
          style={{ width: '100%', height: '100%' }}
          aria-label={`Animated tree — ${tier === 1 ? 'growing' : tier === 2 ? 'leafy' : tier === 3 ? 'blossoming' : 'in full bloom'} — ${points} eco-points earned`}
          role="img"
        >
          <defs>
            {/* Main background — clean radial, no hard edge */}
            <radialGradient id="bg-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%"   stopColor="#EDF7EE" />
              <stop offset="75%"  stopColor="#D4EDDA" />
              <stop offset="100%" stopColor="#C8E6C9" stopOpacity="0.6" />
            </radialGradient>

            {/* Ground ellipse gradient */}
            <radialGradient id="ground-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%"   stopColor="#A5D6A7" />
              <stop offset="100%" stopColor="#81C784" stopOpacity="0.3" />
            </radialGradient>

            {/* Soft inner glow for canopy when blossoming */}
            <filter id="canopy-soft" x="-10%" y="-10%" width="120%" height="120%">
              <feGaussianBlur in="SourceAlpha" stdDeviation="4" result="blur" />
              <feColorMatrix in="blur" type="matrix"
                values="0 0 0 0 0.18  0 0 0 0 0.49  0 0 0 0 0.20  0 0 0 0.35 0"
                result="glow" />
              <feMerge><feMergeNode in="glow" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          {/* ── Background circle — soft, no stroke ── */}
          <circle cx="210" cy="210" r="205" fill="url(#bg-grad)" />

          {/* Ground — gentle ellipse */}
          <ellipse cx="210" cy="358" rx="145" ry="22" fill="url(#ground-grad)" />

          {/* Grass tufts — very subtle, ambient only */}
          <g opacity="0.35">
            <path d="M120 354 Q122 346 124 354" stroke="#66BB6A" strokeWidth="1.8" fill="none" />
            <path d="M126 354 Q128 343 130 354" stroke="#4CAF50" strokeWidth="1.8" fill="none" />
            <path d="M290 354 Q292 345 294 354" stroke="#66BB6A" strokeWidth="1.8" fill="none" />
            <path d="M296 354 Q298 349 300 354" stroke="#4CAF50" strokeWidth="1.8" fill="none" />
          </g>

          {/* Tree trunk */}
          <rect x="197" y="252" width="26" height="90" rx="9" fill="#8D6E63" />
          <path d="M201 268 Q206 273 201 278" stroke="#6D4C41" strokeWidth="1.4" fill="none" opacity="0.4" />
          <path d="M203 288 Q208 293 203 298" stroke="#6D4C41" strokeWidth="1.4" fill="none" opacity="0.4" />

          {/* ── Animated canopy ── */}
          <g className={`tree-breathe ${canopyClass}`} filter={tier >= 3 ? 'url(#canopy-soft)' : undefined}>
            {/* Base canopy — tier 1+ */}
            <circle cx="210" cy="206" r="76"  fill="#4CAF50" />
            <circle cx="170" cy="232" r="50"  fill="#66BB6A" />
            <circle cx="250" cy="232" r="50"  fill="#66BB6A" />
            <circle cx="210" cy="170" r="56"  fill="#2E7D32" />

            {/* Tier 2: left cluster */}
            {tier >= 2 && (
              <g>
                <circle cx="142" cy="202" r="33" fill="#388E3C" opacity="0.88" />
                <circle cx="152" cy="184" r="22" fill="#43A047" opacity="0.82" />
              </g>
            )}

            {/* Tier 3: right cluster + blossom bud */}
            {tier >= 3 && (
              <g>
                <circle cx="278" cy="202" r="33" fill="#388E3C" opacity="0.88" />
                <circle cx="268" cy="184" r="22" fill="#43A047" opacity="0.82" />
                <circle cx="210" cy="142" r="13" fill="#F8BBD9" opacity="0.82" />
                <circle cx="210" cy="142" r="7"  fill="#F48FB1" />
              </g>
            )}

            {/* Tier 4: full bloom crown */}
            {tier >= 4 && (
              <g>
                <circle cx="210" cy="127" r="20" fill="#F8BBD9" opacity="0.65" />
                <circle cx="190" cy="148" r="14" fill="#F48FB1" opacity="0.72" />
                <circle cx="230" cy="148" r="14" fill="#F48FB1" opacity="0.72" />
                <circle cx="210" cy="110" r="8"  fill="#FCE4EC" />
                <circle cx="198" cy="117" r="7"  fill="#FCE4EC" />
                <circle cx="222" cy="117" r="7"  fill="#FCE4EC" />
                <circle cx="210" cy="127" r="5"  fill="#E91E63" />
              </g>
            )}

            {/* Recycling icon — the ONE place it lives */}
            <text
              x="210" y="222"
              textAnchor="middle"
              fontSize="42"
              className={justLogged ? 'recycle-spin-burst' : 'recycle-spin-idle'}
              style={{ userSelect: 'none' }}
              aria-hidden="true"
            >
              <Icon name="recycle" />
            </text>
          </g>

          {/* ── Ambient decorations — very low opacity, large drift period ── */}
          {/* Single leaf — left side, ambient texture only */}
          <text
            x="62" y="130"
            fontSize="20"
            opacity="0.20"
            style={{ animation: 'decor-drift 11s ease-in-out infinite', animationDelay: '-1.5s' }}
            aria-hidden="true"
          >🍃</text>

          {/* Single small cloud — top right, barely visible */}
          <text
            x="296" y="68"
            fontSize="22"
            opacity="0.15"
            style={{ animation: 'decor-drift 14s ease-in-out infinite', animationDelay: '-5s' }}
            aria-hidden="true"
          >☁️</text>

          {/* Growth tier progress arc — thin, only shows when points > 0 */}
          {points > 0 && (
            <circle
              cx="210" cy="210" r="200"
              fill="none"
              stroke="#4CAF50"
              strokeWidth="2.5"
              strokeDasharray={`${Math.min((points / 300) * 1257, 1257)} 1257`}
              strokeLinecap="round"
              transform="rotate(-90 210 210)"
              opacity="0.25"
            />
          )}
        </svg>
      </div>
    </div>
  );
}

/**
 * spawnLeafParticles — direct DOM write.
 * Creates 6 leaf nodes, plays CSS animation, removes after 1.2 s.
 * DOM Manipulation note: done imperatively to keep the animation
 * loop outside the React reconciler for precise timing.
 */
function spawnLeafParticles(container) {
  if (!container) return;
  [<><Icon name="leaf" /> 🍃', ' </>, <><Icon name="sprout" /> 🍀', ' </>, <><Icon name="leaf" /> 🍃', ' </>].forEach((leaf, i) => {
    const el = document.createElement('span');
    el.className = 'leaf-particle';
    el.textContent = leaf;
    el.style.left  = `${30 + Math.random() * 40}%`;
    el.style.top   = `${20 + Math.random() * 35}%`;
    el.style.animationDelay = `${i * 0.08}s`;
    el.style.fontSize = `${0.65 + Math.random() * 0.45}rem`;
    container.appendChild(el);
    setTimeout(() => {
      if (container.contains(el)) container.removeChild(el);
    }, 1300 + i * 80);
  });
}

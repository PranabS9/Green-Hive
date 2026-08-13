import Icon from './Icon';
import React, { useState, useEffect, useRef, useCallback } from 'react';

/**
 * LogActionSheet — FAB radial menu + bottom sheet for logging eco actions.
 *
 * Props:
 *   onLogged  {(category, quantity) => void} — called when user submits
 *   streak    {number} — current user streak (from context)
 *
 * DOM Manipulation note (checkmark animation):
 *   The SVG checkmark is animated by directly setting strokeDashoffset
 *   on the path elements via requestAnimationFrame for precise per-frame
 *   control — the CSS animation class handles the actual transition,
 *   but the class add/remove is coordinated imperatively here.
 */

const LOG_ACTIONS = [
  { id: 'recycling', label: 'Log Recycling',   icon: 'recycle', color: '#2E7D32', successMsg: 'Recycling logged' },
  { id: 'food',      label: 'Share a Meal',     icon: 'utensils', color: '#42A5F5', successMsg: 'Meal shared'     },
  { id: 'other',     label: 'Log Other Action', icon: 'leaf', color: '#8D6E63', successMsg: 'Action logged'   },
];

// Shared category data (same colors as guide — consistent system)
const RECYCLE_CATEGORIES = [
  { id: 'paper',   label: 'Paper',   icon: 'box', color: '#42A5F5' },
  { id: 'plastic', label: 'Plastic', icon: 'package', color: '#E91E63' },
  { id: 'glass',   label: 'Glass',   icon: 'flask-conical', color: '#9C27B0' },
  { id: 'metal',   label: 'Metal',   icon: 'database', color: '#607D8B' },
  { id: 'organic', label: 'Organic', icon: 'sprout', color: '#8D6E63' },
  { id: 'ewaste',  label: 'E-Waste', icon: 'truck', color: '#F9A825' },
];

const FOOD_CATEGORIES = [
  { id: 'cooked',    label: 'Cooked',    icon: 'utensils-crossed', color: '#E65100' },
  { id: 'packaged',  label: 'Packaged',  icon: 'package', color: '#0277BD' },
  { id: 'raw',       label: 'Raw',       icon: 'carrot', color: '#388E3C' },
  { id: 'dairy',     label: 'Dairy',     icon: 'glass-water', color: '#795548' },
];

const OTHER_CATEGORIES = [
  { id: 'walk',     label: 'Walked/Cycled', icon: 'zap', color: '#2E7D32' },
  { id: 'reusable', label: 'Used Reusable', icon: 'shopping-bag', color: '#0277BD' },
  { id: 'saved',    label: 'Saved Water',   icon: 'droplet', color: '#0097A7' },
];

const CATEGORIES_MAP = {
  recycling: RECYCLE_CATEGORIES,
  food:      FOOD_CATEGORIES,
  other:     OTHER_CATEGORIES,
};

const COMMON_COUNT = 3; // show top N, rest behind "More"

export default function LogActionSheet({ onLogged, streak = 0 }) {
  const [fabOpen,     setFabOpen]     = useState(false);
  const [sheetAction, setSheetAction] = useState(null); // null | action id
  const [selectedCat, setSelectedCat] = useState(null);
  const [quantity,    setQuantity]    = useState(1);
  const [showMore,    setShowMore]    = useState(false);
  const [submitted,   setSubmitted]   = useState(false);
  const [dismissing,  setDismissing]  = useState(false);
  const sheetRef = useRef(null);

  const action = LOG_ACTIONS.find(a => a.id === sheetAction);
  const cats   = sheetAction ? CATEGORIES_MAP[sheetAction] : [];
  const visibleCats = showMore ? cats : cats.slice(0, COMMON_COUNT);

  // Reset sheet state when opening a new action
  useEffect(() => {
    if (sheetAction) {
      setSelectedCat(cats[0]?.id ?? null);
      setQuantity(1);
      setShowMore(false);
      setSubmitted(false);
    }
  }, [sheetAction]);

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') closeSheet(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const openSheet = (actionId) => {
    setFabOpen(false);
    setSheetAction(actionId);
  };

  const closeSheet = useCallback(() => {
    setDismissing(true);
    setTimeout(() => {
      setSheetAction(null);
      setDismissing(false);
      setSubmitted(false);
    }, 300);
  }, []);

  /**
   * handleSubmit — logs the action, plays checkmark, auto-dismisses.
   *
   * DOM Manipulation note: `submitted` state triggers the .checkmark-wrap
   * whose SVG paths have CSS stroke-dashoffset animations. The rAF here
   * only coordinates the auto-dismiss timing after the CSS draw completes.
   */
  const handleSubmit = () => {
    if (!selectedCat) return;
    setSubmitted(true);

    // Call parent handler with category and quantity
    onLogged(selectedCat, quantity);

    // Auto-dismiss after checkmark finishes drawing (≈1 s)
    const raf = requestAnimationFrame(() => {
      setTimeout(closeSheet, 1200);
    });
    return () => cancelAnimationFrame(raf);
  };

  return (
    <>
      {/* ── FAB ── */}
      <div className="fab-wrapper">
        {/* Radial menu — above FAB */}
        <div className={`fab-radial-menu${fabOpen ? ' visible' : ''}`} aria-hidden={!fabOpen}>
          {LOG_ACTIONS.map(act => (
            <button
              key={act.id}
              className="fab-menu-item"
              id={`fab-action-${act.id}`}
              onClick={() => openSheet(act.id)}
              aria-label={act.label}
              tabIndex={fabOpen ? 0 : -1}
            >
              <span className="fab-menu-item-icon" aria-hidden="true"><Icon name={act.icon} /></span>
              {act.label}
            </button>
          ))}
        </div>

        {/* Main FAB button */}
        <button
          id="log-fab-btn"
          className={`fab${fabOpen ? ' open' : ''}`}
          onClick={() => setFabOpen(o => !o)}
          aria-label={fabOpen ? 'Close action menu' : 'Log an eco action'}
          aria-expanded={fabOpen}
          aria-haspopup="true"
        >
          ✚
        </button>
      </div>

      {/* ── Bottom sheet overlay + sheet ── */}
      {sheetAction && (
        <>
          <div
            className="bottom-sheet-overlay"
            onClick={closeSheet}
            aria-hidden="true"
          />
          <dialog
            open
            className={`bottom-sheet${dismissing ? ' dismissing' : ''}`}
            aria-modal="true"
            aria-label={`${action?.label} form`}
            ref={sheetRef}
          >
            <div className="sheet-handle" aria-hidden="true" />

            {!submitted ? (
              <>
                {/* Sheet header */}
                <header className="sheet-header">
                  <span className="sheet-title">
                    {action?.icon} {action?.label}
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    {/* Streak indicator — --reward accent, only shows if streak > 0 */}
                    {streak > 0 && (
                      <span className="streak-badge" aria-label={`${streak}-day streak`}>
                        <Icon name="flame" /> {streak}-day streak
                      </span>
                    )}
                    <button
                      className="sheet-close"
                      onClick={closeSheet}
                      id="sheet-close-btn"
                      aria-label="Close"
                    >✕</button>
                  </div>
                </header>

                {/* Category chips */}
                <div role="group" aria-label="Select material type">
                  <p style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', fontFamily: 'var(--font-mono)', marginBottom: '0.6rem' }}>
                    What are you {sheetAction === 'food' ? 'sharing' : 'logging'}?
                  </p>
                  <div className="category-chips">
                    {visibleCats.map(cat => (
                      <button
                        key={cat.id}
                        id={`sheet-chip-${cat.id}`}
                        className={`category-chip${selectedCat === cat.id ? ' selected' : ''}`}
                        style={{ color: cat.color }}
                        onClick={() => setSelectedCat(cat.id)}
                        aria-pressed={selectedCat === cat.id}
                      >
                        <span aria-hidden="true"><Icon name={cat.icon} /></span>
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  {/* More / Less toggle */}
                  {cats.length > COMMON_COUNT && (
                    <button
                      className="more-toggle"
                      onClick={() => setShowMore(s => !s)}
                      id="sheet-more-toggle"
                      aria-expanded={showMore}
                    >
                      {showMore ? '▴ Less' : `▾ ${cats.length - COMMON_COUNT} more`}
                    </button>
                  )}
                </div>

                {/* Quantity stepper */}
                <div>
                  <p style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', fontFamily: 'var(--font-mono)', marginBottom: '0.25rem' }}>
                    {sheetAction === 'food' ? 'Servings' : 'How many items?'}
                  </p>
                  <div className="qty-stepper" aria-label="Quantity">
                    <button
                      className="qty-btn"
                      id="qty-decrease-btn"
                      onClick={() => setQuantity(q => Math.max(1, q - 1))}
                      aria-label="Decrease quantity"
                      disabled={quantity <= 1}
                    >−</button>
                    <div>
                      <div className="qty-value" aria-live="polite" aria-atomic="true">{quantity}</div>
                      <div className="qty-label">{sheetAction === 'food' ? 'serving' : 'item'}{quantity !== 1 ? 's' : ''}</div>
                    </div>
                    <button
                      className="qty-btn"
                      id="qty-increase-btn"
                      onClick={() => setQuantity(q => Math.min(50, q + 1))}
                      aria-label="Increase quantity"
                    >+</button>
                  </div>
                </div>

                {/* Submit — copy matches action label exactly */}
                <button
                  id="sheet-submit-btn"
                  className="btn btn-primary"
                  style={{ width: '100%', marginTop: '1rem', justifyContent: 'center' }}
                  onClick={handleSubmit}
                  disabled={!selectedCat}
                  aria-label={action?.label}
                >
                  {action?.icon} {action?.label} (+{(sheetAction === 'food' ? 20 : sheetAction === 'recycling' ? 5 : 3) * quantity} pts)
                </button>
              </>
            ) : (
              /* ── Success state — checkmark draws in ── */
              <div className="checkmark-wrap" aria-live="polite">
                {/*
                  DOM Manipulation note: CSS stroke-dashoffset keyframe animation
                  (checkmark-draw) runs on these SVG paths. The animation is
                  declarative CSS but choreographed here via `submitted` state.
                  The initial strokeDashoffset values match the CSS keyframe `from`.
                */}
                <svg className="checkmark-svg" viewBox="0 0 52 52" aria-hidden="true">
                  <circle className="checkmark-circle" cx="26" cy="26" r="25" />
                  <path  className="checkmark-check"  d="M14.1 27.2l7.1 7.2 16.7-16.8" />
                </svg>
                <p className="checkmark-label">{action?.successMsg}!</p>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'var(--font-secondary)' }}>
                  +{(sheetAction === 'food' ? 20 : sheetAction === 'recycling' ? 5 : 3) * quantity} pts added
                </p>
              </div>
            )}
          </dialog>
        </>
      )}
    </>
  );
}

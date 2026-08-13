import Icon from './Icon';
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';

/**
 * SortingGuide — category cards + full detail bottom sheet.
 *
 * Tapping a category card opens a <dialog> bottom sheet with:
 *   - Icon + headline + one-line summary
 *   - Sections: Pro Tip, Do (full list), Don't (full list), Did You Know
 *   - A clear CTA button ("Start Logging" → Log tab)
 *   - Close button + Escape key dismiss
 *   - Swipe-down gesture dismiss (direct DOM event listeners via useRef)
 *   - Focus management: focus moves into sheet on open, returns to trigger tile on close
 *
 * DOM Manipulation note (swipe-to-dismiss):
 *   Touch events (touchstart/touchmove/touchend) are attached directly to the
 *   sheet DOM node via addEventListener in a useEffect, not via React synthetic
 *   event handlers, because we need to call e.preventDefault() on touchmove to
 *   prevent scroll conflict — React's synthetic handlers are passive by default.
 */

const CATEGORIES = [
  {
    id: 'paper',
    label: 'Paper & Cardboard',
    icon: 'box',
    color: '#1E88E5',
    bgColor: 'rgba(30,136,229,0.08)',
    summary: 'The most widely recycled material — flatten, keep dry, and keep it clean.',
    accept: [
      'Newspapers & magazines',
      'Cardboard boxes (flattened)',
      'Office & printer paper',
      'Paper bags',
      'Books & notebooks (covers removed)',
      'Egg cartons',
    ],
    avoid: [
      'Greasy pizza boxes — grease ruins the pulp',
      'Tissues & paper towels — too contaminated',
      'Wax or plastic-coated paper cups',
      'Loose shredded paper — clogs machinery',
      'Carbon paper or thermal receipts',
    ],
    didYouKnow: 'Recycling 1 tonne of paper saves 17 trees, 7,000 gallons of water, and 4,100 kWh of energy.',
    cta: 'Log Paper Recycling',
    ctaCategory: 'paper',
  },
  {
    id: 'plastic',
    label: 'Plastics',
    icon: 'package',
    color: '#D81B60',
    bgColor: 'rgba(216,27,96,0.07)',
    summary: 'Check the number in the triangle — only #1 and #2 are accepted at most kerbsides.',
    accept: [
      'PET bottles #1 — water, soda, juice',
      'HDPE containers #2 — milk jugs, shampoo bottles',
      'PP containers #5 — yoghurt tubs, bottle caps',
      'Clean plastic bags (at grocery store drop-offs, not kerbside)',
    ],
    avoid: [
      'PVC #3 — pipes, cling film, some flooring',
      'Polystyrene / styrofoam #6 — cups, trays, peanuts',
      'Multi-layer sachets, pouches, and wrappers',
      'Straws, cutlery, stirrers',
      'Soiled or food-contaminated containers',
    ],
    didYouKnow: 'A plastic bottle takes up to 450 years to decompose. Recycling it uses 75% less energy than making a new one.',
    cta: 'Log Plastic Recycling',
    ctaCategory: 'plastic',
  },
  {
    id: 'glass',
    label: 'Glass',
    icon: 'flask-conical',
    color: '#7B1FA2',
    bgColor: 'rgba(123,31,162,0.07)',
    summary: 'Infinitely recyclable without quality loss — rinse, lid off, and never break it.',
    accept: [
      'Glass bottles — beverages, condiments, wine',
      'Glass jars — jam, pickles, pasta sauce',
      'Clear, amber (brown), and green glass',
    ],
    avoid: [
      'Mirrors & window glass — different composition',
      'Light bulbs & CFL tubes — hazardous, separate disposal',
      'Ceramic & porcelain mugs, plates',
      'Pyrex & Borosilicate cookware',
      'Crystal glassware',
    ],
    didYouKnow: 'Glass can be recycled endlessly — a bottle made today could be back on a shelf in as little as 30 days.',
    cta: 'Log Glass Recycling',
    ctaCategory: 'glass',
  },
  {
    id: 'metal',
    label: 'Metals',
    icon: 'database',
    color: '#546E7A',
    bgColor: 'rgba(84,110,122,0.08)',
    summary: 'Aluminium and steel cans are highly valuable — crush them to save bin space.',
    accept: [
      'Steel / tin cans — food cans, paint tins',
      'Aluminium cans — beverage cans',
      'Aluminium foil — clean and scrunched into a ball',
      'Metal lids and bottle caps',
      'Empty aerosols (with cap off) — check locally',
    ],
    avoid: [
      'Pressurised aerosol cans that are not empty',
      'Sharp or jagged scrap metal',
      'Car parts, batteries, and electronics',
      'Foil with food residue',
    ],
    didYouKnow: 'Recycling aluminium uses only 5% of the energy needed to make new aluminium from ore. One can powers a TV for 3 hours.',
    cta: 'Log Metal Recycling',
    ctaCategory: 'metal',
  },
  {
    id: 'organic',
    label: 'Organic / Compost',
    icon: 'sprout',
    color: '#795548',
    bgColor: 'rgba(121,85,72,0.08)',
    summary: 'Kitchen and garden waste that becomes rich fertiliser — layer wet and dry.',
    accept: [
      'Vegetable & fruit peels and scraps',
      'Coffee grounds & paper filters',
      'Tea bags (remove any metal staple)',
      'Eggshells',
      'Dried leaves & garden trimmings',
      'Plain bread & grains (in small amounts)',
    ],
    avoid: [
      'Meat, fish, and shellfish — attracts pests',
      'Dairy products — creates odour',
      'Oily, spicy, or heavily sauced cooked food',
      'Pet faeces & cat litter',
      'Diseased plants',
    ],
    didYouKnow: 'Food waste produces methane in landfill — 25× more potent than CO₂. Composting can divert up to 30% of household waste.',
    cta: 'Log Organic Recycling',
    ctaCategory: 'organic',
  },
  {
    id: 'ewaste',
    label: 'E-Waste',
    icon: 'truck',
    color: '#F9A825',
    bgColor: 'rgba(249,168,37,0.08)',
    summary: 'Never bin electronics — toxic materials leach into soil and water.',
    accept: [
      'Old phones, tablets, and laptops',
      'All battery types — lithium, alkaline, NiMH',
      'Chargers, cables, and adapters',
      'CFL & LED bulbs',
      'Small appliances — cameras, kettles, fans',
      'Ink & toner cartridges',
    ],
    avoid: [
      'Putting any e-waste in the general bin',
      'Burning or home-dismantling — toxic fumes',
      'Selling to unregistered scrap dealers',
      'Pouring battery acid or liquid from devices',
    ],
    didYouKnow: 'E-waste is the fastest-growing waste stream globally. A tonne of phone circuit boards contains 100× more gold than a tonne of gold ore.',
    cta: 'Find Drop-off Point',
    ctaCategory: 'ewaste',
  },
];

export default function SortingGuide() {
  const { navigate } = useApp();
  const [activeFilter,  setActiveFilter]  = useState('all');
  const [openCategory,  setOpenCategory]  = useState(null);  // category id | null
  const [dismissing,    setDismissing]    = useState(false);

  // Refs for focus management and swipe detection
  const triggerRefs   = useRef({});  // map of id → button element
  const sheetRef      = useRef(null);
  const closeBtnRef   = useRef(null);
  const swipeStartY   = useRef(null);

  const category = CATEGORIES.find(c => c.id === openCategory);

  const visibleCats = activeFilter === 'all'
    ? CATEGORIES
    : CATEGORIES.filter(c => c.id === activeFilter);

  // ── Open sheet ──────────────────────────────────────────
  const openSheet = useCallback((id) => {
    setOpenCategory(id);
    setDismissing(false);
  }, []);

  // ── Close sheet with exit animation ─────────────────────
  const closeSheet = useCallback(() => {
    setDismissing(true);
    const prevId = openCategory;
    setTimeout(() => {
      setOpenCategory(null);
      setDismissing(false);
      // Return focus to triggering tile
      if (prevId && triggerRefs.current[prevId]) {
        triggerRefs.current[prevId].focus();
      }
    }, 320);
  }, [openCategory]);

  // Focus into sheet when it opens
  useEffect(() => {
    if (openCategory && closeBtnRef.current) {
      // Small delay so the sheet slide-in animation has started
      const t = setTimeout(() => closeBtnRef.current?.focus(), 80);
      return () => clearTimeout(t);
    }
  }, [openCategory]);

  // Escape key
  useEffect(() => {
    if (!openCategory) return;
    const onKey = (e) => { if (e.key === 'Escape') closeSheet(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openCategory, closeSheet]);

  // Lock body scroll while sheet is open
  useEffect(() => {
    document.body.style.overflow = openCategory ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [openCategory]);

  /**
   * Swipe-to-dismiss — direct DOM touch listener.
   * DOM Manipulation note: attached via addEventListener (not React synthetic event)
   * so we can use { passive: false } on touchmove to call preventDefault and
   * block scroll conflict while the user is dragging the sheet down.
   */
  useEffect(() => {
    const el = sheetRef.current;
    if (!el || !openCategory) return;

    const onTouchStart = (e) => {
      swipeStartY.current = e.touches[0].clientY;
    };

    const onTouchMove = (e) => {
      if (swipeStartY.current === null) return;
      const delta = e.touches[0].clientY - swipeStartY.current;
      if (delta > 0) {
        // Only prevent scroll if dragging down
        e.preventDefault();
        el.style.transform = `translateY(${Math.min(delta * 0.6, 160)}px)`;
        el.style.transition = 'none';
      }
    };

    const onTouchEnd = (e) => {
      if (swipeStartY.current === null) return;
      const delta = e.changedTouches[0].clientY - swipeStartY.current;
      el.style.transform = '';
      el.style.transition = '';
      if (delta > 80) closeSheet();
      swipeStartY.current = null;
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove',  onTouchMove,  { passive: false });
    el.addEventListener('touchend',   onTouchEnd,   { passive: true });

    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove',  onTouchMove);
      el.removeEventListener('touchend',   onTouchEnd);
    };
  }, [openCategory, closeSheet]);

  const handleCTA = () => {
    closeSheet();
    // Navigate to log tab after sheet has closed
    setTimeout(() => navigate('recycling'), 380);
  };

  return (
    <section aria-label="Sorting guide">
      {/* ── Filter chip bar ── */}
      <div className="sorting-filter-bar" role="group" aria-label="Filter by waste category">
        <div className="sorting-filter-chips">
          <button
            id="sort-filter-all"
            className={`sorting-chip${activeFilter === 'all' ? ' active' : ''}`}
            style={activeFilter === 'all' ? { borderColor: 'var(--primary)', color: 'var(--primary)' } : {}}
            onClick={() => setActiveFilter('all')}
            aria-pressed={activeFilter === 'all'}
          >
            🗂️ All
          </button>
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              id={`sort-filter-${cat.id}`}
              className={`sorting-chip${activeFilter === cat.id ? ' active' : ''}`}
              style={activeFilter === cat.id
                ? { borderColor: cat.color, color: cat.color, boxShadow: `0 2px 10px ${cat.color}28` }
                : {}
              }
              onClick={() => setActiveFilter(cat.id)}
              aria-pressed={activeFilter === cat.id}
            >
              <Icon name={cat.icon} /> {cat.label.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      {/* ── Category tile grid ── */}
      <div className="guide-grid" role="list">
        {visibleCats.map(cat => (
          <article
            key={cat.id}
            className="guide-card-tile"
            id={`category-card-${cat.id}`}
            role="listitem"
            style={{ '--cat-color': cat.color, '--cat-bg': cat.bgColor }}
          >
            {/* Tap target — the whole card triggers the detail sheet */}
            <button
              ref={el => { triggerRefs.current[cat.id] = el; }}
              id={`guide-tile-btn-${cat.id}`}
              className="guide-tile-btn"
              onClick={() => openSheet(cat.id)}
              aria-haspopup="dialog"
              aria-expanded={openCategory === cat.id}
            >
              {/* Colour accent bar on left */}
              <span className="guide-tile-accent" aria-hidden="true" />

              <span className="guide-tile-icon" aria-hidden="true"><Icon name={cat.icon} /></span>

              <span className="guide-tile-text">
                <span className="guide-tile-label">{cat.label}</span>
                <span className="guide-tile-hint">
                  {cat.accept.length} accepted · {cat.avoid.length} to avoid
                </span>
              </span>

              {/* Chevron */}
              <span className="guide-tile-chevron" aria-hidden="true">›</span>
            </button>
          </article>
        ))}
      </div>

      {/* Context note */}
      <div className="alert alert-success" style={{ marginTop: '1.5rem' }}>
        <span aria-hidden="true"><Icon name="leaf" /></span>
        <span>
          <strong>Local facilities may vary.</strong> Check with your campus or municipal recycling centre for specific guidelines.
        </span>
      </div>

      {/* ── Detail Bottom Sheet ── */}
      {openCategory && category && (
        <>
          {/* Backdrop */}
          <div
            className="guide-sheet-backdrop"
            onClick={closeSheet}
            aria-hidden="true"
          />

          {/* Sheet */}
          <dialog
            open
            ref={sheetRef}
            className={`guide-detail-sheet${dismissing ? ' dismissing' : ''}`}
            aria-modal="true"
            aria-label={`${category.label} recycling guide`}
          >
            {/* Drag handle — visual affordance for swipe */}
            <div className="guide-sheet-handle" aria-hidden="true" />

            {/* ── Sheet header ── */}
            <header className="guide-sheet-header" style={{ '--cat-color': category.color }}>
              <div className="guide-sheet-title-row">
                <span className="guide-sheet-icon" aria-hidden="true"><Icon name={category.icon} /></span>
                <div>
                  <h2 className="guide-sheet-title">{category.label}</h2>
                  <p className="guide-sheet-summary">{category.summary}</p>
                </div>
              </div>
              <button
                ref={closeBtnRef}
                className="guide-sheet-close"
                onClick={closeSheet}
                id="guide-sheet-close-btn"
                aria-label={`Close ${category.label} guide`}
              >
                ✕
              </button>
            </header>

            {/* ── Scrollable body ── */}
            <div className="guide-sheet-body">

              {/* Pro Tip */}
              <section className="guide-sheet-section" aria-label="Pro tip">
                <div className="guide-sheet-tip-block">
                  <span className="guide-tip-icon" aria-hidden="true"><Icon name="lightbulb" /></span>
                  <p className="guide-tip-text">
                    {category.id === 'paper'   && 'Flatten all cardboard before putting it out — it doubles how much fits in a bin.'}
                    {category.id === 'plastic'  && 'Check the number inside the triangle. Numbers 1 and 2 are most widely accepted at kerbside.'}
                    {category.id === 'glass'    && 'Never break glass intentionally — loose shards are a hazard for recycling workers.'}
                    {category.id === 'metal'    && 'Crush aluminium cans — a crushed can takes up 40% less space in your bin.'}
                    {category.id === 'organic'  && 'Layer greens (wet food scraps) with browns (dry leaves, cardboard) for fast, odour-free compost.'}
                    {category.id === 'ewaste'   && 'Most large electronics retailers have free take-back bins near the entrance.'}
                  </p>
                </div>
              </section>

              {/* Do / Don't columns */}
              <section className="guide-sheet-section" aria-label="What to recycle and what to avoid">
                <div className="guide-sheet-do-dont">
                  {/* ✓ Do — full list, never truncated */}
                  <div className="guide-sheet-do">
                    <h3 className="guide-do-heading">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <circle cx="8" cy="8" r="7.5" stroke="currentColor" strokeWidth="1.3"/>
                        <path d="M4.5 8l2.5 2.5 4.5-4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                      Accepted
                    </h3>
                    <ul className="guide-sheet-list guide-sheet-list-do">
                      {category.accept.map(item => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  {/* ✗ Don't — full list, never truncated */}
                  <div className="guide-sheet-dont">
                    <h3 className="guide-dont-heading">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <circle cx="8" cy="8" r="7.5" stroke="currentColor" strokeWidth="1.3"/>
                        <path d="M5 5l6 6M11 5l-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                      Avoid
                    </h3>
                    <ul className="guide-sheet-list guide-sheet-list-dont">
                      {category.avoid.map(item => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>

              {/* Did You Know */}
              <section className="guide-sheet-section guide-dyk" aria-label="Did you know">
                <p className="guide-dyk-label">
                  <span aria-hidden="true"><Icon name="globe" /></span> Did You Know?
                </p>
                <p className="guide-dyk-text">{category.didYouKnow}</p>
              </section>

              {/* ── CTA — leads somewhere, not a dead end ── */}
              <div className="guide-sheet-cta">
                <button
                  id={`guide-cta-${category.id}`}
                  className="btn btn-primary guide-cta-btn"
                  onClick={handleCTA}
                >
                  ✚ {category.cta}
                </button>
                <button
                  className="btn btn-ghost guide-sheet-back-btn"
                  onClick={closeSheet}
                  id="guide-sheet-back-btn"
                >
                  ← Back to Guide
                </button>
              </div>

            </div>
          </dialog>
        </>
      )}
    </section>
  );
}

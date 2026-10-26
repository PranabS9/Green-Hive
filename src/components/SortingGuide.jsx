import Icon from './Icon';
import React, { useState, useRef, useEffect, useCallback } from 'react';

const CATEGORIES = [
  {
    id: 'paper',
    label: 'Paper & Cardboard',
    emoji: '📦',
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
    emoji: '🧴',
    color: '#00897B',
    bgColor: 'rgba(0,137,123,0.08)',
    summary: 'Check the resin code (1–7) on the bottom. Rinse clean before recycling.',
    accept: [
      'Type 1 (PET): water & soda bottles',
      'Type 2 (HDPE): milk jugs, shampoo bottles',
      'Type 5 (PP): yogurt tubs, bottle caps',
      'Clean food containers (clear)',
      'Detergent & cleaning bottles',
    ],
    avoid: [
      'Plastic bags & film (clogs sorter belts)',
      'Polystyrene / Styrofoam (Type 6)',
      'Black plastic trays (optical sorters miss them)',
      'Crisp packets & metallised films',
      'Unrinsed bottles with food residue',
    ],
    didYouKnow: 'Plastic takes up to 500 years to decompose. Recycling one plastic bottle saves enough energy to power a 60W lightbulb for 3 hours.',
    cta: 'Log Plastic Recycling',
    ctaCategory: 'plastic',
  },
  {
    id: 'glass',
    label: 'Glass',
    emoji: '🍾',
    color: '#43A047',
    bgColor: 'rgba(67,160,71,0.08)',
    summary: '100% infinitely recyclable with zero loss of quality or purity.',
    accept: [
      'Glass bottles (all colours)',
      'Food jars (jam, sauce, pickle)',
      'Beverage & condiment bottles',
      'Cosmetic glass jars (clean)',
    ],
    avoid: [
      'Window panes & mirrors (different melt point)',
      'Drinking glasses & cookware (Pyrex)',
      'Lightbulbs (contain metal & gases)',
      'Ceramics, porcelain, or stoneware',
      'Broken glass placed loose in bin',
    ],
    didYouKnow: 'Glass can be recycled endlessly without loss in quality or purity. A glass bottle can go from a recycling bin to a shop shelf in just 30 days.',
    cta: 'Log Glass Recycling',
    ctaCategory: 'glass',
  },
  {
    id: 'metal',
    label: 'Metals & Cans',
    emoji: '🥫',
    color: '#F4511E',
    bgColor: 'rgba(244,81,30,0.08)',
    summary: 'Aluminium cans are the most cost-effective and circular material to recycle.',
    accept: [
      'Aluminium drink cans',
      'Steel / tin food cans',
      'Clean aluminium foil & foil trays (scrunched)',
      'Metal bottle caps & jar lids',
      'Empty aerosol cans (completely empty)',
    ],
    avoid: [
      'Full or pressurized aerosol cans',
      'Paint cans with wet paint inside',
      'Scrap metal / car parts',
      'Wire hangers or metal cables',
      'Batteries of any type (fire hazard!)',
    ],
    didYouKnow: 'Recycling aluminium uses 95% less energy than producing it from raw bauxite. One recycled can saves enough energy to run a TV for 2 hours.',
    cta: 'Log Metal Recycling',
    ctaCategory: 'metal',
  },
  {
    id: 'organic',
    label: 'Compost & Organics',
    emoji: '🌿',
    color: '#689F38',
    bgColor: 'rgba(104,159,56,0.08)',
    summary: 'Divert organic waste from landfills to cut methane emissions and create rich soil.',
    accept: [
      'Fruit & vegetable peels, cores, scraps',
      'Coffee grounds & paper coffee filters',
      'Loose leaf tea & unbleached tea bags',
      'Eggshells (crushed)',
      'Leaves, grass clippings, small twigs',
      'Paper napkins (unsoiled with grease)',
    ],
    avoid: [
      'Meat, bones & fish (attracts pests)',
      'Dairy products, cheese & butter',
      'Cooking oil, grease, or fats',
      'Pet waste / cat litter (pathogens)',
      'Treated or painted wood chips',
      'Diseased plants or weeds with seed heads',
    ],
    didYouKnow: 'Food waste in landfills produces methane, a greenhouse gas 28x more potent than CO2. Composting converts that carbon into nutrient-dense soil instead.',
    cta: 'Log Organic Waste',
    ctaCategory: 'organic',
  },
  {
    id: 'ewaste',
    label: 'E-Waste',
    emoji: '🔌',
    color: '#8E24AA',
    bgColor: 'rgba(142,36,170,0.08)',
    summary: 'Electronics contain precious metals and toxic substances — never bin them.',
    accept: [
      'Old smartphones, tablets & chargers',
      'Laptops, desktop PCs & accessories',
      'Cables, cords, power adapters & plugs',
      'Small appliances (toasters, kettles)',
      'Batteries (tape terminals, drop at depot)',
      'Printers & ink/toner cartridges',
    ],
    avoid: [
      'Putting e-waste in standard kerbside bins',
      'Damaged / swollen lithium batteries',
      'CRTs / old box monitors (special handling)',
      'Fluorescent tubes (contain mercury vapour)',
      'Disassembling electronics before disposal',
    ],
    didYouKnow: 'One tonne of circuit boards contains more gold than 17 tonnes of gold ore. E-waste recycling recovers gold, silver, copper, and rare-earth elements safely.',
    cta: 'Find E-Waste Drop-off',
    ctaCategory: 'ewaste',
  },
];

export default function SortingGuide() {
  const [activeFilter,  setActiveFilter]  = useState('all');
  const [openCategory,  setOpenCategory]  = useState(null);
  const [dismissing,    setDismissing]    = useState(false);

  const triggerRefs   = useRef({});
  const sheetRef      = useRef(null);
  const closeBtnRef   = useRef(null);
  const swipeStartY   = useRef(null);

  const category = CATEGORIES.find(c => c.id === openCategory);

  const visibleCats = activeFilter === 'all'
    ? CATEGORIES
    : CATEGORIES.filter(c => c.id === activeFilter);

  const openSheet = useCallback((id) => {
    setOpenCategory(id);
    setDismissing(false);
  }, []);

  const closeSheet = useCallback(() => {
    setDismissing(true);
    const prevId = openCategory;
    setTimeout(() => {
      setOpenCategory(null);
      setDismissing(false);
      if (prevId && triggerRefs.current[prevId]) {
        triggerRefs.current[prevId].focus();
      }
    }, 320);
  }, [openCategory]);

  useEffect(() => {
    if (openCategory && closeBtnRef.current) {
      const t = setTimeout(() => closeBtnRef.current?.focus(), 80);
      return () => clearTimeout(t);
    }
  }, [openCategory]);

  useEffect(() => {
    if (!openCategory) return;
    const onKey = (e) => { if (e.key === 'Escape') closeSheet(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openCategory, closeSheet]);

  useEffect(() => {
    document.body.style.overflow = openCategory ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [openCategory]);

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

  return (
    <section aria-label="Sorting guide">
      <div className="sorting-filter-bar" role="group" aria-label="Filter by waste category">
        <div className="sorting-filter-chips">
          <button
            id="sort-filter-all"
            className={`sorting-chip${activeFilter === 'all' ? ' active' : ''}`}
            style={activeFilter === 'all' ? { borderColor: 'var(--primary)', color: 'var(--primary)' } : {}}
            onClick={() => setActiveFilter('all')}
            aria-pressed={activeFilter === 'all'}
          >
            All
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
              <span role="img" aria-hidden="true">{cat.emoji}</span> {cat.label.split(' ')[0]}
            </button>
          ))}
        </div>
      </div>

      <div className="guide-grid" role="list">
        {visibleCats.map(cat => (
          <article
            key={cat.id}
            className="guide-card-tile"
            id={`category-card-${cat.id}`}
            role="listitem"
            style={{ '--cat-color': cat.color, '--cat-bg': cat.bgColor }}
          >
            <button
              ref={el => { triggerRefs.current[cat.id] = el; }}
              id={`guide-tile-btn-${cat.id}`}
              className="guide-tile-btn"
              onClick={() => openSheet(cat.id)}
              aria-haspopup="dialog"
              aria-expanded={openCategory === cat.id}
            >
              <span className="guide-tile-accent" aria-hidden="true" />
              <span className="guide-tile-icon" aria-hidden="true" style={{ fontSize: '1.25rem' }}>{cat.emoji}</span>
              <span className="guide-tile-text">
                <span className="guide-tile-label">{cat.label}</span>
                <span className="guide-tile-hint">
                  {cat.accept.length} accepted · {cat.avoid.length} to avoid
                </span>
              </span>
              <span className="guide-tile-chevron" aria-hidden="true">›</span>
            </button>
          </article>
        ))}
      </div>

      <div className="alert alert-success" style={{ marginTop: '1.5rem' }}>
        <span aria-hidden="true"><Icon name="leaf" /></span>
        <span>
          <strong>Local facilities may vary.</strong> Check with your campus or municipal recycling centre for specific guidelines.
        </span>
      </div>

      {openCategory && category && (
        <>
          <div
            className="guide-sheet-backdrop"
            onClick={closeSheet}
            aria-hidden="true"
          />

          <dialog
            open
            ref={sheetRef}
            className={`guide-detail-sheet${dismissing ? ' dismissing' : ''}`}
            aria-modal="true"
            aria-label={`${category.label} recycling guide`}
          >
            <div className="guide-sheet-handle" aria-hidden="true" />

            <header className="guide-sheet-header" style={{ '--cat-color': category.color }}>
              <div className="guide-sheet-title-row">
                <span className="guide-sheet-icon" aria-hidden="true" style={{ fontSize: '1.5rem' }}>{category.emoji}</span>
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

            <div className="guide-sheet-body">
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

              <section className="guide-sheet-section" aria-label="What to recycle and what to avoid">
                <div className="guide-sheet-do-dont">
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

              <section className="guide-sheet-section guide-dyk" aria-label="Did you know">
                <p className="guide-dyk-label">
                  <span aria-hidden="true"><Icon name="globe" /></span> Did You Know?
                </p>
                <p className="guide-dyk-text">{category.didYouKnow}</p>
              </section>

              <div className="guide-sheet-cta">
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

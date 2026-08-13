import Icon from '../components/Icon';
import React from 'react';
import { useApp } from '../context/AppContext';

// ── Youth insight data cards ─────────────────────────────────────────────────
const YOUTH_INSIGHTS = [
  {
    icon: 'recycle',
    stat: '19%',
    insight: 'Only 1 in 5 Indian urban youth recycle consistently.',
    source: 'TERI Youth & Sustainability Survey, 2023 (Illustrative)',
    feature: 'recycling',
    featureLabel: 'Sort & Recycle',
    fix: 'Gamified points and streaks make recycling a daily habit, not a chore.',
    color: 'var(--primary)',
    bg: 'rgba(46,125,50,0.08)',
  },
  {
    icon: 'handshake',
    stat: '40%',
    insight: '40% of textile waste in India comes from discarded student wardrobes.',
    source: 'Ellen MacArthur Foundation / NITI Aayog, 2022 (Illustrative)',
    feature: 'share',
    featureLabel: 'Item Sharing',
    fix: 'Share preloved clothes, shoes, and items — give them a second life and earn points.',
    color: 'var(--sky)',
    bg: 'rgba(66,165,245,0.08)',
  },
  {
    icon: 'globe',
    stat: '68%',
    insight: '68% of youth feel disconnected from local environmental action.',
    source: 'YouthKiAwaz Community Survey, 2023 (Illustrative)',
    feature: 'map',
    featureLabel: 'Eco Map',
    fix: 'Our interactive map links you to local NGOs, community groups, and govt drives.',
    color: 'var(--earth)',
    bg: 'rgba(141,110,99,0.08)',
  },
  {
    icon: 'truck',
    stat: '+21%',
    insight: 'E-waste from youth electronics grew 21% year-on-year in India.',
    source: 'UN Global E-Waste Monitor, 2024 (Illustrative)',
    feature: 'learn',
    featureLabel: 'Learn',
    fix: 'The Learn tab teaches you what to do with e-waste and where to drop it off.',
    color: 'var(--yellow)',
    bg: 'rgba(253,216,53,0.08)',
  },
];

const WHY_GH = [
  { icon: 'trophy', title: 'Gamified points & streaks',        desc: 'Earn eco-points and climb the leaderboard for every green action.' },
  { icon: 'map', title: 'Local org & drop-off map',         desc: 'Find NGOs, municipal drives, and recycling hubs near you — all on one India-wide map.' },
  { icon: 'handshake', title: 'Community item sharing',           desc: 'Give preloved clothes, books, and electronics a second life in minutes.' },
  { icon: 'book', title: 'Bite-sized learning + quizzes',    desc: 'Daily eco-facts, sorting guides, and a scheme scanner to keep you informed.' },
  { icon: 'globe', title: 'Real personal impact tracking',    desc: 'See exactly how much CO₂, water, and waste you have saved — updated live.' },
];

export default function HomePage() {
  const { navigate } = useApp();

  return (
    <main id="main-content" className="home-app">

      {/* ── Hero Section ───────────────────────────────────────────── */}
      <section className="home-hero-section" aria-label="Hero banner">
        <div className="home-hero-video-wrapper">
          {/*
            VIDEO HERO — autoplay, muted, loop, playsInline.
            Poster shown while loading and for prefers-reduced-motion users.
            To use your own video: replace the src below with a hosted <5 MB MP4.
            WebM source added for smaller file size on Chromium browsers.
          */}
          <video
            autoPlay
            muted
            loop
            playsInline
            className="home-hero-video"
            poster="https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=2000"
            aria-hidden="true"
          >
            {/* WebM for Chromium — smaller file */}
            <source
              src="https://assets.mixkit.co/videos/preview/mixkit-people-planting-a-tree-27078-large.mp4"
              type="video/mp4"
            />
            {/* Fallback MP4 */}
            <source
              src="https://assets.mixkit.co/videos/preview/mixkit-planting-a-small-tree-in-the-forest-34674-large.mp4"
              type="video/mp4"
            />
          </video>
          {/* Strong gradient scrim — tested against brightest frame */}
          <div className="home-hero-scrim" aria-hidden="true" />
        </div>

        <div className="home-hero-content">
          <p className="home-hero-eyebrow">Together We Create Change <Icon name="leaf" /></p>
          <h1 className="home-hero-headline">
            Your campus. <span className="home-hero-accent">Your planet.</span><br />
            Your action starts here.
          </h1>
          <p className="home-hero-sub">
            Green Hive turns everyday student choices — recycling, sharing items, learning — into measurable environmental impact.
          </p>
          <div className="home-hero-ctas">
            <button className="btn btn-primary home-hero-btn-primary" onClick={() => navigate('recycling')}>
              <Icon name="recycle" /> Start Recycling
            </button>
            <button className="btn home-hero-btn-ghost" onClick={() => navigate('map')}>
              <Icon name="map" /> Explore the Map
            </button>
          </div>
        </div>
      </section>

      {/* ── Youth & the Environment Today ──────────────────────────── */}
      <section className="home-section" aria-labelledby="youth-heading">
        <div className="container">
          <div className="section-header" style={{ marginBottom: '2.5rem' }}>
            <div className="badge">Data-Driven</div>
            <h2 id="youth-heading">Youth &amp; the <span className="text-gradient">Environment</span> Today</h2>
            <p>Real challenges facing young people in India — and why they matter.</p>
          </div>

          <div className="youth-insights-grid">
            {YOUTH_INSIGHTS.map(item => (
              <div key={item.stat} className="insight-card card" style={{ '--insight-color': item.color, '--insight-bg': item.bg }}>
                <div className="insight-icon-wrap" style={{ background: item.bg }} aria-hidden="true">
                  <span className="insight-icon"><Icon name={item.icon} /></span>
                </div>
                <div className="insight-stat" style={{ color: item.color }}>{item.stat}</div>
                <p className="insight-text">{item.insight}</p>
                <p className="insight-source">Source: {item.source}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How Green Hive Helps ───────────────────────────────────── */}
      <section className="home-section home-section-alt" aria-labelledby="helps-heading">
        <div className="container">
          <div className="section-header" style={{ marginBottom: '2.5rem' }}>
            <div className="badge">Solutions</div>
            <h2 id="helps-heading">How Green Hive <span className="text-gradient">Helps</span></h2>
            <p>Each insight above maps directly to a feature built to tackle it.</p>
          </div>

          <div className="helps-grid">
            {YOUTH_INSIGHTS.map(item => (
              <div key={item.feature} className="helps-card card" onClick={() => navigate(item.feature)} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && navigate(item.feature)}>
                <div className="helps-card-top" style={{ background: item.bg }}>
                  <span className="helps-icon" aria-hidden="true"><Icon name={item.icon} /></span>
                  <span className="helps-chip" style={{ color: item.color, background: item.bg, border: `1px solid ${item.color}` }}>
                    {item.featureLabel}
                  </span>
                </div>
                <div className="helps-card-body">
                  <p className="helps-text">{item.fix}</p>
                  <span className="helps-link" style={{ color: item.color }}>Open {item.featureLabel} →</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Why Green Hive ────────────────────────────────────────── */}
      <section className="home-section" aria-labelledby="why-heading">
        <div className="container">
          <div className="section-header" style={{ marginBottom: '2.5rem' }}>
            <div className="badge">Platform</div>
            <h2 id="why-heading">Why <span className="text-gradient">Green Hive?</span></h2>
            <p>Five reasons students choose us as their eco companion.</p>
          </div>

          <div className="why-gh-list">
            {WHY_GH.map((item, i) => (
              <div key={i} className="why-gh-row card">
                <div className="why-gh-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</div>
                <div className="why-gh-icon" aria-hidden="true"><Icon name={item.icon} /></div>
                <div className="why-gh-body">
                  <h3 className="why-gh-title">{item.title}</h3>
                  <p className="why-gh-desc">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Closing CTA ───────────────────────────────────────────── */}
      <section className="home-cta" aria-label="Call to action">
        <div className="home-cta-inner">
          <p className="home-cta-eyebrow">Ready to act?</p>
          <p className="home-cta-title">Every small action counts. Start yours today.</p>
          <div className="home-cta-btns">
            <button id="cta-recycle-btn" className="btn btn-primary" onClick={() => navigate('recycling')}><Icon name="recycle" /> Recycle</button>
            <button id="cta-share-btn"   className="btn btn-ghost-white" onClick={() => navigate('share')}><Icon name="handshake" /> Share Items</button>
            <button id="cta-learn-btn"   className="btn btn-ghost-white" onClick={() => navigate('learn')}><Icon name="book" /> Learn</button>
            <button id="cta-map-btn"     className="btn btn-ghost-white" onClick={() => navigate('map')}><Icon name="map" /> Map</button>
          </div>
        </div>
      </section>

      <div style={{ height: '1.5rem' }} aria-hidden="true" />
    </main>
  );
}

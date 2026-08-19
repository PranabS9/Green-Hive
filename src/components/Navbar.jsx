import Icon from './Icon';
import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

const NAV_LINKS = [
  { id: 'home',      label: 'Home' },
  { id: 'recycling', label: 'Recycle' },
  { id: 'share',     label: 'Community' },
  { id: 'learn',     label: 'Learn' },
  { id: 'map',       label: 'Map' },
  { id: 'profile',   label: 'Profile' },
];

export default function Navbar() {
  const { page, navigate, logout, user, unreadTotal } = useApp();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [showLogout, setShowLogout] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!showLogout) return;
    const handle = (e) => {
      if (e.target.closest('.nav-user-menu')) return;
      setShowLogout(false);
    };
    document.addEventListener('click', handle);
    return () => document.removeEventListener('click', handle);
  }, [showLogout]);

  return (
    <>
      <header className={`karo-navbar ${scrolled ? 'scrolled' : ''}`}>
        {/* Left: Logo */}
        <button className="karo-nav-logo" onClick={() => navigate('home')} style={{ background:'none', border:'none', cursor:'pointer' }}>
          <Icon name="leaf" /> Green Hive
        </button>

        {/* Center: Desktop Nav */}
        <nav className="karo-nav-links">
          {NAV_LINKS.map(l => (
            <button key={l.id} className="karo-nav-link" onClick={() => navigate(l.id)} style={{ background:'none', border:'none', cursor:'pointer' }}>
              {l.label}
            </button>
          ))}
        </nav>

        {/* Right: CTA & User Menu & Mobile Hamburger */}
        <div className="karo-nav-actions">
          {/* Messages */}
          <button
            className={`top-icon-btn msg-icon-btn ${page === 'messages' ? 'active' : ''}`}
            onClick={() => navigate('messages')}
            aria-label={`Messages${unreadTotal > 0 ? ` — ${unreadTotal} unread` : ''}`}
            style={{ position: 'relative', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: 'var(--karo-green)' }}
          >
            <Icon name="message" />
            {unreadTotal > 0 && (
              <span className="msg-badge" style={{ position: 'absolute', top: '-5px', right: '-10px', background: 'red', color: 'white', borderRadius: '50%', padding: '2px 6px', fontSize: '0.7rem', fontWeight: 'bold' }}>
                {unreadTotal > 9 ? '9+' : unreadTotal}
              </span>
            )}
          </button>

          {/* User profile / Logout dropdown */}
          <div className="nav-user-menu" style={{ position: 'relative' }}>
            <button
              className="nav-avatar-btn"
              onClick={e => { e.stopPropagation(); setShowLogout(v => !v); }}
              aria-label="User menu"
              aria-expanded={showLogout}
              style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--karo-bg-light)', border: '2px solid var(--karo-green)', cursor: 'pointer', fontWeight: 'bold', color: 'var(--karo-green)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            >
              {(user.name || 'U').slice(0, 2).toUpperCase()}
            </button>
            {showLogout && (
              <div className="nav-dropdown" style={{ position: 'absolute', top: '100%', right: '0', background: '#fff', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', padding: '1rem', borderRadius: '8px', minWidth: '150px', zIndex: 1000, marginTop: '10px' }}>
                <div style={{ fontWeight: 'bold', marginBottom: '0.5rem', color: 'var(--karo-text-dark)' }}>{user.name || 'User'}</div>
                <div style={{ fontSize: '0.85rem', color: '#666', marginBottom: '1rem' }}>{user.points} pts</div>
                <button onClick={logout} style={{ width: '100%', padding: '0.5rem', background: '#ffebee', color: '#c62828', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Sign Out</button>
              </div>
            )}
          </div>
          

          <button className="karo-hamburger" onClick={() => setDrawerOpen(true)}>
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>

      {/* Full-screen Side Drawer for Mobile */}
      <div className={`karo-drawer ${drawerOpen ? 'open' : ''}`}>
        <button className="karo-drawer-close" onClick={() => setDrawerOpen(false)}>&times;</button>
        <nav style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column' }}>
          {NAV_LINKS.map((l, i) => (
            <button key={l.id} className="karo-drawer-link" onClick={() => { navigate(l.id); setDrawerOpen(false); }} style={{ background:'none', border:'none', cursor:'pointer', textAlign: 'left' }}>
              <span>0{i + 1}</span> {l.label}
            </button>
          ))}
        </nav>
        <div className="karo-socials" style={{ marginTop: 'auto' }}>
          <button className="karo-social-icon" style={{ border: 'none', cursor: 'pointer' }}><Icon name="twitter" /></button>
          <button className="karo-social-icon" style={{ border: 'none', cursor: 'pointer' }}><Icon name="linkedin" /></button>
          <button className="karo-social-icon" style={{ border: 'none', cursor: 'pointer' }}><Icon name="instagram" /></button>
        </div>
      </div>
    </>
  );
}

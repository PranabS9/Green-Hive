import Icon from './Icon';
import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

const NAV_LINKS = [
  { id: 'home',      label: 'Home' },
  { id: 'recycling', label: 'Recycle' },
  { id: 'share',     label: 'Community' },
  { id: 'learn',     label: 'Learn' },
  { id: 'profile',   label: 'Profile' },
];

export default function Navbar() {
  const { page, navigate, logout, user } = useApp();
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
    <header className={`karo-navbar ${scrolled ? 'scrolled' : ''}`}>
      {/* Left: Logo */}
      <button className="karo-nav-logo" onClick={() => navigate('home')} style={{ background:'none', border:'none', cursor:'pointer' }}>
        <Icon name="leaf" /> Green Hive
      </button>

      {/* Center: Desktop Nav */}
      <nav className="karo-nav-links">
        {NAV_LINKS.map(l => (
          <button
            key={l.id}
            className={`karo-nav-link ${page === l.id ? 'active' : ''}`}
            onClick={() => navigate(l.id)}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: page === l.id ? 'var(--karo-green)' : undefined,
              fontWeight: page === l.id ? '700' : '600',
              borderBottom: page === l.id ? '2px solid var(--karo-green)' : '2px solid transparent',
              paddingBottom: '4px'
            }}
          >
            {l.label}
          </button>
        ))}
      </nav>

      {/* Right: User Menu */}
      <div className="karo-nav-actions">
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
      </div>
    </header>
  );
}

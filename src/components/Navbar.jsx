import Icon from './Icon';
import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';

const NAV_LINKS = [
  { id: 'home',      emoji: 'home', label: 'Home'    },
  { id: 'recycling', emoji: 'recycle', label: 'Recycle'  },
  { id: 'share',     emoji: 'handshake', label: 'Share'    },
  { id: 'learn',     emoji: 'book', label: 'Learn'    },
  { id: 'map',       emoji: 'map', label: 'Map'      },
  { id: 'profile',   emoji: 'user', label: 'Profile'  },
];

export default function Navbar() {
  const { theme, toggleTheme, page, navigate, user, unreadTotal } = useApp();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {/* ── Top Header Bar ── */}
      <header
        className={`top-header${scrolled ? ' scrolled' : ''}`}
        role="banner"
        aria-label="App header"
      >
        <div className="top-header-inner">
          {/* Brand */}
          <button
            className="top-header-brand"
            onClick={() => navigate('home')}
            aria-label="Green Hive Home"
          >
            <div className="top-brand-icon" aria-hidden="true"><Icon name="leaf" /></div>
            <span className="top-brand-name">Green Hive</span>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="top-nav-links" aria-label="Desktop navigation">
            {NAV_LINKS.map(l => (
              <button
                key={l.id}
                className={`top-nav-link ${page === l.id ? 'active' : ''}`}
                onClick={() => navigate(l.id)}
                aria-current={page === l.id ? 'page' : undefined}
              >
                <Icon name={l.emoji} className="nav-icon" /> {l.label}
              </button>
            ))}
          </nav>

          {/* Right actions */}
          <div className="top-header-actions">
            {/* Points pill */}
            <div className="pts-pill" title="Your eco-points" aria-label={`${user.points} eco points`}>
              <span aria-hidden="true"><Icon name="leaf" /></span>
              <span className="pts-pill-value">{user.points}</span>
              <span className="pts-pill-label">pts</span>
            </div>

            {/* Messages icon with unread badge */}
            <button
              className={`top-icon-btn msg-icon-btn ${page === 'messages' ? 'active' : ''}`}
              onClick={() => navigate('messages')}
              aria-label={`Messages${unreadTotal > 0 ? ` — ${unreadTotal} unread` : ''}`}
              id="messages-nav-btn"
            >
              <Icon name="message" />
              {unreadTotal > 0 && (
                <span className="msg-badge" aria-hidden="true">
                  {unreadTotal > 9 ? '9+' : unreadTotal}
                </span>
              )}
            </button>

            {/* Theme toggle */}
            <button
              className="top-icon-btn"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              id="theme-toggle-btn"
            >
              <Icon name={theme === 'light' ? 'moon' : 'sun'} />
            </button>
          </div>
        </div>
      </header>

      {/* ── Bottom Tab Bar — primary navigation ── */}
      <nav
        className="bottom-tab-bar"
        role="navigation"
        aria-label="Main navigation"
      >
        {NAV_LINKS.map(l => (
          <button
            key={l.id}
            className={`bottom-tab${page === l.id ? ' active' : ''}`}
            onClick={() => navigate(l.id)}
            aria-label={l.label}
            aria-current={page === l.id ? 'page' : undefined}
            id={`nav-tab-${l.id}`}
          >
            <span className="bottom-tab-icon" aria-hidden="true"><Icon name={l.emoji} /></span>
            <span className="bottom-tab-label">{l.label}</span>
            {page === l.id && <span className="bottom-tab-indicator" aria-hidden="true" />}
          </button>
        ))}
      </nav>
    </>
  );
}

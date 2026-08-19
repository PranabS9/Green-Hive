import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ToastContainer from './components/ToastContainer';
import IntroSplash from './components/IntroSplash';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import RecyclingPage from './pages/RecyclingPage';
import ShareMarketplacePage from './pages/ShareMarketplacePage';
import LearnPage from './pages/LearnPage';
import ProfilePage from './pages/ProfilePage';
import MapPage from './pages/MapPage';
import MessagesPage from './pages/MessagesPage';

function AppContent() {
  const { page } = useApp();

  // Intro splash: show once per session, skip if reduced motion
  const prefersReduced = typeof window !== 'undefined'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
  const alreadyPlayed = typeof sessionStorage !== 'undefined'
    ? !!sessionStorage.getItem('splashDone')
    : true;
  const [showSplash, setShowSplash] = useState(!alreadyPlayed && !prefersReduced);

  const handleSplashDone = () => {
    sessionStorage.setItem('splashDone', '1');
    setShowSplash(false);
  };

  const renderPage = () => {
    switch (page) {
      case 'home':      return <HomePage />;
      case 'recycling': return <RecyclingPage />;
      case 'share':     return <ShareMarketplacePage />;
      case 'learn':     return <LearnPage />;
      case 'map':       return <MapPage />;
      case 'profile':   return <ProfilePage />;
      case 'messages':  return <MessagesPage />;
      // legacy redirect (in case any deep link still says 'food')
      case 'food':      return <ShareMarketplacePage />;
      default:          return <HomePage />;
    }
  };

  return (
    <div className="app-shell">
      {/* Intro splash — renders above everything else */}
      {showSplash && <IntroSplash onDone={handleSplashDone} />}

      {/* Skip to content */}
      <a
        href="#main-content"
        className="skip-link"
        onFocus={e => e.target.style.top = '0'}
        onBlur={e => e.target.style.top = '-100px'}
      >
        Skip to main content
      </a>

      {/* Top header + bottom tab bar */}
      <Navbar />

      {/* Page content — padded for top header + bottom tab bar */}
      <div className={`page-content ${showSplash ? 'page-content--splash-active' : ''}`}>
        {renderPage()}
      </div>

      <Footer />

      {/* Toasts */}
      <ToastContainer />
    </div>
  );
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(
    () => localStorage.getItem('gh-auth') === 'true'
  );

  if (!isAuthenticated) {
    return <LoginPage onLogin={() => setIsAuthenticated(true)} />;
  }

  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

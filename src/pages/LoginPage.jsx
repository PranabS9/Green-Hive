import Icon from '../components/Icon';
import React, { useState } from 'react';

const DUMMY_USER = 'admin';
const DUMMY_PASS = 'admin';

const FEATURES = [
  { icon: 'recycle', label: 'Track Recycling' },
  { icon: 'handshake', label: 'Share Items' },
  { icon: 'map', label: 'Eco Map' },
  { icon: 'trophy', label: 'Earn Points' },
];

export default function LoginPage({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('Please enter a username.');
      return;
    }
    setError('');
    setLoading(true);
    setTimeout(() => {
      const uname = username.trim();
      const isAdmin = (uname.toLowerCase() === DUMMY_USER && password === DUMMY_PASS);

      if (uname.toLowerCase() === DUMMY_USER && !isAdmin) {
        setError('Incorrect password for admin account.');
        setLoading(false);
        return;
      }

      localStorage.setItem('gh-auth', 'true');

      // Initialize or load user profile based on username
      const existingDataStr = localStorage.getItem('gh-user');
      let userData = existingDataStr ? JSON.parse(existingDataStr) : null;

      if (!userData || userData.name !== uname) {
        if (isAdmin) {
          userData = {
            id: 'admin_id',
            name: 'admin',
            hostel: 'Admin Block',
            points: 1540,
            recycled: 42,
            donated: 12,
            quizScore: 100,
            badges: ['quiz-master'],
            streak: 7,
            lastActionDate: new Date().toISOString().slice(0, 10),
          };
        } else {
          userData = {
            id: Date.now().toString(),
            name: uname,
            hostel: 'Block A',
            points: 0,
            recycled: 0,
            donated: 0,
            quizScore: 0,
            badges: [],
            streak: 0,
            lastActionDate: null,
          };
        }
        localStorage.setItem('gh-user', JSON.stringify(userData));
      }

      onLogin();
    }, 700);
  };

  return (
    <div className="login-page" aria-label="Login page">
      {/* Animated background orbs */}
      <div className="login-orb login-orb--1" aria-hidden="true" />
      <div className="login-orb login-orb--2" aria-hidden="true" />
      <div className="login-orb login-orb--3" aria-hidden="true" />

      <div className="login-wrapper">
        {/* Left panel — branding */}
        <div className="login-brand-panel" aria-hidden="true">
          <div className="login-brand-inner">
            <div className="login-brand-logo">
              <Icon name="leaf" />
            </div>
            <h2 className="login-brand-title">Green Hive</h2>
            <p className="login-brand-tagline">
              Together We Create Change <Icon name="leaf" />
            </p>
            <p className="login-brand-desc">
              Your campus eco companion for tracking impact, sharing items, and building greener habits every day.
            </p>
            <div className="login-features-list">
              {FEATURES.map(f => (
                <div key={f.label} className="login-feature-chip">
                  <Icon name={f.icon} /> {f.label}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right panel — form */}
        <div className="login-card" role="main">
          <div className="login-card-header">
            <div className="login-logo-icon-sm" aria-hidden="true">
              <Icon name="leaf" />
            </div>
            <h1 className="login-title">Welcome back</h1>
            <p className="login-subtitle">Sign in to your eco dashboard</p>
          </div>

          <form onSubmit={handleSubmit} className="login-form" id="login-form" noValidate>
            {/* Username */}
            <div className="form-group">
              <label className="form-label" htmlFor="login-username">
                Username
              </label>
              <div className="login-input-wrap">
                <span className="login-input-icon" aria-hidden="true">
                  <Icon name="user" />
                </span>
                <input
                  id="login-username"
                  type="text"
                  className="form-input login-input"
                  placeholder="Enter your username"
                  value={username}
                  onChange={e => { setUsername(e.target.value); setError(''); }}
                  autoComplete="username"
                  autoFocus
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="form-group">
              <label className="form-label" htmlFor="login-password">
                Password
              </label>
              <div className="login-input-wrap">
                <span className="login-input-icon" aria-hidden="true">
                  <Icon name="lock" />
                </span>
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  className="form-input login-input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={e => { setPassword(e.target.value); setError(''); }}
                  autoComplete="current-password"
                  required
                  style={{ paddingRight: '3rem' }}
                />
                <button
                  type="button"
                  className="login-show-pass-btn"
                  onClick={() => setShowPass(p => !p)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  <Icon name={showPass ? 'eye-off' : 'eye'} />
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div className="login-error" role="alert" aria-live="polite">
                <Icon name="alert-triangle" /> {error}
              </div>
            )}

            {/* Submit */}
            <button
              id="login-submit-btn"
              type="submit"
              className="btn btn-primary login-submit-btn"
              disabled={loading}
            >
              {loading
                ? <><Icon name="loader" className="spin" /> Signing in…</>
                : <><Icon name="log-in" /> Sign In</>
              }
            </button>
          </form>

          <div className="login-hint-box">
            <Icon name="info" />
            <span>Demo: <strong>admin</strong> / <strong>admin</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
}

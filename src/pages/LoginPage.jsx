import Icon from '../components/Icon';
import React, { useState } from 'react';

const DUMMY_USER = 'admin';
const DUMMY_PASS = 'admin';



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
      const unameLower = uname.toLowerCase();
      
      // Load or initialize passwords database
      const pwdDbStr = localStorage.getItem('gh-passwords');
      const pwdDb = pwdDbStr ? JSON.parse(pwdDbStr) : { [DUMMY_USER]: DUMMY_PASS };
      
      // Check if user exists in passwords DB
      if (pwdDb[unameLower]) {
        // Verify password
        if (pwdDb[unameLower] !== password) {
          setError('Incorrect password.');
          setLoading(false);
          return;
        }
      } else {
        // Register new user password
        pwdDb[unameLower] = password;
        localStorage.setItem('gh-passwords', JSON.stringify(pwdDb));
      }

      localStorage.setItem('gh-auth', 'true');

      // Initialize or load user profile based on username
      const existingDataStr = localStorage.getItem('gh-user');
      let userData = existingDataStr ? JSON.parse(existingDataStr) : null;

      if (!userData || userData.name.toLowerCase() !== unameLower) {
        if (unameLower === DUMMY_USER) {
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


      </div>
    </div>
  );
}

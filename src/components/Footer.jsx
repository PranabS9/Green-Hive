import Icon from './Icon';
import React from 'react';
import { useApp } from '../context/AppContext';

export default function Footer() {
  const { navigate } = useApp();

  return (
    <footer className="footer" role="contentinfo">
      <div className="container">
        <div className="footer-grid">
          {/* Brand */}
          <div className="footer-brand">
            <div className="nav-brand" style={{ marginBottom: '1rem' }}>
              <div className="nav-brand-icon"><Icon name="leaf" /></div>
              <span style={{ color: '#fff', WebkitTextFillColor: '#fff' }}>Green Hive</span>
            </div>
            <p>Together We Create Change. Empowering students and communities to reduce waste, share food, and build a greener tomorrow.</p>
            <div className="footer-social" style={{ marginTop: '1.25rem' }}>
              {[<><Icon name="camera" /> 🐦',' </>,'💼','▶️'].map((icon, i) => (
                <button key={i} className="social-btn" aria-label={`Social link ${i+1}`}><Icon name={icon} /></button>
              ))}
            </div>
          </div>

          {/* Platform */}
          <div className="footer-col">
            <h4>Platform</h4>
            <ul>
              {[
                { label: 'Home', page: 'home' },
                { label: 'Recycling Guide', page: 'recycling' },
                { label: 'Food Share', page: 'food' },
                { label: 'Learn & Quiz', page: 'learn' },
                { label: 'My Profile', page: 'profile' },
              ].map(l => (
                <li key={l.page}>
                  <button onClick={() => navigate(l.page)}>{l.label}</button>
                </li>
              ))}
            </ul>
          </div>

          {/* Learn */}
          <div className="footer-col">
            <h4>Learn</h4>
            <ul>
              {['Eco Quiz', 'Sorting Game', 'Recycling Tips', 'Composting 101', 'E-Waste Guide'].map(item => (
                <li key={item}>
                  <button onClick={() => navigate('learn')}>{item}</button>
                </li>
              ))}
            </ul>
          </div>

          {/* About */}
          <div className="footer-col">
            <h4>About</h4>
            <ul>
              {['About Green Hive', 'Our Mission', 'Community Rules', 'Privacy Policy', 'Contact Us'].map(item => (
                <li key={item}>
                  <a href="#" onClick={e => e.preventDefault()}>{item}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© 2026 Green Hive. Built with <Icon name="heart" /> for a greener planet. Student Project – Front-End Engineering II.</p>
          <p>Motto: <em>"Together We Create Change."</em></p>
        </div>
      </div>
    </footer>
  );
}

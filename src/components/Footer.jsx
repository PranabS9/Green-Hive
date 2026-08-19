import Icon from './Icon';
import React from 'react';
import { useApp } from '../context/AppContext';

export default function Footer() {
  const { navigate } = useApp();

  return (
    <footer className="karo-footer" role="contentinfo">
      <div className="karo-footer-grid">
        {/* Brand Column */}
        <div className="karo-footer-col">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.5rem', fontWeight: '800', color: 'var(--karo-green-light)', marginBottom: '1rem' }}>
            <Icon name="leaf" /> Green Hive
          </div>
          <p style={{ color: '#ccc', lineHeight: '1.6', fontSize: '0.9rem', marginBottom: '2rem' }}>
            Together We Create Change.<br/> Empowering students and communities to reduce waste, share items, and build a greener tomorrow.
          </p>
          <div className="karo-socials">
            <a href="https://twitter.com/greenhive" target="_blank" rel="noopener noreferrer" className="karo-social-icon"><Icon name="twitter" /></a>
            <a href="https://linkedin.com/company/greenhive" target="_blank" rel="noopener noreferrer" className="karo-social-icon"><Icon name="linkedin" /></a>
            <a href="https://instagram.com/greenhive" target="_blank" rel="noopener noreferrer" className="karo-social-icon"><Icon name="instagram" /></a>
          </div>
        </div>

        {/* Take Action */}
        <div className="karo-footer-col">
          <h4>take action</h4>
          <ul className="karo-footer-links">
            {[
              { label: 'Recycle E-Waste', page: 'recycling' },
              { label: 'Share Items', page: 'share' },
              { label: 'Eco Map', page: 'map' },
              { label: 'Learn & Earn', page: 'learn' }
            ].map(l => (
              <li key={l.page}>
                <a href="#" onClick={(e) => { e.preventDefault(); navigate(l.page); }}>{l.label}</a>
              </li>
            ))}
          </ul>
        </div>

        {/* Other Links */}
        <div className="karo-footer-col">
          <h4>other links</h4>
          <ul className="karo-footer-links">
            {['About Us', 'Our Mission', 'Careers', 'Privacy Policy', 'Terms of Use'].map(item => (
              <li key={item}>
                <a href="#" onClick={e => e.preventDefault()}>{item}</a>
              </li>
            ))}
          </ul>
        </div>

        {/* Connect */}
        <div className="karo-footer-col">
          <h4>connect</h4>
          <ul className="karo-footer-links">
            <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'flex-start', color: '#ccc', fontSize: '0.9rem', marginBottom: '1rem' }}>
              <Icon name="map-pin" />
              <span>Green Hive HQ,<br/>Student Union Bldg, Campus 1</span>
            </li>
            <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', color: '#ccc', fontSize: '0.9rem', marginBottom: '1rem' }}>
              <Icon name="phone" />
              <span>1800 123 4567 (Toll-Free)</span>
            </li>
            <li style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', color: '#ccc', fontSize: '0.9rem' }}>
              <Icon name="message-square" />
              <span>+91 98765 43210 (WhatsApp)</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="karo-copyright">
        © 2026 Green Hive. Built for a greener planet.
      </div>
    </footer>
  );
}

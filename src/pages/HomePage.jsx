import Icon from '../components/Icon';
import React, { useState, useEffect } from 'react';
import { useForm, ValidationError } from '@formspree/react';
import { useApp } from '../context/AppContext';

const YOUTH_INSIGHTS = [
  { stat: '25%', insight: 'Only 25% of India\'s solid waste is scientifically processed, despite high youth awareness.' },
  { stat: '58%', insight: '58% of India\'s 7.8M tonnes of annual textile waste comes from post-consumer disposal.' },
  { stat: '94%', insight: '94% of Indian youth feel directly impacted by climate change.' },
  { stat: '1.39M', insight: 'India generated 1.39 million metric tonnes of e-waste in FY 2024-25.' },
];

const SECTORS = [
  { img: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?auto=format&fit=crop&w=600&q=80', title: 'recycling', desc: 'Sort and deposit waste correctly at campus drop-off points to earn points.' },
  { img: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=600&q=80', title: 'item share', desc: 'Reduce waste by donating or trading clothes, shoes, bags, and more with peers.' },
  { img: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=600&q=80', title: 'eco map', desc: 'Discover green zones, recycling hubs, and sustainable stores near you.' },
  { img: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=600&q=80', title: 'learn & earn', desc: 'Take daily quizzes and scan initiative QR codes to build your eco-knowledge.' },
];




export default function HomePage() {
  const { navigate } = useApp();
  const [slide, setSlide] = useState(0);
  const [state, handleSubmit] = useForm('xzepkqod');

  // Hero Slider
  useEffect(() => {
    const timer = setInterval(() => setSlide(s => (s + 1) % 3), 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <main className="karo-page">
      
      {/* 1. Hero Section */}
      <section className="karo-hero">
        <div className="karo-hero-slider">
          <div className={`karo-hero-slide ${slide === 0 ? 'active' : ''}`} style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=2000)' }} />
          <div className={`karo-hero-slide ${slide === 1 ? 'active' : ''}`} style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&q=80&w=2000)' }} />
          <div className={`karo-hero-slide ${slide === 2 ? 'active' : ''}`} style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1605600659908-0ef719419d41?auto=format&fit=crop&q=80&w=2000)' }} />
          <div className="karo-hero-overlay" />
        </div>
        
        <div className="karo-hero-content">
          <h1 className="karo-heading" style={{ color: '#fff' }}>the time is now.<br/>let's make a green campus possible.</h1>
        </div>
      </section>

      {/* 2. Scrolling Stats Ticker */}
      <section className="karo-ticker-wrap">
        <div className="karo-ticker">
          {[...YOUTH_INSIGHTS, ...YOUTH_INSIGHTS].map((item, i) => (
            <div className="karo-ticker-item" key={i}>
              <span className="karo-ticker-stat">{item.stat}</span>
              <span className="karo-ticker-lbl">{item.insight}</span>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Mission / Rethink Section */}
      <section className="karo-mission">
        <div className="karo-mission-text">
          <span className="karo-eyebrow">take-make-waste is obsolete</span>
          <h2 className="karo-heading">rethink your legacy</h2>
          <p style={{ fontSize: '1.2rem', lineHeight: '1.6', color: '#ccc', maxWidth: '600px' }}>
            Green Hive empowers students to take control of their environmental impact. By making recycling, sharing, and learning effortless, we transform campuses into circular micro-economies.
          </p>
        </div>
        <div className="karo-mission-img" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=1200)' }} />
      </section>

      {/* 4. Multi-Sector / Solutions */}
      <section className="karo-section karo-sectors">
        <span className="karo-eyebrow">we are multi-sectoral</span>
        <h2 className="karo-heading">we create circular solutions for youth leaders</h2>
        <div className="karo-sector-grid">
          {SECTORS.map((s, i) => {
            const targetRoute = s.title === 'recycling' ? 'recycling' : s.title === 'item share' ? 'share' : s.title === 'eco map' ? 'map' : 'learn';
            return (
              <div className="karo-sector-card" key={i} onClick={() => navigate(targetRoute)} style={{ cursor: 'pointer' }}>
                <img src={s.img} alt={s.title} className="karo-sector-img" />
                <div className="karo-sector-content">
                  <h3 className="karo-sector-title">{s.title}</h3>
                  <p className="karo-sector-desc">{s.desc}</p>
                  <a href="#" className="karo-link" onClick={(e) => { e.preventDefault(); navigate(targetRoute); }}>learn more <Icon name="arrow-right" /></a>
                </div>
              </div>
            );
          })}
        </div>
      </section>


      {/* 6. Audience CTA Cards */}
      <section className="karo-section karo-audience">
        <span className="karo-eyebrow">we bring sustainability within your reach</span>
        <h2 className="karo-heading" style={{ maxWidth: '800px', marginBottom: '1rem' }}>tailored experiences for every changemaker</h2>
        <div className="karo-audience-grid">
          <div className="karo-audience-card">
            <img src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800" className="karo-audience-bg" alt="Students" />
            <div className="karo-audience-content">
              <h3>Students</h3>
              <button className="karo-btn" style={{ background: '#fff', color: 'var(--karo-green)' }} onClick={() => navigate('profile')}>Start Earning Points</button>
            </div>
          </div>
          <div className="karo-audience-card">
            <img src="https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=800" className="karo-audience-bg" alt="Campuses" />
            <div className="karo-audience-content">
              <h3>Campuses</h3>
              <button className="karo-btn" style={{ background: '#fff', color: 'var(--karo-green)' }} onClick={() => navigate('map')}>Register Campus</button>
            </div>
          </div>
          <div className="karo-audience-card">
            <img src="https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=800" className="karo-audience-bg" alt="NGOs" />
            <div className="karo-audience-content">
              <h3>NGOs & Brands</h3>
              <button className="karo-btn" style={{ background: '#fff', color: 'var(--karo-green)' }} onClick={() => navigate('map')}>Partner With Us</button>
            </div>
          </div>
        </div>
      </section>



      {/* 9. Partners Strip */}
      <section className="karo-section karo-partners">
        <span className="karo-eyebrow">leaders trust us</span>
        <h2 className="karo-heading">driving change together</h2>
        <div className="karo-partners-scroll">
          <div className="karo-partners-track">
            {/* Repeated for infinite scroll effect */}
            {[1,2,3,4,5,6,1,2,3,4,5,6].map((num, i) => (
              <img key={i} src={`https://logo.clearbit.com/${['unep.org', 'wwf.org', 'greenpeace.org', 'who.int', 'nature.org', 'oxfam.org'][num-1]}`} alt="Partner Logo" className="karo-partner-logo" onError={(e) => { e.target.style.display = 'none'; }} />
            ))}
          </div>
        </div>
      </section>

      {/* 10. Testimonials / Vision */}
      <section className="karo-section karo-testimonials">
        <span className="karo-eyebrow" style={{ color: '#a5d6a7' }}>our vision</span>
        <h2 className="karo-heading">why we built green hive.</h2>
        <div className="karo-test-grid">
          {[
            { q: "We believe every individual has the power to make a difference. Green Hive was built to turn climate anxiety into daily, rewarding action.", auth: "Our Mission", title: "Empowering Action" },
            { q: "A circular campus is possible when sharing becomes easier than buying new. We're providing the digital tools to make thrift and sharing the default.", auth: "Our Vision", title: "Circular Economy" },
            { q: "Sustainability shouldn't be a chore. By gamifying eco-friendly habits, we want to prove that saving the planet can be engaging, social, and fun.", auth: "Our Promise", title: "Rewarding Impact" }
          ].map((t, i) => (
            <div className="karo-test-card" key={i}>
              <div className="karo-test-quote">"{t.q}"</div>
              <div className="karo-test-author">{t.auth}</div>
              <div className="karo-test-title">{t.title}</div>
            </div>
          ))}
        </div>
      </section>



      {/* 12. Contact Form */}
      <section className="karo-section karo-contact">
        <span className="karo-eyebrow">let's make this possible</span>
        <h2 className="karo-heading">together</h2>
        
        <form className="karo-form" onSubmit={handleSubmit}>
          {state.succeeded ? (
            <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--karo-green)' }}>
              <Icon name="check-circle" style={{ fontSize: '4rem', marginBottom: '1rem' }} />
              <h2>Thank you for reaching out!</h2>
              <p>We've received your details and will get back to you shortly.</p>
            </div>
          ) : (
            <>
              <div className="karo-role-radios">
                <span style={{ fontWeight: '700', marginRight: '1rem' }}>I am:</span>
                {['A Student', 'A Campus Admin', 'An NGO/Brand'].map((role) => (
                  <label className="karo-radio-label" key={role}>
                    <input type="radio" name="role" required /> {role}
                  </label>
                ))}
              </div>
              
              <div className="karo-form-grid">
                <input type="text" name="name" className="karo-input" placeholder="Full Name *" required />
                <input type="email" name="email" className="karo-input" placeholder="Email Address *" required />
                <input type="text" name="organization" className="karo-input" placeholder="Organization / Campus" />
                <input type="tel" name="phone" className="karo-input" placeholder="Phone Number" />
                <select name="subject" className="karo-input full" required>
                  <option value="">How can we help you? *</option>
                  <option>Register my campus</option>
                  <option>Partner for an eco-drive</option>
                  <option>Feedback & Support</option>
                  <option>Other</option>
                </select>
                <textarea name="message" className="karo-input full" placeholder="Your Message" rows="4"></textarea>
                <div className="full" style={{ textAlign: 'right' }}>
                  <button type="submit" className="karo-btn" disabled={state.submitting}>
                    {state.submitting ? 'Submitting...' : 'Submit Details'}
                  </button>
                </div>
              </div>
            </>
          )}
        </form>
      </section>

    </main>
  );
}

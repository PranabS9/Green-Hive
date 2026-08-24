import Icon from '../components/Icon';
import React, { useState, useEffect } from 'react';
import { useForm } from '@formspree/react';
import { useApp } from '../context/AppContext';

const YOUTH_INSIGHTS = [
  { stat: '500+', insight: 'Textbooks are thrown away every year when they could be shared.' },
  { stat: '2 Tons', insight: 'Of e-waste is generated locally annually.' },
  { stat: '80%', insight: 'Of people say they want to recycle but don\'t know where the bins are.' },
  { stat: '3000+', insight: 'Single-use plastic cups are used in local cafeterias weekly.' },
];

const SECTORS = [
  { img: 'https://images.unsplash.com/photo-1605600659908-0ef719419d41?auto=format&fit=crop&w=600&q=80', title: 'recycle', desc: 'Earn points by throwing waste in the correct bin.' },
  { img: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=600&q=80', title: 'share items', desc: 'Trade your old clothes, books, and bags with others.' },
  { img: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=600&q=80', title: 'eco map', desc: 'Find recycling bins and green spots near you.' },
  { img: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=600&q=80', title: 'learn & earn', desc: 'Play daily quizzes, learn about the environment, and earn extra points.' },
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
          <h1 className="karo-heading" style={{ color: '#fff' }}>Swap old items, use the right bins, <br/>and keep the environment clean.</h1>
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
          <span className="karo-eyebrow">A community initiative</span>
          <h2 className="karo-heading">Why we built this</h2>
          <p style={{ fontSize: '1.2rem', lineHeight: '1.6', color: '#ccc', maxWidth: '600px' }}>
            We were tired of seeing perfectly good electronics and books thrown away. Green Hive is our way to ensure items are reused by others, and waste ends up in the right bins.
          </p>
        </div>
        <div className="karo-mission-img" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=1200)' }} />
      </section>

      {/* 4. Multi-Sector / Solutions */}
      <section className="karo-section karo-sectors">
        <span className="karo-eyebrow">What to do?</span>
        <h2 className="karo-heading">Everything in one place</h2>
        <div className="karo-sector-grid">
          {SECTORS.map((s, i) => {
            const targetRoute = s.title === 'recycle' ? 'recycling' : s.title === 'share items' ? 'share' : s.title === 'eco map' ? 'map' : 'learn';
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










      {/* 10. Goals / Vision */}
      <section className="karo-section karo-testimonials">
        <div className="karo-test-grid" style={{ marginTop: '3rem' }}>
          {[
            { title: "Zero E-Waste", desc: "No broken charger or battery should end up in a regular bin. Proper recycling is our biggest target." },
            { title: "Community Help", desc: "Instead of throwing away old books or clothes, share them with others and help the community." },
            { title: "Awareness", desc: "Teaching everyone that a small effort (like putting plastic in the right bin) can make a huge impact on nature." }
          ].map((goal, i) => (
            <div className="karo-test-card" key={i}>
              <div style={{ fontSize: '1.5rem', fontWeight: 800, textTransform: 'uppercase', marginBottom: '1rem', color: '#fff' }}>{goal.title}</div>
              <div style={{ fontSize: '1.1rem', lineHeight: '1.6', opacity: 0.9 }}>{goal.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* 12. Contact Form */}
      <section className="karo-section karo-contact">
        <span className="karo-eyebrow">Get in touch</span>
        <h2 className="karo-heading">Contact the team</h2>
        
        <form className="karo-form" onSubmit={handleSubmit}>
          {state.succeeded ? (
            <div style={{ textAlign: 'center', padding: '3rem 0', color: 'var(--karo-green)' }}>
              <Icon name="check-circle" style={{ fontSize: '4rem', marginBottom: '1rem' }} />
              <h2>Thanks for reaching out!</h2>
              <p>We've received your message and will get back to you soon.</p>
            </div>
          ) : (
            <>
              <div className="karo-role-radios">
                <span style={{ fontWeight: '700', marginRight: '1rem' }}>I am:</span>
                {['A Student', 'Faculty / Staff', 'Other'].map((role) => (
                  <label className="karo-radio-label" key={role}>
                    <input type="radio" name="role" required /> {role}
                  </label>
                ))}
              </div>
              
              <div className="karo-form-grid">
                <input type="text" name="name" className="karo-input" placeholder="Full Name *" required />
                <input type="email" name="email" className="karo-input" placeholder="Your Email *" required />
                <select name="subject" className="karo-input full" required>
                  <option value="">What's this about? *</option>
                  <option>Bug report / Issue</option>
                  <option>Join the team</option>
                  <option>Feedback or Suggestion</option>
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

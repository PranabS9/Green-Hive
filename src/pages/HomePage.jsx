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
          <h1 className="karo-heading" style={{ color: '#fff' }}>Swap old items, use the right bins, <br />and keep the environment clean.</h1>
        </div>
      </section>

      {/* 2. Stats Section */}
      <section style={{ width: '100%', background: 'var(--karo-green)', color: '#fff', padding: '4rem 0' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '3rem', maxWidth: '1200px', margin: '0 auto', padding: '0 2rem', textAlign: 'center' }}>
          {YOUTH_INSIGHTS.map((item, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
              <span style={{ fontSize: '3.5rem', fontWeight: 800, whiteSpace: 'nowrap', lineHeight: 1 }}>{item.stat}</span>
              <span style={{ fontSize: '1rem', fontWeight: 500, lineHeight: 1.4, opacity: 0.8, maxWidth: '250px' }}>{item.insight}</span>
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

      {/* 4. Features Overview */}
      <section className="karo-section" style={{ background: '#fff' }}>
        <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
          <span className="karo-eyebrow">Explore Green Hive</span>
          <h2 className="karo-heading" style={{ color: 'var(--karo-green)' }}>Everything you need to go green</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
          {[
            { icon: 'book', title: 'Learn & Earn', desc: 'Read facts, take quizzes, and earn points on our leaderboard.' },
            { icon: 'trash-2', title: 'Smart Recycling', desc: 'Find out exactly which bin to use for everyday items.' },
            { icon: 'shopping-bag', title: 'Marketplace', desc: 'Share old books, electronics, and clothes with the community.' }
          ].map((feature, i) => (
            <div key={i} style={{ padding: '2rem', background: 'var(--karo-bg-light)', borderRadius: '12px', textAlign: 'center', transition: 'transform 0.3s' }} className="feature-card">
              <Icon name={feature.icon} style={{ fontSize: '3rem', color: 'var(--karo-green-light)', marginBottom: '1rem' }} />
              <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: 'var(--karo-text-dark)' }}>{feature.title}</h3>
              <p style={{ color: '#666', lineHeight: '1.6' }}>{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. How It Works */}
      <section className="karo-section" style={{ background: 'var(--karo-bg-light)' }}>
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <span className="karo-eyebrow">Simple Steps</span>
            <h2 className="karo-heading" style={{ color: 'var(--karo-text-dark)' }}>How Green Hive Works</h2>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {[
              { step: '01', title: 'Sign Up', desc: 'Create your account to start tracking your green journey and points.' },
              { step: '02', title: 'Learn & Sort', desc: 'Use our guides to sort your waste properly or take quizzes to learn more.' },
              { step: '03', title: 'Share & Earn', desc: 'Post items you no longer need on the marketplace and earn rewards for being eco-friendly.' }
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '2rem', background: '#fff', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                <div style={{ fontSize: '3rem', fontWeight: 900, color: 'var(--karo-green)', opacity: 0.2 }}>{item.step}</div>
                <div>
                  <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: 'var(--karo-text-dark)' }}>{item.title}</h3>
                  <p style={{ color: '#666', lineHeight: '1.5', margin: 0 }}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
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

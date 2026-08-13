import Icon from '../components/Icon';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import initialListings from '../data/foodListings.json';
import FoodShareCamera from '../components/FoodShareCamera';

const CATEGORIES = ['All', 'Cooked', 'Packaged', 'Raw', 'Dairy'];

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr)) / 60000;
  if (diff < 60) return `${Math.floor(diff)}m ago`;
  if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
  return `${Math.floor(diff / 1440)}d ago`;
}

function timeLeft(dateStr) {
  const diff = (new Date(dateStr) - Date.now()) / 60000;
  if (diff <= 0) return 'Expired';
  if (diff < 60) return `${Math.floor(diff)}m left`;
  if (diff < 1440) return `${Math.floor(diff / 60)}h left`;
  return `${Math.floor(diff / 1440)}d left`;
}

export default function FoodSharePage() {
  const { awardPoints, incrementDonated, claimMeal, addToast, user } = useApp();
  const [listings,    setListings]    = useState(initialListings);
  const [filter,      setFilter]      = useState('All');
  const [showForm,    setShowForm]    = useState(false);
  const [claimedIds,  setClaimedIds]  = useState([]);
  const [photo,       setPhoto]       = useState(null);  // dataURL from FoodShareCamera
  const [form, setForm] = useState({
    name: '', emoji: '🍛', quantity: '', location: '', description: '', category: 'Cooked', expiresIn: '6',
  });
  const [formSuccess, setFormSuccess] = useState(false);

  const EMOJIS = [<><Icon name="sprout" /> 🍛','🍞','🍌','🥛','🍜','🍚','🥗','🍱',' </>,'🥘'];

  const filtered = filter === 'All' ? listings : listings.filter(l => l.category === filter);

  const handleClaim = (id) => {
    if (claimedIds.includes(id)) return;
    setClaimedIds(prev => [...prev, id]);
    claimMeal(); // decrements mealsAvailable in context
    awardPoints(15, 'Food item claimed – great save!');
    addToast('utensils', 'Food Claimed!', 'Thank you for reducing waste.');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const now       = new Date().toISOString();
    const expiresAt = new Date(Date.now() + parseInt(form.expiresIn) * 3600000).toISOString();
    const newListing = {
      id: Date.now(),
      name: form.name,
      emoji: form.emoji,
      photo: photo || null,   // optional photo dataURL
      quantity: form.quantity,
      location: form.location,
      postedBy: user.name || 'You',
      postedAt: now,
      expiresAt,
      category: form.category,
      tags: ['veg'],
      description: form.description,
      urgent: parseInt(form.expiresIn) <= 4,
    };
    setListings(prev => [newListing, ...prev]);
    incrementDonated();
    awardPoints(20, 'Food listing posted – amazing!');
    setFormSuccess(true);
    setShowForm(false);
    setPhoto(null);
    setTimeout(() => setFormSuccess(false), 4000);
    setForm({ name: '', emoji: '🍛', quantity: '', location: '', description: '', category: 'Cooked', expiresIn: '6' });
  };

  return (
    <main id="main-content">
      {/* Banner */}
      <div className="page-banner">
        <div className="container">
          <h1><Icon name="utensils" /> Food Share Board</h1>
          <p>Post surplus food or claim from neighbours — every meal saved fights waste.</p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          {/* Top bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            {/* Category filter */}
            <div className="tabs" role="group" aria-label="Filter food listings">
              {CATEGORIES.map(c => (
                <button
                  key={c}
                  id={`food-filter-${c.toLowerCase()}`}
                  className={`tab-btn${filter === c ? ' active' : ''}`}
                  onClick={() => setFilter(c)}
                  aria-pressed={filter === c}
                >
                  {c}
                </button>
              ))}
            </div>

            <button
              id="post-food-btn"
              className="btn btn-primary"
              onClick={() => setShowForm(s => !s)}
            >
              {showForm ? '✕ Cancel' : '+ Post Food'}
            </button>
          </div>

          {/* Success alert */}
          {formSuccess && (
            <div className="alert alert-success" style={{ marginBottom: '1.5rem', animation: 'fadeInUp 0.3s ease' }}>
              <span><Icon name="award" /></span>
              <span><strong>Listing posted!</strong> You earned +20 pts for sharing food.</span>
            </div>
          )}

          {/* Post food form */}
          {showForm && (
            <div className="form-section" style={{ marginBottom: '2rem', animation: 'fadeInUp 0.35s ease' }}>
              <h3 style={{ marginBottom: '1.5rem' }}>📋 Post a Food Listing</h3>
              <form onSubmit={handleSubmit} id="food-listing-form">
                <div className="grid-2" style={{ gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="food-name">Food Item Name *</label>
                    <input
                      id="food-name"
                      type="text"
                      className="form-input"
                      placeholder="e.g. Dal Makhani"
                      value={form.name}
                      onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="food-emoji">Emoji Icon</label>
                    <select
                      id="food-emoji"
                      className="form-select"
                      value={form.emoji}
                      onChange={e => setForm(f => ({ ...f, emoji: e.target.value }))}
                    >
                      {EMOJIS.map(em => <option key={em} value={em}>{em}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="food-quantity">Quantity *</label>
                    <input
                      id="food-quantity"
                      type="text"
                      className="form-input"
                      placeholder="e.g. 3 servings"
                      value={form.quantity}
                      onChange={e => setForm(f => ({ ...f, quantity: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="food-location">Location *</label>
                    <input
                      id="food-location"
                      type="text"
                      className="form-input"
                      placeholder="e.g. Block A Room 204"
                      value={form.location}
                      onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="food-category">Category</label>
                    <select
                      id="food-category"
                      className="form-select"
                      value={form.category}
                      onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                    >
                      {['Cooked', 'Packaged', 'Raw', 'Dairy'].map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="food-expires">Expires In (hours)</label>
                    <select
                      id="food-expires"
                      className="form-select"
                      value={form.expiresIn}
                      onChange={e => setForm(f => ({ ...f, expiresIn: e.target.value }))}
                    >
                      {['2','4','6','12','24','48'].map(h => <option key={h} value={h}>{h} hours</option>)}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="food-description">Description</label>
                  <textarea
                    id="food-description"
                    className="form-textarea"
                    placeholder="Tell people about the food — freshness, ingredients, etc."
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  />
                </div>

                {/* ── Camera component — inserted between description and submit ── */}
                <div className="form-group">
                  <label className="form-label">
                    Photo <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>(optional)</span>
                  </label>
                  <FoodShareCamera onPhotoReady={(dataUrl) => setPhoto(dataUrl)} />
                </div>

                <button type="submit" id="food-submit-btn" className="btn btn-primary" style={{ width: '100%' }}>
                  🚀 Post Listing (+20 pts)
                </button>
              </form>
            </div>
          )}

          {/* Listings */}
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}><Icon name="utensils" /></div>
              <h3>No listings in this category</h3>
              <p>Be the first to post food here!</p>
            </div>
          ) : (
            <div className="grid-3">
              {filtered.map(item => {
                const claimed = claimedIds.includes(item.id);
                const expired = new Date(item.expiresAt) < Date.now();
                return (
                  <article key={item.id} className="food-card" aria-label={`Food listing: ${item.name}`}>
                    <div className="food-card-image" aria-hidden="true">
                      {/* Show photo if available, else emoji */}
                      {item.photo ? (
                        <img
                          src={item.photo}
                          alt={item.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }}
                        />
                      ) : (
                        <span style={{ fontSize: '4.5rem' }}><Icon name={item.emoji} /></span>
                      )}
                    </div>
                    <div className="food-card-body">
                      <h3>{item.name}</h3>
                      <div className="food-card-meta">
                        <span><Icon name="user" /> {item.postedBy}</span>
                        <span>📍 {item.location}</span>
                        <span>⏱ {timeAgo(item.postedAt)}</span>
                      </div>
                      {item.description && (
                        <p style={{ fontSize: '0.85rem', marginBottom: '0.5rem' }}>{item.description}</p>
                      )}
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <span className="badge-tag badge-green">{item.category}</span>
                        <span className="badge-tag badge-sky">📦 {item.quantity}</span>
                        {item.tags.map(tag => (
                          <span key={tag} className="badge-tag badge-earth">{tag}</span>
                        ))}
                      </div>
                    </div>
                    <div className="food-card-footer">
                      <span className={`expiry-tag ${item.urgent && !expired ? 'expiry-urgent' : 'expiry-fresh'}`}>
                        {expired ? '<Icon name="alert-triangle" /> Expired' : `<Icon name="clock" /> ${timeLeft(item.expiresAt)}`}
                      </span>
                      <button
                        id={`claim-btn-${item.id}`}
                        className={`btn btn-sm ${claimed || expired ? 'btn-ghost' : 'btn-primary'}`}
                        onClick={() => handleClaim(item.id)}
                        disabled={claimed || expired}
                        aria-label={claimed ? 'Already claimed' : `Claim ${item.name}`}
                      >
                        {claimed ? '<><Icon name="check" size="0.9em" /> Claimed</>' : expired ? 'Expired' : '<Icon name="hand" /> Claim'}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Impact note */}
          <div style={{ textAlign: 'center', marginTop: '3rem', padding: '2rem', background: 'var(--bg-card)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-card)' }}>
            <p style={{ fontSize: '1rem' }}>
              <Icon name="sprout" /> <strong>{listings.length} active listings</strong> · <strong>{claimedIds.length} items claimed</strong> by you this session
              <br />
              <span style={{ fontSize: '0.85rem', marginTop: '0.4rem', display: 'block' }}>
                Every claimed meal = 15 pts for you + food saved from waste <Icon name="heart" />
              </span>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}

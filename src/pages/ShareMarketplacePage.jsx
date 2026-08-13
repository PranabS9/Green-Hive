import Icon from '../components/Icon';
import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { getShares, createShare } from '../services/api';

const CATEGORIES = ['All', 'Clothes', 'Shoes', 'Other'];
const CONDITIONS = ['New', 'Good', 'Worn'];

const CONDITION_COLORS = {
  New:  { cls: 'badge-green', label: <><Icon name="zap" />  New</> },
  Good: { cls: 'badge-sky',   label: <><Icon name="check" />  Good</> },
  Worn: { cls: 'badge-earth', label: <><Icon name="refresh-cw" />  Worn</> },
};

function timeAgo(dateStr) {
  const diff = (Date.now() - new Date(dateStr)) / 60000;
  if (diff < 60) return `${Math.floor(diff)}m ago`;
  if (diff < 1440) return `${Math.floor(diff / 60)}h ago`;
  return `${Math.floor(diff / 1440)}d ago`;
}

/* ── Item Detail Sheet ──────────────────────────────────────── */
function ItemDetailSheet({ item, onClose, onMessage }) {
  const cond = CONDITION_COLORS[item.condition] || CONDITION_COLORS.Good;
  return (
    <div
      className="modal-overlay share-detail-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={`Item: ${item.title}`}
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="share-detail-sheet">
        <button className="modal-close-btn" onClick={onClose} aria-label="Close detail">✕</button>

        {/* Photo / Emoji hero */}
        <div className="share-detail-hero">
          {item.photo
            ? <img src={item.photo} alt={item.title} className="share-detail-img" />
            : <span className="share-detail-emoji"><Icon name={item.emoji} /></span>
          }
        </div>

        <div className="share-detail-body">
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
            <span className={`badge-tag ${cond.cls}`}>{cond.label}</span>
            <span className="badge-tag badge-green">{item.category}</span>
          </div>
          <h2 style={{ marginBottom: '0.5rem', fontSize: '1.4rem' }}>{item.title}</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem', lineHeight: 1.7 }}>
            {item.description}
          </p>

          <div className="share-detail-meta-row">
            <span><Icon name="user" /> <strong>{item.postedBy}</strong></span>
            <span><Icon name="map-pin" /> {item.pickup}</span>
            <span><Icon name="clock" /> {timeAgo(item.postedAt)}</span>
            {item.distance && <span><Icon name="map" /> {item.distance}</span>}
          </div>

          <button
            className="btn btn-primary share-msg-btn"
            id={`message-poster-btn-${item.id}`}
            onClick={() => onMessage(item)}
          >
            <Icon name="message" /> Message {item.postedBy.split(' ')[0]}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Add Post Form ───────────────────────────────────────────── */
function AddPostForm({ onSubmit, onCancel, userName }) {
  const [form, setForm] = useState({
    title: '',
    category: 'Clothes',
    condition: 'Good',
    description: '',
    pickup: '',
  });
  const [photos, setPhotos] = useState([]); // up to 4 dataURLs
  const fileInputRef = useRef();

  const handlePhotoChange = (e) => {
    const files = Array.from(e.target.files).slice(0, 4 - photos.length);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onload = ev => setPhotos(p => [...p, ev.target.result].slice(0, 4));
      reader.readAsDataURL(file);
    });
  };

  const removePhoto = idx => setPhotos(p => p.filter((_, i) => i !== idx));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      ...form,
      photos,
      photo: photos[0] || null,
      emoji: form.category === 'Clothes' ? 'shirt' : form.category === 'Shoes' ? 'footprints' : 'package',
      postedBy: userName || 'You',
      avatar: (userName || 'You').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(),
    });
  };

  return (
    <div className="form-section" style={{ marginBottom: '2rem', animation: 'fadeInUp 0.35s ease' }}>
      <h3 style={{ marginBottom: '1.5rem' }}><Icon name="handshake" /> Post an Item to Share</h3>
      <form onSubmit={handleSubmit} id="share-item-form">
        <div className="grid-2" style={{ gap: '1rem' }}>
          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label" htmlFor="share-title">Item Title *</label>
            <input
              id="share-title"
              type="text"
              className="form-input"
              placeholder="e.g. Denim Jacket — Size M"
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="share-category">Category</label>
            <select
              id="share-category"
              className="form-select"
              value={form.category}
              onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
            >
              {['Clothes', 'Shoes', 'Other'].map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="share-condition">Condition</label>
            <select
              id="share-condition"
              className="form-select"
              value={form.condition}
              onChange={e => setForm(f => ({ ...f, condition: e.target.value }))}
            >
              {CONDITIONS.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="form-group" style={{ gridColumn: '1 / -1' }}>
            <label className="form-label" htmlFor="share-pickup">Pickup Location / Area *</label>
            <input
              id="share-pickup"
              type="text"
              className="form-input"
              placeholder="e.g. Block A Room 204, Hostel Gate, Library"
              value={form.pickup}
              onChange={e => setForm(f => ({ ...f, pickup: e.target.value }))}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="share-description">Description</label>
          <textarea
            id="share-description"
            className="form-textarea"
            placeholder="Size, colour, any notable wear, why you're giving it away..."
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            rows={3}
          />
        </div>

        {/* Photo upload — up to 4 */}
        <div className="form-group">
          <label className="form-label">
            Photos <span style={{ fontWeight: 400, color: 'var(--text-muted)' }}>(up to 4, optional)</span>
          </label>
          <div className="share-photo-grid">
            {photos.map((src, i) => (
              <div key={i} className="share-photo-slot share-photo-slot--filled">
                <img src={src} alt={`Photo ${i + 1}`} />
                <button
                  type="button"
                  className="share-photo-remove"
                  onClick={() => removePhoto(i)}
                  aria-label={`Remove photo ${i + 1}`}
                >✕</button>
              </div>
            ))}
            {photos.length < 4 && (
              <button
                type="button"
                className="share-photo-slot share-photo-slot--add"
                onClick={() => fileInputRef.current?.click()}
                aria-label="Add photo"
              >
                <span><Icon name="camera" /></span>
                <span>Add Photo</span>
              </button>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            style={{ display: 'none' }}
            onChange={handlePhotoChange}
            id="share-photo-input"
          />
        </div>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <button type="submit" id="share-submit-btn" className="btn btn-primary" style={{ flex: 1 }}>
            <Icon name="send" /> Post Item (+20 pts)
          </button>
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

/* ── Main Page ───────────────────────────────────────────────── */
export default function ShareMarketplacePage() {
  const { awardPoints, addToast, navigate, openThread, user } = useApp();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('All');
  const [showForm, setShowForm] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [formSuccess, setFormSuccess] = useState(false);

  useEffect(() => {
    fetchShares();
  }, []);

  const fetchShares = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getShares();
      setListings(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const filtered = filter === 'All' ? listings : listings.filter(l => l.category === filter);

  const handleAddPost = async (data) => {
    try {
      // Simulate distance generation and form prep
      const postData = {
        title: data.title,
        category: data.category,
        condition: data.condition,
        description: data.description,
        pickup: data.pickup,
        distance: '0 km',
        postedBy: data.postedBy,
        avatar: data.avatar,
        postedAt: new Date().toISOString(),
        photo: data.photo || null,
        emoji: data.emoji,
      };
      
      const newShare = await createShare(postData);
      // Fallback if backend doesn't return the full created object
      const addedShare = newShare || { ...postData, id: Date.now() };

      setListings(prev => [addedShare, ...prev]);
      awardPoints(20, 'Item posted — nice sharing!');
      setFormSuccess(true);
      setShowForm(false);
      setTimeout(() => setFormSuccess(false), 4000);
    } catch (err) {
      addToast('error', 'Post Failed', err.message || 'Could not post the item.');
    }
  };

  const handleMessagePoster = (item) => {
    openThread(item);
    setSelectedItem(null);
    addToast('message', 'Thread opened!', `Chat with ${item.postedBy.split(' ')[0]} about "${item.title}"`);
    navigate('messages');
  };

  return (
    <main id="main-content">
      {/* Banner */}
      <div className="page-banner">
        <div className="container">
          <h1><Icon name="handshake" /> Share &amp; Give</h1>
          <p>Give preloved clothes, shoes, and items a second life — post or browse to connect with neighbours.</p>
        </div>
      </div>

      <div className="section">
        <div className="container">

          {/* Top bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            {/* Category filter pills */}
            <div className="tabs" role="group" aria-label="Filter item listings">
              {CATEGORIES.map(c => (
                <button
                  key={c}
                  id={`share-filter-${c.toLowerCase()}`}
                  className={`tab-btn${filter === c ? ' active' : ''}`}
                  onClick={() => setFilter(c)}
                  aria-pressed={filter === c}
                >
                  <Icon name={c === 'Clothes' ? 'shirt' : c === 'Shoes' ? 'footprints' : c === 'Other' ? 'package' : 'globe'} /> {c}
                </button>
              ))}
            </div>

            <button
              id="post-item-btn"
              className="btn btn-primary"
              onClick={() => setShowForm(s => !s)}
            >
              {showForm ? '✕ Cancel' : '+ Add Post'}
            </button>
          </div>

          {/* Success alert */}
          {formSuccess && (
            <div className="alert alert-success" style={{ marginBottom: '1.5rem', animation: 'fadeInUp 0.3s ease' }}>
              <span><Icon name="award" /></span>
              <span><strong>Item posted!</strong> You earned +20 pts for sharing.</span>
            </div>
          )}

          {/* Add post form */}
          {showForm && (
            <AddPostForm
              onSubmit={handleAddPost}
              onCancel={() => setShowForm(false)}
              userName={user.name}
            />
          )}

          {/* Item grid / Loading / Error states */}
          {loading ? (
            <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}><Icon name="loader" className="spin" /></div>
              <h3>Loading shared items...</h3>
            </div>
          ) : error ? (
            <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--reward)' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}><Icon name="alert-triangle" /></div>
              <h3>Failed to load items</h3>
              <p>{error}</p>
              <button className="btn btn-outline" style={{ marginTop: '1rem' }} onClick={fetchShares}>
                <Icon name="refresh-cw" /> Try Again
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '4rem 0', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}><Icon name="handshake" /></div>
              <h3>No items in this category</h3>
              <p>Be the first to post here!</p>
            </div>
          ) : (
            <div className="share-grid">
              {filtered.map(item => {
                const cond = CONDITION_COLORS[item.condition] || CONDITION_COLORS.Good;
                return (
                  <article
                    key={item.id}
                    className="share-card card"
                    aria-label={`Share item: ${item.title}`}
                    onClick={() => setSelectedItem(item)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={e => e.key === 'Enter' && setSelectedItem(item)}
                    id={`share-card-${item.id}`}
                  >
                    {/* Photo / Emoji */}
                    <div className="share-card-img-wrap">
                      {item.photo
                        ? <img src={item.photo} alt={item.title} className="share-card-img" />
                        : <span className="share-card-emoji"><Icon name={item.emoji} /></span>
                      }
                      <span className={`share-card-cond-badge badge-tag ${cond.cls}`}>
                        {cond.label}
                      </span>
                    </div>

                    <div className="share-card-body">
                      <div style={{ display: 'flex', gap: '0.35rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                        <span className="badge-tag badge-green" style={{ fontSize: '0.7rem' }}>{item.category}</span>
                      </div>
                      <h3 className="share-card-title">{item.title}</h3>
                      <div className="share-card-meta">
                        <span><Icon name="user" /> {item.postedBy}</span>
                        {item.distance && <span><Icon name="map" /> {item.distance}</span>}
                        <span><Icon name="map-pin" /> {item.pickup}</span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {/* Impact note */}
          <div style={{ textAlign: 'center', marginTop: '3rem', padding: '2rem', background: 'var(--bg-card)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-card)' }}>
            <p style={{ fontSize: '1rem' }}>
              <Icon name="sprout" /> <strong>{listings.length} items listed</strong> for sharing in your community
              <br />
              <span style={{ fontSize: '0.85rem', marginTop: '0.4rem', display: 'block' }}>
                Every item shared = less fast fashion waste + 20 pts for you <Icon name="heart" />
              </span>
            </p>
          </div>

        </div>
      </div>

      {/* Item detail sheet */}
      {selectedItem && (
        <ItemDetailSheet
          item={selectedItem}
          onClose={() => setSelectedItem(null)}
          onMessage={handleMessagePoster}
        />
      )}
    </main>
  );
}

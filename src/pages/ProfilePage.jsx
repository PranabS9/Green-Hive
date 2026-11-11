import Icon from '../components/Icon';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import api from '../services/api';

const MEDAL = [
  <Icon key="gold" name="award" style={{ color: '#FFD700' }} />,
  <Icon key="silver" name="award" style={{ color: '#C0C0C0' }} />,
  <Icon key="bronze" name="award" style={{ color: '#CD7F32' }} />
];

export default function ProfilePage() {
  const { user, setUser, leaderboard, addToast } = useApp();
  const [activeTab, setActiveTab] = useState('stats');
  const [editing, setEditing] = useState(false);
  const [formName, setFormName] = useState(user.name || '');
  const [saving, setSaving] = useState(false);

  // Combine live backend leaderboard with user if needed
  const combinedBoard = [...(leaderboard || [])];
  if (user && user.id) {
    const existingIndex = combinedBoard.findIndex(u => u.id === user.id || u.id === 'current_user');
    if (existingIndex === -1) {
      combinedBoard.push({ ...user, avatar: user.avatar || 'leaf' });
    } else {
      combinedBoard[existingIndex] = { ...combinedBoard[existingIndex], ...user };
    }
  }
  const sorted = [...combinedBoard].sort((a, b) => (b.points || 0) - (a.points || 0));

  const userRank = sorted.findIndex(u => u.id === user?.id) + 1 || 1;
  const ecoPct = Math.min(100, Math.round(((user?.points || 0) / 500) * 100));

  const handleSave = async () => {
    if (!formName.trim()) return;
    setSaving(true);
    try {
      // Call backend PUT /api/user/profile
      const res = await api.user.updateProfile({ name: formName.trim() });
      if (res && res.user) {
        setUser(res.user);
      } else {
        setUser(prev => ({ ...prev, name: formName.trim() }));
      }
      setEditing(false);
      addToast('check', 'Profile Updated', 'Your changes have been saved to the server.');
    } catch (err) {
      console.warn('Backend update failed:', err);
      // Optimistic update
      setUser(prev => ({ ...prev, name: formName.trim() }));
      setEditing(false);
      addToast('check', 'Profile Updated (Local)', 'Saved locally.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <main id="main-content">
      <div className="page-banner">
        <div className="container">
          <h1><Icon name="user" /> My Profile</h1>
          <p>Track your eco-impact and community standing.</p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          <div style={{
            background: 'var(--bg-card)',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--border-card)',
            padding: '2rem',
            marginBottom: '2rem',
            display: 'flex',
            alignItems: 'center',
            gap: '2rem',
            flexWrap: 'wrap',
            boxShadow: 'var(--shadow-md)',
          }}>
            <div style={{
              width: '90px', height: '90px', borderRadius: '50%',
              background: 'linear-gradient(135deg,var(--primary),var(--accent))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2.5rem', boxShadow: 'var(--shadow-green)', flexShrink: 0,
            }} aria-hidden="true"><Icon name="leaf" /></div>

            <div style={{ flex: 1 }}>
              {editing ? (
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <input
                    id="profile-name-input"
                    className="form-input"
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    placeholder="Your name"
                    style={{ maxWidth: '240px' }}
                  />

                  <button
                    id="profile-save-btn"
                    className="btn btn-primary btn-sm"
                    onClick={handleSave}
                    disabled={saving}
                  >
                    {saving ? 'Saving…' : 'Save'}
                  </button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditing(false)} disabled={saving}>Cancel</button>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <h2 style={{ marginBottom: '0.3rem' }}>{user.name || 'Your Name'}</h2>
                  <button
                    className="btn btn-ghost btn-sm"
                    onClick={() => { setFormName(user.name || ''); setEditing(true); }}
                    style={{ padding: '0.2rem 0.6rem', fontSize: '0.8rem' }}
                  >
                    <Icon name="edit-2" size={14} /> Edit
                  </button>
                </div>
              )}
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>{user.hostel || 'Campus Block A'}</p>
            </div>

            <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, background: 'linear-gradient(135deg,var(--primary),var(--accent))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  {user.points || 0}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Eco Points</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--primary)' }}>
                  #{userRank}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Campus Rank</div>
              </div>
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'center' }}>
            <div className="tabs" role="tablist" aria-label="Profile sections">
              {[
                { id: 'stats',       label: <><Icon name="globe" />  Eco Stats</>    },
                { id: 'leaderboard', label: <><Icon name="trophy" />  Leaderboard</>  },
              ].map(t => (
                <button
                  key={t.id}
                  role="tab"
                  id={`profile-tab-${t.id}`}
                  className={`tab-btn${activeTab === t.id ? ' active' : ''}`}
                  onClick={() => setActiveTab(t.id)}
                  aria-selected={activeTab === t.id}
                  aria-controls={`profile-panel-${t.id}`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {activeTab === 'stats' && (
            <div id="profile-panel-stats" role="tabpanel" aria-labelledby="profile-tab-stats">
              <div className="grid-2" style={{ gap: '2rem', alignItems: 'start' }}>
                <div className="card" style={{ padding: '2rem' }}>
                  <h3 style={{ marginBottom: '1.5rem' }}><Icon name="globe" /> Eco Progress</h3>

                  <div style={{ marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontWeight: 600 }}>
                      <span>Eco Points</span>
                      <span>{user.points || 0} / 500</span>
                    </div>
                    <div style={{ height: '10px', background: 'var(--border)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', width: `${ecoPct}%`,
                        background: 'linear-gradient(90deg, var(--primary), var(--accent))',
                        borderRadius: 'var(--radius-full)',
                        transition: 'width 1s ease',
                      }} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-card)' }}>
                    {[
                      { icon: 'recycle', value: user.recycled || 0, label: 'Items Recycled' },
                      { icon: 'utensils', value: user.donated || 0, label: 'Meals Shared' },
                      { icon: 'brain', value: `${user.quizScore || 0}%`, label: 'Best Quiz Score' },
                      { icon: 'flame', value: user.streak || 0, label: 'Day Streak' },
                    ].map(s => (
                      <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ color: 'var(--primary)', fontSize: '1.2rem' }} aria-hidden="true"><Icon name={s.icon} /></div>
                        <div>
                          <div style={{ fontWeight: 700, lineHeight: 1.1 }}>{s.value}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{s.label}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'leaderboard' && (
            <div id="profile-panel-leaderboard" role="tabpanel" aria-labelledby="profile-tab-leaderboard">
              <div className="section-header" style={{ marginBottom: '2rem' }}>
                <h2><Icon name="trophy" /> Community <span className="text-gradient">Leaderboard</span></h2>
                <p>Rankings updated in real-time from the backend based on eco-points earned.</p>
              </div>

              <div className="leaderboard" style={{ maxWidth: '700px', margin: '0 auto' }}>
                <div className="leaderboard-header">
                  <h3><Icon name="leaf" /> Eco Champions</h3>
                  <span style={{ fontSize: '0.8rem', opacity: 0.85 }}>{sorted.length} members</span>
                </div>

                {sorted.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>
                    Loading leaderboard from backend…
                  </div>
                ) : (
                  sorted.map((u, i) => {
                    const isCurrentUser = u.id === user?.id;
                    return (
                      <div
                        key={u.id || i}
                        className={`leaderboard-row${i < 3 ? ` top-${i+1}` : ''}`}
                        style={isCurrentUser ? { background: 'rgba(46,125,50,0.08)', borderLeft: '3px solid var(--primary)' } : {}}
                        aria-label={`Rank ${i+1}: ${u.name}, ${u.points} points`}
                      >
                        <div className={`rank-badge ${i < 3 ? `rank-${i+1}` : 'rank-other'}`}>
                          {i < 3 ? MEDAL[i] : i + 1}
                        </div>
                        <div className="rank-avatar" aria-hidden="true">{u.avatar ? <Icon name={u.avatar} /> : <Icon name="leaf" />}</div>
                        <div className="rank-info">
                          <div className="rank-name">
                            {u.name}
                            {isCurrentUser && <span style={{ marginLeft: '0.5rem', fontSize: '0.72rem', background: 'var(--accent)', color: '#fff', padding: '0.1rem 0.4rem', borderRadius: '4px' }}>You</span>}
                          </div>
                          <div className="rank-sub">{u.hostel || 'Hostel'} · {u.recycled || 0} recycled · {u.donated || 0} meals shared</div>
                        </div>
                        <div className="rank-points">
                          {u.points || 0}
                          <span className="pts-label">pts</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

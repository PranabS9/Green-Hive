import Icon from '../components/Icon';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import leaderboardData from '../data/leaderboard.json';
import badgesData from '../data/badges.json';

const MEDAL = [<Icon name="award" style={{ color: '#FFD700' }} />, <Icon name="award" style={{ color: '#C0C0C0' }} />, <Icon name="award" style={{ color: '#CD7F32' }} />];

const QUICK_ACTIONS = [
  { icon: 'recycle', label: 'Sort Waste', color: '#2E7D32', bg: 'rgba(46,125,50,0.1)',  page: 'recycling' },
  { icon: 'utensils', label: 'Share',      color: '#0277BD', bg: 'rgba(2,119,189,0.1)',  page: 'share'     },
  { icon: 'message-square', label: 'Messages', color: '#C2185B', bg: 'rgba(194,24,91,0.1)', page: 'messages'  },
  { icon: 'book', label: 'Learn',      color: '#6A1B9A', bg: 'rgba(106,27,154,0.1)', page: 'learn'     },
  { icon: 'map', label: 'Eco Map',    color: '#E8652A', bg: 'rgba(232,101,42,0.1)', page: 'map'       },
];

const IMPACT_STATS = [
  { icon: 'recycle', value: '2,431', label: 'Community Recycled', color: '#2E7D32' },
  { icon: 'utensils', value: '384',   label: 'Meals Shared',       color: '#0277BD' },
  { icon: 'sprout', value: '127kg', label: 'CO₂ Saved',          color: '#558B2F' },
  { icon: 'tree', value: '22',    label: 'Trees Equiv.',        color: '#33691E' },
];

export default function ProfilePage() {
  const { user, setUser, addToast, navigate, unreadTotal } = useApp();
  const [activeTab, setActiveTab] = useState('stats');
  const [editing, setEditing] = useState(false);
  const [formName, setFormName] = useState(user.name || '');
  const [formHostel, setFormHostel] = useState(user.hostel || '');

  // Merged leaderboard: add user if they have points
  const combinedBoard = [...leaderboardData];
  if (user.points > 0) {
    const existing = combinedBoard.find(u => u.id === 0);
    if (!existing) {
      combinedBoard.push({ ...user, id: 0, avatar: 'ME' });
    } else {
      existing.points = user.points;
    }
  }
  const sorted = [...combinedBoard].sort((a, b) => b.points - a.points);

  const userRank = sorted.findIndex(u => u.id === 0) + 1;

  const totalPossible = 100;
  const ecoPct = Math.min(100, Math.round((user.points / 500) * 100));

  const handleSave = () => {
    setUser(prev => ({ ...prev, name: formName, hostel: formHostel }));
    setEditing(false);
    addToast('success', 'Profile Updated', 'Your changes have been saved.');
  };

  return (
    <main id="main-content">
      {/* Banner */}
      <div className="page-banner">
        <div className="container">
          <h1><Icon name="user" /> My Profile</h1>
          <p>Track your eco-impact, badges, and community standing.</p>
        </div>
      </div>

      <div className="section">
        <div className="container">
          {/* Profile header card */}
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
            {/* Avatar */}
            <div style={{
              width: '90px', height: '90px', borderRadius: '50%',
              background: 'linear-gradient(135deg,var(--primary),var(--accent))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '2.5rem', boxShadow: 'var(--shadow-green)', flexShrink: 0,
            }} aria-hidden="true"><Icon name="leaf" /></div>

            {/* Info */}
            <div style={{ flex: 1 }}>
              {editing ? (
                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                  <input
                    id="profile-name-input"
                    className="form-input"
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    placeholder="Your name"
                    style={{ maxWidth: '200px' }}
                  />
                  <select
                    id="profile-hostel-select"
                    className="form-select"
                    value={formHostel}
                    onChange={e => setFormHostel(e.target.value)}
                    style={{ maxWidth: '160px' }}
                  >
                    {['Block A','Block B','Block C','Block D','Off-Campus'].map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                  <button id="profile-save-btn" className="btn btn-primary btn-sm" onClick={handleSave}>Save</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>Cancel</button>
                </div>
              ) : (
                <>
                  <h2 style={{ marginBottom: '0.3rem' }}>{user.name || 'Your Name'}</h2>
                  <p style={{ fontSize: '0.9rem' }}><Icon name="map-pin" /> {user.hostel || 'Block A'}</p>
                </>
              )}
            </div>

            {/* Points & rank */}
            <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, background: 'linear-gradient(135deg,var(--primary),var(--accent))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                  {user.points}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Eco Points</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--yellow)' }}>
                  {userRank > 0 && user.points > 0 ? `#${userRank}` : '-'}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Rank</div>
              </div>
            </div>

            {!editing && (
              <button
                id="edit-profile-btn"
                className="btn btn-outline btn-sm"
                onClick={() => setEditing(true)}
              >
                <Icon name="edit" /> Edit
              </button>
            )}
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '2rem' }}>
            <div className="tabs" role="tablist" aria-label="Profile sections">
              {[
                { id: 'dashboard',   label: <><Icon name="bar-chart" /> My Dashboard</> },
                { id: 'stats',       label: <><Icon name="globe" />  Eco Stats</>    },
                { id: 'badges',      label: <><Icon name="award" /> Badges</>       },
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

          {/* Dashboard tab */}
          {activeTab === 'dashboard' && (
            <div id="profile-panel-dashboard" role="tabpanel" aria-labelledby="profile-tab-dashboard">
              {/* Community Stats Strip */}
              <div className="profile-impact-strip">
                {IMPACT_STATS.map(s => (
                  <div key={s.label} className="impact-stat">
                    <span className="impact-stat-icon" aria-hidden="true"><Icon name={s.icon} /></span>
                    <span className="impact-stat-value" style={{ color: s.color }}>{s.value}</span>
                    <span className="impact-stat-label">{s.label}</span>
                  </div>
                ))}
              </div>

              {/* Personal stat row */}
              <div className="profile-personal-stats">
                <div className="profile-stat-card">
                  <span className="profile-stat-icon"><Icon name="star" /></span>
                  <span className="profile-stat-num" id="stat-points">{user.points}</span>
                  <span className="profile-stat-label">Eco Points</span>
                </div>
                <div className="profile-stat-card">
                  <span className="profile-stat-icon"><Icon name="recycle" /></span>
                  <span className="profile-stat-num" id="stat-recycled">{user.recycled}</span>
                  <span className="profile-stat-label">Recycled</span>
                </div>
                <div className="profile-stat-card">
                  <span className="profile-stat-icon"><Icon name="flame" /></span>
                  <span className="profile-stat-num">{user.streak}</span>
                  <span className="profile-stat-label">Day Streak</span>
                </div>
              </div>

              {/* Quick actions */}
              <h3 className="profile-section-title">Quick Actions</h3>
              <div className="quick-actions-grid glass-panel" role="group" aria-label="Quick actions" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(90px, 1fr))', gap: '1rem', padding: '1.5rem', borderRadius: 'var(--radius-xl)' }}>
                {QUICK_ACTIONS.map(a => (
                  <button
                    key={a.page}
                    id={`quick-action-${a.page}`}
                    className="quick-action-card hover-lift"
                    style={{ '--qa-color': a.color, '--qa-bg': a.bg, position: 'relative' }}
                    onClick={() => navigate(a.page)}
                    aria-label={a.label}
                  >
                    <span className="qa-icon" aria-hidden="true"><Icon name={a.icon} /></span>
                    <span className="qa-label">{a.label}</span>
                    {a.page === 'messages' && unreadTotal > 0 && (
                      <span className="unread-badge" style={{ position: 'absolute', top: '-5px', right: '-5px', background: 'var(--error)', color: 'white', fontSize: '0.7rem', fontWeight: 'bold', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', boxShadow: '0 2px 5px rgba(0,0,0,0.2)' }}>
                        {unreadTotal > 9 ? '9+' : unreadTotal}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Leaderboard preview */}
              <h3 className="profile-section-title" style={{ marginTop: '2rem' }}><Icon name="trophy" /> Top Eco Champions</h3>
              <div className="lb-cards">
                {leaderboardData.slice(0, 3).map((u, i) => (
                  <div key={u.id} className={`lb-card lb-rank-${i + 1}`}>
                    <div className="lb-rank-medal">{i === 0 ? <Icon name="award" style={{ color: '#FFD700' }} /> : i === 1 ? <Icon name="award" style={{ color: '#C0C0C0' }} /> : <Icon name="award" style={{ color: '#CD7F32' }} />}</div>
                    <div className="lb-avatar">{u.avatar}</div>
                    <div className="lb-info">
                      <span className="lb-name">{u.name}</span>
                      <span className="lb-meta">{u.hostel} · {u.recycled} items</span>
                    </div>
                    <div className="lb-pts">
                      <span className="lb-pts-num">{u.points}</span>
                      <span className="lb-pts-unit">pts</span>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ textAlign: 'center', marginTop: '1rem' }}>
                <button className="btn btn-outline btn-sm" onClick={() => setActiveTab('leaderboard')}>See full leaderboard →</button>
              </div>
            </div>
          )}

          {/* Stats tab */}
          {activeTab === 'stats' && (
            <div id="profile-panel-stats" role="tabpanel" aria-labelledby="profile-tab-stats">
              <div className="grid-2" style={{ gap: '2rem', alignItems: 'start' }}>
                {/* Eco progress */}
                <div className="card" style={{ padding: '2rem' }}>
                  <h3 style={{ marginBottom: '1.5rem' }}><Icon name="globe" /> Eco Progress</h3>

                  {/* Circular gauge (CSS) */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' }}>
                    <div style={{ position: 'relative', width: '120px', height: '120px', flexShrink: 0 }}>
                      <svg viewBox="0 0 120 120" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }}>
                        <circle cx="60" cy="60" r="50" fill="none" stroke="var(--border)" strokeWidth="10" />
                        <circle
                          cx="60" cy="60" r="50" fill="none"
                          stroke="url(#pgGrad)" strokeWidth="10"
                          strokeDasharray={`${2 * Math.PI * 50 * ecoPct / 100} ${2 * Math.PI * 50}`}
                          strokeLinecap="round"
                          style={{ transition: 'stroke-dasharray 1s ease' }}
                        />
                        <defs>
                          <linearGradient id="pgGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="var(--primary)" />
                            <stop offset="100%" stopColor="var(--accent)" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
                        <span style={{ fontWeight: 800, fontSize: '1.4rem', color: 'var(--primary)' }}>{ecoPct}%</span>
                        <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>of goal</span>
                      </div>
                    </div>
                    <div>
                      <p style={{ marginBottom: '0.5rem', fontWeight: 600 }}>Goal: 500 eco-points</p>
                      <p style={{ fontSize: '0.9rem' }}>{user.points} / 500 points earned</p>
                      <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.3rem' }}>
                        {Math.max(0, 500 - user.points)} more to unlock Tree Planter badge <Icon name="tree" />
                      </p>
                    </div>
                  </div>

                  {/* Stat grid */}
                  <div className="eco-stats-grid" style={{ marginTop: '1.5rem' }}>
                    {[
                      { icon: 'recycle', value: user.recycled, label: 'Items Recycled'    },
                      { icon: 'utensils', value: user.donated,  label: 'Meals Shared'      },
                      { icon: 'brain', value: `${user.quizScore}%`, label: 'Best Quiz Score' },
                      { icon: 'flame', value: user.streak,    label: 'Day Streak'        },
                    ].map(s => (
                      <div key={s.label} className="eco-stat">
                        <div className="eco-icon" aria-hidden="true"><Icon name={s.icon} /></div>
                        <div className="eco-value">{s.value}</div>
                        <div className="eco-label">{s.label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Impact breakdown */}
                <div className="card" style={{ padding: '2rem' }}>
                  <h3 style={{ marginBottom: '1.5rem' }}><Icon name="sprout" /> Environmental Impact</h3>
                  {[
                    { label: 'CO₂ Saved',     value: `${(user.recycled * 0.8 + user.donated * 0.5).toFixed(1)} kg`, bar: Math.min(100, user.recycled * 2),    color: 'var(--primary)' },
                    { label: 'Water Conserved',value: `${(user.recycled * 45).toFixed(0)} L`,                       bar: Math.min(100, user.recycled * 2.5),  color: 'var(--sky)' },
                    { label: 'Items Donated',    value: `${user.donated} items`,                        bar: Math.min(100, user.donated * 5),     color: 'var(--earth)' },
                    { label: 'Landfill Reduced',value: `${(user.recycled * 0.1).toFixed(2)} m³`,                    bar: Math.min(100, user.recycled * 3),    color: 'var(--yellow)' },
                  ].map(item => (
                    <div key={item.label} style={{ marginBottom: '1.25rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.35rem', fontSize: '0.88rem', fontWeight: 600 }}>
                        <span>{item.label}</span>
                        <span style={{ color: item.color }}>{item.value}</span>
                      </div>
                      <div style={{ height: '8px', background: 'var(--border)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                        <div style={{
                          height: '100%', width: `${item.bar}%`,
                          background: item.color,
                          borderRadius: 'var(--radius-full)',
                          transition: 'width 1s ease',
                        }} />
                      </div>
                    </div>
                  ))}

                  <div className="alert alert-info" style={{ marginTop: '1rem' }}>
                    <span><Icon name="info" /></span>
                    <span style={{ fontSize: '0.82rem' }}>Estimates based on average recycling and item-sharing impact data.</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Badges tab */}
          {activeTab === 'badges' && (
            <div id="profile-panel-badges" role="tabpanel" aria-labelledby="profile-tab-badges">
              <div className="section-header" style={{ marginBottom: '2rem' }}>
                <h2><Icon name="award" /> Achievement <span className="text-gradient">Badges</span></h2>
                <p>Complete actions to unlock badges and show off your eco-commitment.</p>
              </div>
              <div className="badge-grid">
                {badgesData.map(badge => {
                  const unlocked = user.badges.includes(badge.id);
                  return (
                    <div
                      key={badge.id}
                      className={`achievement-badge${unlocked ? '' : ' locked'}`}
                      title={unlocked ? badge.name : `Locked: ${badge.desc}`}
                      role="listitem"
                      aria-label={`${badge.name} badge: ${unlocked ? 'Unlocked' : 'Locked - ' + badge.desc}`}
                    >
                      <div className="badge-icon" aria-hidden="true"><Icon name={badge.icon} /></div>
                      <div className="badge-name">{badge.name}</div>
                      <div className="badge-desc">{unlocked ? <><Icon name="check" size="0.9em" /> Unlocked</> : badge.desc}</div>
                    </div>
                  );
                })}
              </div>

              <div style={{ textAlign: 'center', marginTop: '2rem', padding: '1.5rem', background: 'var(--bg-card)', borderRadius: 'var(--radius-xl)', border: '1px solid var(--border-card)' }}>
                <p>
                  <strong>{user.badges.length}</strong> of <strong>{badgesData.length}</strong> badges unlocked
                  {user.badges.length === 0 && ' — start recycling, sharing items, and taking quizzes to earn your first!'}
                </p>
              </div>
            </div>
          )}

          {/* Leaderboard tab */}
          {activeTab === 'leaderboard' && (
            <div id="profile-panel-leaderboard" role="tabpanel" aria-labelledby="profile-tab-leaderboard">
              <div className="section-header" style={{ marginBottom: '2rem' }}>
                <h2><Icon name="trophy" /> Community <span className="text-gradient">Leaderboard</span></h2>
                <p>Rankings updated in real-time based on eco-points earned.</p>
              </div>

              <div className="leaderboard" style={{ maxWidth: '700px', margin: '0 auto' }}>
                <div className="leaderboard-header">
                  <h3><Icon name="leaf" /> Eco Champions</h3>
                  <span style={{ fontSize: '0.8rem', opacity: 0.85 }}>{sorted.length} members</span>
                </div>

                {sorted.map((u, i) => {
                  const isCurrentUser = u.id === 0;
                  return (
                    <div
                      key={u.id}
                      className={`leaderboard-row${i < 3 ? ` top-${i+1}` : ''}${isCurrentUser ? '' : ''}`}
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
                        <div className="rank-sub">{u.hostel} · {u.recycled} recycled · {u.donated} meals shared</div>
                      </div>
                      <div className="rank-points">
                        {u.points}
                        <span className="pts-label">pts</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

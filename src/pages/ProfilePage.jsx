import Icon from '../components/Icon';
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import leaderboardData from '../data/leaderboard.json';

const MEDAL = [<Icon name="award" style={{ color: '#FFD700' }} />, <Icon name="award" style={{ color: '#C0C0C0' }} />, <Icon name="award" style={{ color: '#CD7F32' }} />];





export default function ProfilePage() {
  const { user, setUser, addToast } = useApp();
  const [activeTab, setActiveTab] = useState('stats');
  const [editing, setEditing] = useState(false);
  const [formName, setFormName] = useState(user.name || '');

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


  const ecoPct = Math.min(100, Math.round((user.points / 500) * 100));


  const handleSave = () => {
    setUser(prev => ({ ...prev, name: formName }));
    setEditing(false);
    addToast('success', 'Profile Updated', 'Your changes have been saved.');
  };

  return (
    <main id="main-content">
      {/* Banner */}
      <div className="page-banner">
        <div className="container">
          <h1><Icon name="user" /> My Profile</h1>
          <p>Track your eco-impact and community standing.</p>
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

                  <button id="profile-save-btn" className="btn btn-primary btn-sm" onClick={handleSave}>Save</button>
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>Cancel</button>
                </div>
              ) : (
                <>
                  <h2 style={{ marginBottom: '0.3rem' }}>{user.name || 'Your Name'}</h2>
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


          {/* Stats tab */}
          {activeTab === 'stats' && (
            <div id="profile-panel-stats" role="tabpanel" aria-labelledby="profile-tab-stats">
              <div className="grid-2" style={{ gap: '2rem', alignItems: 'start' }}>
                {/* Eco progress */}
                <div className="card" style={{ padding: '2rem' }}>
                  <h3 style={{ marginBottom: '1.5rem' }}><Icon name="globe" /> Eco Progress</h3>

                  {/* Horizontal progress bar */}
                  <div style={{ marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontWeight: 600 }}>
                      <span>Eco Points</span>
                      <span>{user.points} / 500</span>
                    </div>
                    <div style={{ height: '10px', background: 'var(--border)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', width: `${ecoPct}%`,
                        background: 'linear-gradient(90deg, var(--primary), var(--accent))',
                        borderRadius: 'var(--radius-full)',
                        transition: 'width 1s ease',
                      }} />
                    </div>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                      {Math.max(0, 500 - user.points)} more to unlock Tree Planter badge <Icon name="tree" />
                    </p>
                  </div>

                  {/* Compact stat row */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginTop: '1.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-card)' }}>
                    {[
                      { icon: 'recycle', value: user.recycled, label: 'Items Recycled'    },
                      { icon: 'utensils', value: user.donated,  label: 'Meals Shared'      },
                      { icon: 'brain', value: `${user.quizScore}%`, label: 'Best Quiz Score' },
                      { icon: 'flame', value: user.streak,    label: 'Day Streak'        },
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

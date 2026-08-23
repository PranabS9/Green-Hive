import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import leaderboardData from '../data/leaderboard.json';
import badgesData from '../data/badges.json';

const AppContext = createContext(null);

/** Returns today's date as a YYYY-MM-DD string for streak comparison */
const today = () => new Date().toISOString().slice(0, 10);

// ── Seed messages (one existing thread so inbox isn't empty on first load) ──
const SEED_THREADS = [
  {
    id: 'thread_seed_1',
    itemId: 'mock_share_1',
    itemTitle: 'Engineering Physics Textbook',
    participantName: 'Arjun K.',
    participantAvatar: 'AK',
    unreadCount: 1,
    messages: [
      {
        id: 'm1',
        from: 'other',
        text: 'Hey! Is the textbook still available? I can meet you near the cafeteria at 5.',
        timestamp: new Date(Date.now() - 12 * 60000).toISOString(),
      },
    ],
  },
];

function loadThreads() {
  try {
    const saved = localStorage.getItem('gh-threads');
    if (saved) return JSON.parse(saved);
  } catch (_) {}
  return SEED_THREADS;
}

export function AppProvider({ children }) {
  // Current user (demo: user id 0)
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('gh-user');
    return saved ? JSON.parse(saved) : {
      id: 0,
      name: 'You',
      hostel: 'Block A',
      points: 0,
      recycled: 0,
      donated: 0,
      quizScore: 0,
      badges: [],
      streak: 0,
      lastActionDate: null,  // YYYY-MM-DD — used for streak calculation
    };
  });

  // Leaderboard
  const [leaderboard, setLeaderboard] = useState(leaderboardData);

  // Toasts
  const [toasts, setToasts] = useState([]);

  // Current page
  const [page, setPage] = useState(() => {
    const path = window.location.pathname.replace('/', '');
    return path || 'home';
  });

  // Meals available — live counter (home stat card)
  const [mealsAvailable, setMealsAvailable] = useState(6);

  // Which action was just logged — triggers hero animation (null | 'recycling' | 'share')
  const [lastLoggedAction, setLastLoggedAction] = useState(null);

  // ── Messages (DM threads) — persisted to localStorage ──────────────────────
  const [threads, setThreads] = useState(loadThreads);

  // Persist threads to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem('gh-threads', JSON.stringify(threads));
    } catch (_) {}
  }, [threads]);

  /** Total unread count across all threads */
  const unreadTotal = threads.reduce((sum, t) => sum + t.unreadCount, 0);

  /**
   * openThread — find or create a 1:1 thread for a given share item.
   * Returns the thread id so caller can navigate to messages.
   */
  const openThread = useCallback((item) => {
    setThreads(prev => {
      const existing = prev.find(t => t.itemId === item.id);
      if (existing) return prev;
      return [
        {
          id: `thread_${item.id}_${Date.now()}`,
          itemId: item.id,
          itemTitle: item.title,
          participantName: item.postedBy,
          participantAvatar: item.avatar,
          unreadCount: 0,
          messages: [],
        },
        ...prev,
      ];
    });
  }, []);

  const sendMessage = useCallback((threadId, text) => {
    setThreads(prev =>
      prev.map(t =>
        t.id === threadId
          ? {
              ...t,
              messages: [
                ...t.messages,
                { id: `m_${Date.now()}`, from: 'me', text, timestamp: new Date().toISOString() },
              ],
            }
          : t
      )
    );
  }, []);

  const receiveMessage = useCallback((threadId, text) => {
    setThreads(prev =>
      prev.map(t =>
        t.id === threadId
          ? {
              ...t,
              unreadCount: t.unreadCount + 1,
              messages: [
                ...t.messages,
                { id: `m_${Date.now()}`, from: 'other', text, timestamp: new Date().toISOString() },
              ],
            }
          : t
      )
    );
  }, []);

  const markRead = useCallback((threadId) => {
    setThreads(prev =>
      prev.map(t => (t.id === threadId ? { ...t, unreadCount: 0 } : t))
    );
  }, []);

  // Always keep light theme on the document
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
  }, []);

  // Persist user
  useEffect(() => {
    localStorage.setItem('gh-user', JSON.stringify(user));
  }, [user]);

  // Add toast
  const addToast = useCallback((icon, title, message) => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, icon, title, message }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Award points
  const awardPoints = useCallback((amount, reason) => {
    setUser(prev => ({ ...prev, points: prev.points + amount }));
    addToast('leaf', `+${amount} pts`, reason);
  }, [addToast]);

  /**
   * updateStreak — called whenever the user completes an eco action.
   */
  const updateStreak = useCallback((prev) => {
    const lastDate = prev.lastActionDate;
    const todayStr = today();
    if (lastDate === todayStr) return prev;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().slice(0, 10);

    const newStreak = lastDate === yesterdayStr ? prev.streak + 1 : 1;
    const isNewRecord = newStreak > 1 && newStreak % 3 === 0;
    return { ...prev, streak: newStreak, lastActionDate: todayStr, _streakNewRecord: isNewRecord };
  }, []);

  // Increment recycled count + update streak
  const incrementRecycled = useCallback((category = 'Items') => {
    setUser(prev => {
      const updated = updateStreak(prev);
      if (updated._streakNewRecord) {
        setTimeout(() => addToast('flame', `${updated.streak}-day streak!`, 'Keep the momentum going!'), 800);
      }
      const { _streakNewRecord, ...clean } = updated;
      return { ...clean, recycled: clean.recycled + 1 };
    });
    setLastLoggedAction('recycling');
    setTimeout(() => setLastLoggedAction(null), 1600);
  }, [updateStreak, addToast]);

  // Increment donated + update streak + decrement meals available
  const incrementDonated = useCallback(() => {
    setUser(prev => {
      const updated = updateStreak(prev);
      const { _streakNewRecord, ...clean } = updated;
      return { ...clean, donated: clean.donated + 1 };
    });
    setMealsAvailable(m => Math.max(0, m + 1));
    setLastLoggedAction('share');
    setTimeout(() => setLastLoggedAction(null), 1600);
  }, [updateStreak]);

  // Claim a meal — decrements mealsAvailable
  const claimMeal = useCallback(() => {
    setMealsAvailable(m => Math.max(0, m - 1));
  }, []);

  // Unlock badge
  const unlockBadge = useCallback((badgeId) => {
    setUser(prev => {
      if (prev.badges.includes(badgeId)) return prev;
      addToast('award', 'Badge Unlocked!', badgesData.find(b => b.id === badgeId)?.name || badgeId);
      return { ...prev, badges: [...prev.badges, badgeId] };
    });
  }, [addToast]);

  // Handle popstate for back/forward browser navigation
  useEffect(() => {
    const handlePopState = (e) => {
      if (e.state && e.state.page) {
        setPage(e.state.page);
      } else {
        const path = window.location.pathname.replace('/', '');
        setPage(path || 'home');
      }
    };
    window.addEventListener('popstate', handlePopState);
    window.history.replaceState({ page }, '', window.location.pathname);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Navigate
  const navigate = useCallback((p, replace = false) => {
    setPage(p);
    const url = p === 'home' ? '/' : `/${p}`;
    if (replace) {
      window.history.replaceState({ page: p }, '', url);
    } else {
      window.history.pushState({ page: p }, '', url);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Logout — clear auth flag and reload to show login screen
  const logout = useCallback(() => {
    localStorage.removeItem('gh-auth');
    window.location.reload();
  }, []);

  return (
    <AppContext.Provider value={{
      user, setUser,
      leaderboard,
      toasts, addToast, removeToast,
      page, navigate,
      awardPoints,
      incrementRecycled,
      incrementDonated,
      claimMeal,
      unlockBadge,
      mealsAvailable,
      lastLoggedAction,
      logout,
      // Messages
      threads,
      unreadTotal,
      openThread,
      sendMessage,
      receiveMessage,
      markRead,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

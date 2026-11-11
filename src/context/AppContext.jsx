import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AppContext = createContext(null);

const today = () => new Date().toISOString().slice(0, 10);

export function AppProvider({ children }) {
  // Initialize user from cached session, or empty defaults
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('gh-user');
      return saved ? JSON.parse(saved) : {
        id: null,
        name: 'Eco Member',
        hostel: 'Campus',
        points: 0,
        recycled: 0,
        donated: 0,
        quizScore: 0,
        streak: 0,
        lastActionDate: null,
        badges: [],
      };
    } catch (_) {
      return { id: null, name: 'Eco Member', hostel: 'Campus', points: 0, recycled: 0, donated: 0, quizScore: 0, streak: 0, lastActionDate: null, badges: [] };
    }
  });

  const [leaderboard, setLeaderboard] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [page, setPage] = useState(() => {
    const path = window.location.pathname.replace('/', '');
    return path || 'home';
  });

  const [mealsAvailable, setMealsAvailable] = useState(0);
  const [lastLoggedAction, setLastLoggedAction] = useState(null);
  const [threads, setThreads] = useState([]);
  const [activeThreadId, setActiveThreadId] = useState(null);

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

  // ── Fetch Real Data from Backend on Load ────────────────────────────────────
  const refreshUserData = useCallback(async () => {
    const token = localStorage.getItem('gh-token');
    if (!token) return;

    try {
      // 1. Fetch live user profile
      const userRes = await api.user.getProfile();
      if (userRes && userRes.user) {
        setUser(userRes.user);
        localStorage.setItem('gh-user', JSON.stringify(userRes.user));
      }
    } catch (err) {
      console.warn('Backend user profile fetch failed (offline or server starting):', err.message);
    }

    try {
      // 2. Fetch live chat threads
      const threadsRes = await api.messages.getThreads();
      if (Array.isArray(threadsRes)) {
        setThreads(threadsRes);
      } else if (threadsRes && Array.isArray(threadsRes.threads)) {
        setThreads(threadsRes.threads);
      }
    } catch (err) {
      console.warn('Backend threads fetch failed:', err.message);
    }

    try {
      // 3. Fetch live leaderboard
      const lbRes = await api.leaderboard.getLeaderboard();
      if (Array.isArray(lbRes)) {
        setLeaderboard(lbRes);
      } else if (lbRes && Array.isArray(lbRes.leaderboard)) {
        setLeaderboard(lbRes.leaderboard);
      }
    } catch (err) {
      console.warn('Backend leaderboard fetch failed:', err.message);
    }

    try {
      // 4. Fetch community recycling stats
      const statsRes = await api.recycling.getStats();
      if (statsRes && typeof statsRes.mealsAvailable === 'number') {
        setMealsAvailable(statsRes.mealsAvailable);
      }
    } catch (err) {
      console.warn('Backend stats fetch failed:', err.message);
    }
  }, []);

  useEffect(() => {
    refreshUserData();
  }, [refreshUserData]);

  // Keep localStorage gh-user synced
  useEffect(() => {
    if (user && user.id) {
      localStorage.setItem('gh-user', JSON.stringify(user));
    }
  }, [user]);

  const unreadTotal = threads.reduce((sum, t) => sum + (t.unreadCount || 0), 0);

  // ── Open or Create a Conversation Thread ────────────────────────────────────
  const openThread = useCallback(async (item) => {
    try {
      // Call backend POST /api/messages/threads
      const res = await api.messages.createThread({
        itemId: item.id || null,
        itemTitle: item.title || 'Community Item',
        recipientName: item.postedBy || 'Community Member',
        recipientAvatar: item.avatar || (item.postedBy ? item.postedBy.slice(0, 2).toUpperCase() : 'CM'),
        initialMessage: `Hi ${item.postedBy ? item.postedBy.split(' ')[0] : 'there'}! I saw your post for "${item.title || 'this item'}". Is it still available?`,
      });

      const thread = res?.thread || res;
      if (thread && thread.id) {
        setThreads(prev => {
          const exists = prev.some(t => t.id === thread.id);
          return exists ? prev.map(t => (t.id === thread.id ? thread : t)) : [thread, ...prev];
        });
        setActiveThreadId(thread.id);
        return thread.id;
      }
    } catch (err) {
      console.error('Failed to create thread on backend:', err);
    }

    // Fallback in-memory behavior if backend call fails
    let targetThreadId = null;
    setThreads(prev => {
      const existing = prev.find(t => t.itemId === item.id || (item.postedBy && t.participantName === item.postedBy));
      if (existing) {
        targetThreadId = existing.id;
        return prev;
      }
      const newThread = {
        id: `thread_${item.id || Date.now()}_${Date.now()}`,
        itemId: item.id || null,
        itemTitle: item.title || 'Community Item',
        participantName: item.postedBy || 'Community Member',
        participantAvatar: item.avatar || (item.postedBy ? item.postedBy.slice(0, 2).toUpperCase() : 'CM'),
        unreadCount: 0,
        messages: [
          {
            id: `m_${Date.now()}`,
            from: 'me',
            text: `Hi ${item.postedBy ? item.postedBy.split(' ')[0] : 'there'}! I saw your post for "${item.title || 'this item'}". Is it still available?`,
            timestamp: new Date().toISOString(),
          }
        ],
      };
      targetThreadId = newThread.id;
      return [newThread, ...prev];
    });
    if (targetThreadId) {
      setActiveThreadId(targetThreadId);
    }
    return targetThreadId;
  }, []);

  // ── Send Message ────────────────────────────────────────────────────────────
  const sendMessage = useCallback(async (threadId, text) => {
    const optimisticMsg = {
      id: `m_${Date.now()}`,
      from: 'me',
      text,
      timestamp: new Date().toISOString(),
    };

    // Optimistic UI update
    setThreads(prev =>
      prev.map(t =>
        t.id === threadId
          ? {
              ...t,
              messages: [...(t.messages || []), optimisticMsg],
            }
          : t
      )
    );

    try {
      // Call backend POST /api/messages/threads/:threadId/messages
      const res = await api.messages.sendMessage(threadId, text);
      if (res && res.thread) {
        setThreads(prev => prev.map(t => (t.id === threadId ? res.thread : t)));
      }
    } catch (err) {
      console.warn('Failed to send message to backend:', err.message);
    }
  }, []);

  // ── Receive Message ─────────────────────────────────────────────────────────
  const receiveMessage = useCallback((threadId, text) => {
    setThreads(prev =>
      prev.map(t =>
        t.id === threadId
          ? {
              ...t,
              unreadCount: (t.unreadCount || 0) + 1,
              messages: [
                ...(t.messages || []),
                { id: `m_${Date.now()}`, from: 'other', text, timestamp: new Date().toISOString() },
              ],
            }
          : t
      )
    );
  }, []);

  // ── Mark Thread as Read ─────────────────────────────────────────────────────
  const markRead = useCallback(async (threadId) => {
    setThreads(prev =>
      prev.map(t => (t.id === threadId ? { ...t, unreadCount: 0 } : t))
    );

    try {
      // Call backend PUT /api/messages/threads/:threadId/read
      await api.messages.markRead(threadId);
    } catch (err) {
      // Ignore background read error
    }
  }, []);

  // ── Award Points ────────────────────────────────────────────────────────────
  const awardPoints = useCallback(async (amount, reason) => {
    setUser(prev => ({ ...prev, points: (prev.points || 0) + amount }));
    addToast('leaf', `+${amount} pts`, reason);

    try {
      // Call backend POST /api/user/points
      const res = await api.user.awardPoints(amount, reason);
      if (res && res.user) {
        setUser(res.user);
      }
    } catch (err) {
      console.warn('Failed to sync awarded points with backend:', err.message);
    }
  }, [addToast]);

  const updateStreak = useCallback((prev) => {
    const lastDate = prev.lastActionDate;
    const todayStr = today();
    if (lastDate === todayStr) return prev;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().slice(0, 10);

    const newStreak = lastDate === yesterdayStr ? (prev.streak || 0) + 1 : 1;
    const isNewRecord = newStreak > 1 && newStreak % 3 === 0;
    return { ...prev, streak: newStreak, lastActionDate: todayStr, _streakNewRecord: isNewRecord };
  }, []);

  // ── Increment Recycled ──────────────────────────────────────────────────────
  const incrementRecycled = useCallback(async (category = 'Items') => {
    setUser(prev => {
      const updated = updateStreak(prev);
      if (updated._streakNewRecord) {
        setTimeout(() => addToast('flame', `${updated.streak}-day streak!`, 'Keep the momentum going!'), 800);
      }
      const { _streakNewRecord, ...clean } = updated;
      return { ...clean, recycled: (clean.recycled || 0) + 1 };
    });
    setLastLoggedAction('recycling');
    setTimeout(() => setLastLoggedAction(null), 1600);

    try {
      // Call backend POST /api/recycling/log
      const res = await api.recycling.logDropoff({ category, action: 'recycled' });
      if (res && res.user) {
        setUser(res.user);
      }
    } catch (err) {
      console.warn('Failed to log recycling to backend:', err.message);
    }
  }, [updateStreak, addToast]);

  // ── Increment Donated ───────────────────────────────────────────────────────
  const incrementDonated = useCallback(async () => {
    setUser(prev => {
      const updated = updateStreak(prev);
      const { _streakNewRecord, ...clean } = updated;
      return { ...clean, donated: (clean.donated || 0) + 1 };
    });
    setMealsAvailable(m => Math.max(0, m + 1));
    setLastLoggedAction('share');
    setTimeout(() => setLastLoggedAction(null), 1600);

    try {
      // Call backend POST /api/recycling/log
      const res = await api.recycling.logDropoff({ action: 'donated' });
      if (res && res.user) {
        setUser(res.user);
      }
      if (res && typeof res.mealsAvailable === 'number') {
        setMealsAvailable(res.mealsAvailable);
      }
    } catch (err) {
      console.warn('Failed to log donation to backend:', err.message);
    }
  }, [updateStreak]);

  // ── Claim Meal ──────────────────────────────────────────────────────────────
  const claimMeal = useCallback(async () => {
    setMealsAvailable(m => Math.max(0, m - 1));

    try {
      // Call backend POST /api/recycling/claim-meal
      const res = await api.recycling.claimMeal();
      if (res && typeof res.mealsAvailable === 'number') {
        setMealsAvailable(res.mealsAvailable);
      }
    } catch (err) {
      console.warn('Failed to claim meal on backend:', err.message);
    }
  }, []);

  // ── Browser Navigation ──────────────────────────────────────────────────────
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
  }, [page]);

  const navigate = useCallback((p, replace = false) => {
    const target = p;
    setPage(target);
    const url = target === 'home' ? '/' : `/${target}`;
    if (replace) {
      window.history.replaceState({ page: target }, '', url);
    } else {
      window.history.pushState({ page: target }, '', url);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // ── Logout ──────────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    try {
      await api.auth.logout();
    } catch (_) {}
    localStorage.removeItem('gh-token');
    localStorage.removeItem('gh-auth');
    localStorage.removeItem('gh-user');
    window.location.reload();
  }, []);

  // ── Unlock Badge ──────────────────────────────────────────────────────────
  const unlockBadge = useCallback((badgeId) => {
    setUser(prev => {
      const currentBadges = prev.badges || [];
      if (currentBadges.includes(badgeId)) return prev;
      return { ...prev, badges: [...currentBadges, badgeId] };
    });
    addToast('award', 'Achievement Unlocked!', `You earned the "${badgeId.replace(/-/g, ' ')}" badge!`);
  }, [addToast]);

  return (
    <AppContext.Provider value={{
      user, setUser,
      leaderboard,
      toasts, addToast, removeToast,
      page, navigate,
      awardPoints,
      unlockBadge,
      incrementRecycled,
      incrementDonated,
      claimMeal,
      mealsAvailable,
      lastLoggedAction,
      logout,
      threads,
      activeThreadId,
      setActiveThreadId,
      unreadTotal,
      openThread,
      sendMessage,
      receiveMessage,
      markRead,
      refreshUserData,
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

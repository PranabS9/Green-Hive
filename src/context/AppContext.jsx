import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import leaderboardData from "../data/leaderboard.json";

const AppContext = createContext(null);

const today = () => new Date().toISOString().slice(0, 10);

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("gh-user");
    return saved
      ? JSON.parse(saved)
      : {
          id: 0,
          name: "You",
          hostel: "Block A",
          points: 0,
          recycled: 0,
          donated: 0,
          quizScore: 0,
          streak: 0,
          lastActionDate: null,
        };
  });

  const [leaderboard] = useState(leaderboardData);
  const [toasts, setToasts] = useState([]);
  const [page, setPage] = useState(() => {
    const path = window.location.pathname.replace("/", "");
    return path || "home";
  });
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "light");
  }, []);

  useEffect(() => {
    localStorage.setItem("gh-user", JSON.stringify(user));
  }, [user]);

  const addToast = useCallback((icon, title, message) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, icon, title, message }]);
    setTimeout(
      () => setToasts((prev) => prev.filter((t) => t.id !== id)),
      4000,
    );
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const awardPoints = useCallback(
    (amount, reason) => {
      setUser((prev) => ({ ...prev, points: prev.points + amount }));
      addToast("🌿", `+${amount} pts`, reason);
    },
    [addToast],
  );

  const updateStreak = useCallback((prev) => {
    const lastDate = prev.lastActionDate;
    const todayStr = today();
    if (lastDate === todayStr) return prev;
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().slice(0, 10);
    const newStreak = lastDate === yesterdayStr ? prev.streak + 1 : 1;
    const isNewRecord = newStreak > 1 && newStreak % 3 === 0;
    return {
      ...prev,
      streak: newStreak,
      lastActionDate: todayStr,
      _streakNewRecord: isNewRecord,
    };
  }, []);

  const incrementRecycled = useCallback(() => {
    setUser((prev) => {
      const updated = updateStreak(prev);
      if (updated._streakNewRecord) {
        setTimeout(
          () =>
            addToast(
              "🔥",
              `${updated.streak}-day streak!`,
              "Keep the momentum going!",
            ),
          800,
        );
      }
      const { _streakNewRecord, ...clean } = updated;
      return { ...clean, recycled: clean.recycled + 1 };
    });
  }, [updateStreak, addToast]);

  const incrementDonated = useCallback(() => {
    setUser((prev) => {
      const updated = updateStreak(prev);
      const { _streakNewRecord, ...clean } = updated;
      return { ...clean, donated: clean.donated + 1 };
    });
  }, [updateStreak]);

  useEffect(() => {
    const handlePopState = (e) => {
      if (e.state && e.state.page) setPage(e.state.page);
      else setPage(window.location.pathname.replace("/", "") || "home");
    };
    window.addEventListener("popstate", handlePopState);
    window.history.replaceState({ page }, "", window.location.pathname);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = useCallback((p, replace = false) => {
    setPage(p);
    const url = p === "home" ? "/" : `/${p}`;
    if (replace) window.history.replaceState({ page: p }, "", url);
    else window.history.pushState({ page: p }, "", url);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("gh-auth");
    window.location.reload();
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        setUser,
        leaderboard,
        toasts,
        addToast,
        removeToast,
        page,
        navigate,
        awardPoints,
        incrementRecycled,
        incrementDonated,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

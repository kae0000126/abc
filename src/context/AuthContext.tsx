import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, UserRole, TopicScore, Topic } from '../types';

export interface AccountPreview {
  username: string;
  name: string;
  email?: string;
  role: UserRole;
  avatar: string;
  grade: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isAuthLoading: boolean;
  isTeacher: boolean;
  isStudent: boolean;
  login: (username: string, password: string, expectedRole?: UserRole) => Promise<{ success: boolean; error?: string }>;
  register: (
    name: string,
    username: string,
    email: string,
    password: string,
    role: UserRole,
    grade: string,
    avatar: string
  ) => Promise<{ success: boolean; error?: string }>;
  resetPassword: (emailOrUsername: string, newPassword: string) => Promise<{ success: boolean; error?: string; username?: string }>;
  findUserForReset: (identifier: string) => Promise<{ found: boolean; userPreview?: AccountPreview; error?: string }>;
  getStoredAccounts: (role?: UserRole) => Promise<AccountPreview[]>;
  demoLogin: (role?: UserRole) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  recordScore: (topicId: string, type: 'pre' | 'post', score: number, total: number) => Promise<void>;
  getUserScore: (topicId: string) => TopicScore | undefined;
  getOverallStats: () => {
    preTestsTaken: number;
    postTestsTaken: number;
    completedTopics: number;
    averagePreScore: number;
    averagePostScore: number;
    improvementPercent: number;
  };
  isTopicUnlocked: (topicIndex: number, allTopics: Topic[]) => boolean;
  getTopicProgressPercent: (topicId: string) => number;
  getTopicUnlockRequirement: (topicIndex: number, allTopics: Topic[]) => string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const ACTIVE_USER_KEY = 'math7_active_user_id';
const memoryStore: Record<string, string> = {};

function safeGetItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return memoryStore[key] || null;
  }
}

function safeSetItem(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    memoryStore[key] = value;
  }
}

function safeRemoveItem(key: string): void {
  try {
    localStorage.removeItem(key);
  } catch {
    delete memoryStore[key];
  }
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(true);

  // Restore session from server on mount
  useEffect(() => {
    let mounted = true;
    async function restoreSession() {
      const activeId = safeGetItem(ACTIVE_USER_KEY);
      if (!activeId) {
        if (mounted) setIsAuthLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/users/${encodeURIComponent(activeId)}`);
        if (res.ok) {
          const data = await res.json();
          if (mounted && data.success && data.user) {
            setUser(data.user);
          } else {
            safeRemoveItem(ACTIVE_USER_KEY);
          }
        } else {
          safeRemoveItem(ACTIVE_USER_KEY);
        }
      } catch (err) {
        console.error('Failed to restore user session:', err);
      } finally {
        if (mounted) setIsAuthLoading(false);
      }
    }

    restoreSession();
    return () => {
      mounted = false;
    };
  }, []);

  const login = async (username: string, password: string, expectedRole?: UserRole) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password, expectedRole }),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.user) {
        return { success: false, error: data.error || 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง โปรดลองอีกครั้ง' };
      }

      setUser(data.user);
      safeSetItem(ACTIVE_USER_KEY, data.user.id);
      return { success: true };
    } catch {
      return { success: false, error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่อเข้าสู่ระบบได้' };
    }
  };

  const register = async (
    name: string,
    username: string,
    email: string,
    password: string,
    role: UserRole,
    grade: string,
    avatar: string
  ) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, username, email, password, role, grade, avatar }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'เกิดข้อผิดพลาดในการสร้างบัญชี' };
      }
      return { success: true };
    } catch {
      return { success: false, error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์เพื่อสร้างบัญชีได้' };
    }
  };

  const getStoredAccounts = useCallback(async (role?: UserRole): Promise<AccountPreview[]> => {
    try {
      const url = role ? `/api/auth/accounts?role=${encodeURIComponent(role)}` : '/api/auth/accounts';
      const res = await fetch(url);
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data.accounts) ? data.accounts : [];
    } catch {
      return [];
    }
  }, []);

  const findUserForReset = async (identifier: string) => {
    try {
      const res = await fetch('/api/auth/find-for-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier }),
      });
      const data = await res.json();
      if (!res.ok || !data.found) {
        return { found: false, error: data.error || 'ไม่พบบัญชีผู้ใช้ที่ตรงกับข้อมูลนี้ในระบบ' };
      }
      return { found: true, userPreview: data.userPreview };
    } catch {
      return { found: false, error: 'เกิดข้อผิดพลาดในการค้นหาบัญชี' };
    }
  };

  const resetPassword = async (emailOrUsername: string, newPassword: string) => {
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ emailOrUsername, newPassword }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        return { success: false, error: data.error || 'ไม่สามารถรีเซ็ตรหัสผ่านได้' };
      }
      return { success: true, username: data.username };
    } catch {
      return { success: false, error: 'เกิดข้อผิดพลาดในการรีเซ็ตรหัสผ่าน' };
    }
  };

  const demoLogin = async (role: UserRole = 'student') => {
    try {
      const res = await fetch('/api/auth/demo-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.user) {
        return { success: false, error: data.error || 'เข้าใช้งานบัญชีตัวอย่างไม่สำเร็จ' };
      }
      setUser(data.user);
      safeSetItem(ACTIVE_USER_KEY, data.user.id);
      return { success: true };
    } catch {
      return { success: false, error: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้' };
    }
  };

  const logout = () => {
    safeRemoveItem(ACTIVE_USER_KEY);
    setUser(null);
  };

  const recordScore = async (topicId: string, type: 'pre' | 'post', score: number, total: number) => {
    if (!user) return;

    // Optimistic update locally first
    const currentScores = user.testScores || {};
    const existingTopic = currentScores[topicId] || {};
    const passedNow = total > 0 && score / total >= 0.6;

    const optimisticTopicScore: TopicScore = {
      ...existingTopic,
      ...(type === 'pre'
        ? {
            preTestScore: score,
            preTestTotal: total,
            preTestDate: new Date().toISOString(),
          }
        : {
            postTestScore: score,
            postTestTotal: total,
            postTestDate: new Date().toISOString(),
            completed: Boolean(existingTopic.completed) || passedNow,
          }),
    };

    setUser((prev) =>
      prev
        ? {
            ...prev,
            testScores: {
              ...prev.testScores,
              [topicId]: optimisticTopicScore,
            },
          }
        : prev
    );

    // Persist to server
    try {
      const res = await fetch(`/api/users/${encodeURIComponent(user.id)}/scores`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topicId, type, score, total }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.user) {
          setUser(data.user);
        }
      }
    } catch (err) {
      console.error('Failed to persist score to server:', err);
    }
  };

  const getUserScore = useCallback(
    (topicId: string) => {
      return user?.testScores?.[topicId];
    },
    [user]
  );

  const getOverallStats = useCallback(() => {
    if (!user || !user.testScores) {
      return {
        preTestsTaken: 0,
        postTestsTaken: 0,
        completedTopics: 0,
        averagePreScore: 0,
        averagePostScore: 0,
        improvementPercent: 0,
      };
    }

    const scores: TopicScore[] = Object.values(user.testScores) as TopicScore[];
    const preTests = scores.filter((s) => s.preTestScore !== undefined);
    const postTests = scores.filter((s) => s.postTestScore !== undefined);
    const completed = scores.filter((s) => s.completed).length;

    let sumPreRatio = 0;
    preTests.forEach((s) => {
      if (s.preTestScore !== undefined && s.preTestTotal) {
        sumPreRatio += (s.preTestScore / s.preTestTotal) * 100;
      }
    });

    let sumPostRatio = 0;
    postTests.forEach((s) => {
      if (s.postTestScore !== undefined && s.postTestTotal) {
        sumPostRatio += (s.postTestScore / s.postTestTotal) * 100;
      }
    });

    const avgPre = preTests.length > 0 ? Math.round(sumPreRatio / preTests.length) : 0;
    const avgPost = postTests.length > 0 ? Math.round(sumPostRatio / postTests.length) : 0;
    const diff = postTests.length > 0 && preTests.length > 0 ? avgPost - avgPre : 0;

    return {
      preTestsTaken: preTests.length,
      postTestsTaken: postTests.length,
      completedTopics: completed,
      averagePreScore: avgPre,
      averagePostScore: avgPost,
      improvementPercent: diff,
    };
  }, [user]);

  const isTopicUnlocked = useCallback(
    (topicIndex: number, allTopics: Topic[]): boolean => {
      if (!user) return false;
      if (user.role === 'teacher') return true;
      if (topicIndex <= 0) return true;
      const prevTopic = allTopics[topicIndex - 1];
      if (!prevTopic) return true;
      const prevScore = user.testScores?.[prevTopic.id];
      if (!prevScore) return false;
      if (prevScore.completed) return true;
      if (prevScore.postTestScore !== undefined && prevScore.postTestTotal) {
        return prevScore.postTestScore / prevScore.postTestTotal >= 0.6;
      }
      return false;
    },
    [user]
  );

  const getTopicProgressPercent = useCallback(
    (topicId: string): number => {
      const s = user?.testScores?.[topicId];
      if (!s) return 0;
      if (s.completed) return 100;
      if (s.postTestScore !== undefined) return 60;
      if (s.preTestScore !== undefined) return 35;
      return 0;
    },
    [user]
  );

  const getTopicUnlockRequirement = useCallback(
    (topicIndex: number, allTopics: Topic[]): string | null => {
      if (isTopicUnlocked(topicIndex, allTopics)) return null;
      const prevTopic = allTopics[topicIndex - 1];
      if (!prevTopic) return null;
      return `ต้องทำแบบทดสอบหลังเรียนบทที่ ${prevTopic.number} (${prevTopic.title}) ให้ผ่านเกณฑ์ 60% ขึ้นไปก่อนจึงจะปลดล็อคบทนี้`;
    },
    [isTopicUnlocked]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isAuthLoading,
        isTeacher: user?.role === 'teacher',
        isStudent: user?.role === 'student',
        login,
        register,
        resetPassword,
        findUserForReset,
        getStoredAccounts,
        demoLogin,
        logout,
        recordScore,
        getUserScore,
        getOverallStats,
        isTopicUnlocked,
        getTopicProgressPercent,
        getTopicUnlockRequirement,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

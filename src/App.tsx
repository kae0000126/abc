import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { VideoProvider } from './context/VideoContext';
import { AuthScreen } from './components/AuthScreen';
import { Navbar } from './components/Navbar';
import { TopicList } from './components/TopicList';
import { TopicDetail } from './components/TopicDetail';
import { ProgressReportModal } from './components/ProgressReportModal';
import { TeacherProgressDashboard } from './components/TeacherProgressDashboard';
import { YouTubeVideoHub } from './components/YouTubeVideoHub';
import { TeacherVideoStudio } from './components/TeacherVideoStudio';
import { TOPICS } from './data/topicsData';
import { Topic } from './types';

type ActiveView = 'home' | 'topic' | 'video-hub' | 'teacher-studio' | 'teacher-dashboard';

interface ViewHistoryEntry {
  view: ActiveView;
  topic: Topic | null;
}

const MainApp: React.FC = () => {
  const { user, isAuthenticated, isAuthLoading, isTeacher, isTopicUnlocked } = useAuth();
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [watchVideoId, setWatchVideoId] = useState<string | null>(null);
  const [studioTopicId, setStudioTopicId] = useState<string | undefined>(undefined);
  const [historyStack, setHistoryStack] = useState<ViewHistoryEntry[]>([]);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Clear any leftover dark mode state
  useEffect(() => {
    document.documentElement.classList.remove('dark');
    try {
      localStorage.removeItem('math7_theme');
    } catch {
      // ignore
    }
  }, []);

  // Reset restricted pages if user logs out or switches to a student account
  useEffect(() => {
    if (!isTeacher && (activeView === 'teacher-studio' || activeView === 'teacher-dashboard')) {
      setActiveView('home');
      setHistoryStack([]);
    }
  }, [isTeacher, activeView, user?.id]);

  const pushCurrentToHistory = () => {
    setHistoryStack((prev) => [...prev, { view: activeView, topic: selectedTopic }]);
  };

  const openHome = () => {
    setSelectedTopic(null);
    setWatchVideoId(null);
    setHistoryStack([]);
    setActiveView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoBack = () => {
    if (activeView === 'video-hub' && watchVideoId) {
      setWatchVideoId(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (historyStack.length > 0) {
      const prev = historyStack[historyStack.length - 1];
      setHistoryStack((s) => s.slice(0, -1));
      if (
        !isTeacher &&
        (prev.view === 'teacher-studio' || prev.view === 'teacher-dashboard')
      ) {
        openHome();
        return;
      }
      setSelectedTopic(prev.topic);
      setWatchVideoId(null);
      setActiveView(prev.view);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    openHome();
  };

  const openVideoHub = (videoId?: string) => {
    if (activeView !== 'video-hub') {
      pushCurrentToHistory();
    }
    setWatchVideoId(videoId ?? null);
    setActiveView('video-hub');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openVideoStudio = (topicId?: string) => {
    if (!isTeacher) return;
    if (activeView !== 'teacher-studio') {
      pushCurrentToHistory();
    }
    setStudioTopicId(topicId);
    setActiveView('teacher-studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openTeacherDashboard = () => {
    if (!isTeacher) return;
    if (activeView !== 'teacher-dashboard') {
      pushCurrentToHistory();
    }
    setActiveView('teacher-dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTopic = (topic: Topic) => {
    const idx = TOPICS.findIndex((t) => t.id === topic.id);
    if (idx !== -1 && !isTopicUnlocked(idx, TOPICS)) {
      return;
    }
    if (activeView !== 'topic' || selectedTopic?.id !== topic.id) {
      pushCurrentToHistory();
    }
    setSelectedTopic(topic);
    setActiveView('topic');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isAuthLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-medium text-slate-500">กำลังโหลดข้อมูลบัญชีและบทเรียน...</p>
        </div>
      </div>
    );
  }

  // Show Auth screen if explicitly opened or if logged out
  if (isAuthOpen || !isAuthenticated) {
    return (
      <AuthScreen
        onClose={() => {
          setIsAuthOpen(false);
        }}
        onSuccessLogin={() => {
          setIsAuthOpen(false);
          setSelectedTopic(null);
          setHistoryStack([]);
          setActiveView('home');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Navigation Header */}
      <Navbar
        onOpenReport={() => setIsReportOpen(true)}
        onSelectHome={openHome}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenVideoHub={() => openVideoHub()}
        onOpenVideoStudio={isTeacher ? () => openVideoStudio() : undefined}
        onOpenTeacherDashboard={isTeacher ? openTeacherDashboard : undefined}
        canGoBack={activeView !== 'home'}
        onGoBack={handleGoBack}
        isVideoHubActive={activeView === 'video-hub'}
        isVideoStudioActive={activeView === 'teacher-studio'}
        isTeacherDashboardActive={activeView === 'teacher-dashboard'}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
        {activeView === 'teacher-studio' ? (
          <TeacherVideoStudio
            defaultTopicId={studioTopicId}
            onBackHome={handleGoBack}
            onOpenVideoHub={(vidId) => openVideoHub(vidId)}
          />
        ) : activeView === 'video-hub' ? (
          <YouTubeVideoHub
            initialVideoId={watchVideoId}
            onBackHome={handleGoBack}
            onSelectTopic={handleSelectTopic}
            onOpenStudio={isTeacher ? () => openVideoStudio() : undefined}
          />
        ) : isTeacher && activeView === 'teacher-dashboard' ? (
          <TeacherProgressDashboard onBack={handleGoBack} />
        ) : activeView === 'topic' && selectedTopic ? (
          <TopicDetail
            topic={selectedTopic}
            allTopics={TOPICS}
            onBack={handleGoBack}
            onSelectTopic={handleSelectTopic}
            onOpenReport={() => setIsReportOpen(true)}
            onOpenVideoHub={() => openVideoHub()}
            onOpenVideoUpload={isTeacher ? (topicId) => openVideoStudio(topicId || selectedTopic.id) : undefined}
          />
        ) : (
          <TopicList
            topics={TOPICS}
            onSelectTopic={handleSelectTopic}
            onOpenReport={() => setIsReportOpen(true)}
            onOpenVideoHub={(vidId) => openVideoHub(vidId)}
            onOpenVideoStudio={isTeacher ? (topicId) => openVideoStudio(topicId) : undefined}
            onOpenTeacherDashboard={isTeacher ? openTeacherDashboard : undefined}
          />
        )}
      </main>

      {/* Report & Certificate Modal */}
      <ProgressReportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
      />

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white/80 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-md bg-indigo-600 flex items-center justify-center text-white text-[10px] font-bold">
              ปวช
            </div>
            <span className="font-semibold text-slate-700">สื่อการเรียนรู้คณิตศาสตร์พื้นฐานอาชีพเพื่อเสริมสร้างทักษะการคิดคำนวณ</span>
            <span className="text-slate-400">— หลักสูตร ปวช. 7 ด้านหลัก</span>
          </div>
          <div>
            แบบทดสอบก่อนเรียน · เนื้อหาและคลิปเสียงบรรยาย AI · คลังวิดีโอการสอน · ห้องทดลองคิดคำนวณ · แบบทดสอบหลังเรียน
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <VideoProvider>
        <MainApp />
      </VideoProvider>
    </AuthProvider>
  );
}

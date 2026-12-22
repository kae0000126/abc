import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useVideos } from '../context/VideoContext';
import {
  BookOpen,
  Award,
  LogOut,
  BarChart3,
  LogIn,
  Gamepad2,
  Video,
  Users,
  Upload,
  Play,
  ArrowLeft,
  Menu,
  X,
  Home,
  RefreshCw
} from 'lucide-react';

interface NavbarProps {
  onOpenReport: () => void;
  onSelectHome: () => void;
  onOpenAuth: () => void;
  onOpenVideoHub: () => void;
  onOpenVideoStudio?: () => void;
  onOpenTeacherDashboard?: () => void;
  canGoBack?: boolean;
  onGoBack?: () => void;
  isVideoHubActive?: boolean;
  isVideoStudioActive?: boolean;
  isTeacherDashboardActive?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenReport,
  onSelectHome,
  onOpenAuth,
  onOpenVideoHub,
  onOpenVideoStudio,
  onOpenTeacherDashboard,
  canGoBack = false,
  onGoBack,
  isVideoHubActive = false,
  isVideoStudioActive = false,
  isTeacherDashboardActive = false,
}) => {
  const { user, isTeacher, logout, getOverallStats } = useAuth();
  const { videos } = useVideos();
  const stats = getOverallStats();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Close mobile menu when user logs in/out or role changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [user?.id, isTeacher]);

  const handleMobileAction = (action?: () => void) => {
    setIsMobileMenuOpen(false);
    if (action) action();
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: Back button (when on sub-page) + Brand / Logo */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          {canGoBack && onGoBack && (
            <button
              id="btn-nav-back"
              type="button"
              onClick={() => handleMobileAction(onGoBack)}
              className="inline-flex items-center justify-center gap-1.5 h-9 px-2.5 sm:px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              title="ย้อนกลับหน้าก่อนหน้า"
              aria-label="ย้อนกลับหน้าก่อนหน้า"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">ย้อนกลับ</span>
            </button>
          )}
          <button
            id="btn-nav-brand"
            type="button"
            onClick={() => handleMobileAction(onSelectHome)}
            className="flex items-center gap-2 sm:gap-3 group text-left cursor-pointer min-w-0"
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-700 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform shrink-0">
              <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-sm sm:text-lg text-slate-900 tracking-tight leading-none truncate">
                  คณิตศาสตร์พื้นฐานอาชีพ
                </span>
                <span className="text-[11px] font-mono font-semibold text-slate-500 hidden sm:inline whitespace-nowrap">
                  20000-1401 · ปวช.
                </span>
              </div>
              <p className="text-[11px] text-slate-500 hidden md:block truncate mt-0.5">
                {isTeacher ? 'โหมดอาจารย์ · อัปโหลดคลิปสอนและติดตามผลนักเรียน' : 'หลักสูตรประกาศนียบัตรวิชาชีพ 7 หน่วยการเรียนรู้'}
              </p>
            </div>
          </button>
        </div>

        {/* Desktop & Tablet Actions (sm and above) */}
        <div className="hidden sm:flex items-center gap-1.5 sm:gap-2 shrink-0">
          {user ? (
            isTeacher ? (
              <>
                <button
                  id="btn-nav-video-hub"
                  type="button"
                  onClick={onOpenVideoHub}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isVideoHubActive
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'bg-red-50 hover:bg-red-100 text-red-700 border border-red-200'
                  }`}
                  title="เปิดหน้าคลังวิดีโอการสอน"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>คลังวิดีโอ</span>
                </button>

                {onOpenVideoStudio && (
                  <button
                    id="btn-nav-video-studio"
                    type="button"
                    onClick={onOpenVideoStudio}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isVideoStudioActive
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200'
                    }`}
                    title="เปิดหน้าสตูดิโออัปโหลดและจัดการคลิป (เฉพาะอาจารย์)"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>อัปโหลดคลิป</span>
                    {videos.length > 0 && (
                      <span className="font-mono tabular-nums text-[11px] font-bold">
                        ({videos.length})
                      </span>
                    )}
                  </button>
                )}

                {onOpenTeacherDashboard && (
                  <button
                    id="btn-nav-teacher-dashboard"
                    type="button"
                    onClick={onOpenTeacherDashboard}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      isTeacherDashboardActive
                        ? 'bg-emerald-600 text-white shadow-xs'
                        : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200'
                    }`}
                    title="ดูคะแนนและความคืบหน้าของนักเรียนทุกคน"
                  >
                    <Users className="w-4 h-4" />
                    <span className="hidden md:inline">ผลนักเรียน</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-xl hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200 cursor-pointer shrink-0"
                  title="คลิกเพื่อสลับบัญชี"
                >
                  <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-base">
                    {user.avatar || '👨‍🏫'}
                  </div>
                  <div className="hidden lg:block text-left">
                    <div className="text-xs font-semibold text-slate-800 leading-tight max-w-[140px] truncate">
                      {user.name}
                    </div>
                    <div className="text-[10px] text-emerald-700 font-semibold">
                      อาจารย์ · {user.grade}
                    </div>
                  </div>
                </button>

                <button
                  id="btn-logout"
                  type="button"
                  onClick={logout}
                  className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer shrink-0"
                  title="ออกจากระบบ"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </>
            ) : (
              <>
                <button
                  id="btn-nav-video-hub"
                  type="button"
                  onClick={onOpenVideoHub}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    isVideoHubActive
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'bg-red-50 hover:bg-red-100 text-red-700 border border-red-200'
                  }`}
                  title="เปิดดูคลิปวิดีโอการสอนทั้งหมด"
                >
                  <Video className="w-4 h-4" />
                  <span>คลังวิดีโอ</span>
                </button>

                <button
                  id="btn-nav-report"
                  type="button"
                  onClick={onOpenReport}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors text-xs font-medium cursor-pointer border border-slate-200 whitespace-nowrap shrink-0"
                  title="ดูรายงานผลคะแนนและการพัฒนา"
                >
                  <BarChart3 className="w-4 h-4 text-indigo-600" />
                  <span className="hidden md:inline">ความคืบหน้า:</span>
                  <span className="font-semibold font-mono tabular-nums text-indigo-600">
                    {stats.completedTopics}/7 บท
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-xl hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200 cursor-pointer shrink-0"
                  title="คลิกเพื่อสลับบัญชี หรือสร้างบัญชีใหม่"
                >
                  <div className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center text-base">
                    {user.avatar || '🎓'}
                  </div>
                  <div className="hidden lg:block text-left">
                    <div className="text-xs font-semibold text-slate-800 leading-tight max-w-[140px] truncate">
                      {user.name}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      นักเรียน · {user.grade}
                    </div>
                  </div>
                </button>

                <a
                  id="btn-nav-game-shortcut"
                  href="https://run.clickup.ai/1100350000005045/57e95ba9-7599-4c0c-af3c-cab107a9ffdb/math-space-defender-v12.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 text-slate-600 hover:text-amber-600 hover:bg-amber-50 rounded-xl transition-colors cursor-pointer shrink-0"
                  title="เกมทดสอบความสามารถ Math Space Defender"
                >
                  <Gamepad2 className="w-5 h-5 text-amber-500" />
                </a>

                <button
                  id="btn-view-certificate"
                  type="button"
                  onClick={onOpenReport}
                  className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors cursor-pointer shrink-0"
                  title="รายงานและเกียรติบัตร"
                >
                  <Award className="w-5 h-5" />
                </button>

                <button
                  id="btn-logout"
                  type="button"
                  onClick={logout}
                  className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors cursor-pointer shrink-0"
                  title="ออกจากระบบ"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </>
            )
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>เข้าสู่ระบบ / สร้างบัญชี</span>
            </button>
          )}
        </div>

        {/* Mobile Compact Actions (< sm): prevents header cramping */}
        <div className="flex sm:hidden items-center gap-1.5 shrink-0">
          {user ? (
            <>
              <button
                id="btn-mobile-video-hub"
                type="button"
                onClick={() => handleMobileAction(onOpenVideoHub)}
                className={`h-9 px-2.5 rounded-xl flex items-center justify-center gap-1 text-xs font-bold transition-colors cursor-pointer shrink-0 ${
                  isVideoHubActive
                    ? 'bg-red-600 text-white'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
                title="คลังวิดีโอ"
                aria-label="คลังวิดีโอ"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>คลิป</span>
              </button>

              <button
                id="btn-mobile-menu"
                type="button"
                onClick={() => setIsMobileMenuOpen((prev) => !prev)}
                className={`h-9 pl-1.5 pr-2 rounded-xl border flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 ${
                  isMobileMenuOpen
                    ? 'bg-slate-900 border-slate-900 text-white'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
                aria-expanded={isMobileMenuOpen}
                aria-label="เปิดเมนู"
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs border ${
                    isTeacher
                      ? 'bg-emerald-50 border-emerald-200'
                      : 'bg-indigo-50 border-indigo-200'
                  }`}
                >
                  {user.avatar || (isTeacher ? '👨‍🏫' : '🎓')}
                </span>
                {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 h-9 px-3 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>เข้าสู่ระบบ</span>
            </button>
          )}
        </div>
      </div>

      {/* Expandable Mobile Menu Drawer (< sm) */}
      {user && isMobileMenuOpen && (
        <div className="sm:hidden border-t border-slate-200 bg-white px-3 py-3 space-y-2.5 shadow-lg animate-fade-in">
          {/* User Profile Banner */}
          <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-lg shrink-0 border ${
                  isTeacher ? 'bg-emerald-50 border-emerald-200' : 'bg-indigo-50 border-indigo-200'
                }`}
              >
                {user.avatar || (isTeacher ? '👨‍🏫' : '🎓')}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 truncate">{user.name}</div>
                <div className="text-[11px] text-slate-500 truncate">
                  {isTeacher ? `อาจารย์ · ${user.grade}` : `นักเรียน · ${user.grade}`}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleMobileAction(onOpenAuth)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-[11px] font-semibold text-slate-700 hover:bg-slate-100 shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>สลับบัญชี</span>
            </button>
          </div>

          {/* Navigation Grid */}
          <div className="grid grid-cols-1 gap-1.5">
            <button
              type="button"
              onClick={() => handleMobileAction(onSelectHome)}
              className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-semibold flex items-center justify-between cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <Home className="w-4 h-4 text-indigo-600" />
                <span>หน้าหลักบทเรียน 7 หน่วย</span>
              </span>
              <span className="text-[11px] text-slate-400 font-mono">20000-1401</span>
            </button>

            <button
              type="button"
              onClick={() => handleMobileAction(onOpenVideoHub)}
              className={`w-full min-h-[42px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-between cursor-pointer ${
                isVideoHubActive
                  ? 'bg-red-600 border-red-600 text-white'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              <span className="flex items-center gap-2">
                <Play className="w-4 h-4 fill-current" />
                <span>คลังวิดีโอการสอน</span>
              </span>
              <span className="text-[11px] font-mono tabular-nums font-bold">
                {videos.length} คลิป
              </span>
            </button>

            {isTeacher ? (
              <>
                {onOpenVideoStudio && (
                  <button
                    type="button"
                    onClick={() => handleMobileAction(onOpenVideoStudio)}
                    className={`w-full min-h-[42px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-between cursor-pointer ${
                      isVideoStudioActive
                        ? 'bg-indigo-600 border-indigo-600 text-white'
                        : 'bg-indigo-50 border-indigo-200 text-indigo-800'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Upload className="w-4 h-4" />
                      <span>สตูดิโออัปโหลดคลิป (เฉพาะอาจารย์)</span>
                    </span>
                  </button>
                )}

                {onOpenTeacherDashboard && (
                  <button
                    type="button"
                    onClick={() => handleMobileAction(onOpenTeacherDashboard)}
                    className={`w-full min-h-[42px] px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-between cursor-pointer ${
                      isTeacherDashboardActive
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      <span>ติดตามผลคะแนนนักเรียนทุกคน</span>
                    </span>
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleMobileAction(onOpenReport)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs font-semibold flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-indigo-600" />
                    <span>รายงานความคืบหน้า & เกียรติบัตร</span>
                  </span>
                  <span className="font-mono tabular-nums font-bold text-indigo-700">
                    {stats.completedTopics}/7 บท
                  </span>
                </button>

                <a
                  href="https://run.clickup.ai/1100350000005045/57e95ba9-7599-4c0c-af3c-cab107a9ffdb/math-space-defender-v12.html"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Gamepad2 className="w-4 h-4 text-amber-600" />
                    <span>เกมทดสอบความสามารถ Math Space Defender</span>
                  </span>
                </a>
              </>
            )}

            <button
              type="button"
              onClick={() => handleMobileAction(logout)}
              className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-white hover:bg-red-50 border border-slate-200 text-red-600 text-xs font-semibold flex items-center gap-2 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>ออกจากระบบ</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

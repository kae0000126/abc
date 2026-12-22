import React, { useState } from 'react';
import { Topic } from '../types';
import { useAuth } from '../context/AuthContext';
import { useVideos } from '../context/VideoContext';
import { MediaViewerModal } from './MediaViewerModal';
import { CurriculumFrameworkModal } from './CurriculumFrameworkModal';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Gamepad2,
  Rocket,
  ExternalLink,
  Play,
  Zap,
  Trophy,
  X,
  Maximize2,
  Radio,
  School,
  FileSpreadsheet,
  Video,
  Upload,
  FileVideo,
  User as UserIcon,
  Lock,
  Unlock,
  Users,
  ShieldCheck,
  AlertCircle,
  BookOpen
} from 'lucide-react';

const GAME_URL = 'https://run.clickup.ai/1100350000005045/57e95ba9-7599-4c0c-af3c-cab107a9ffdb/math-space-defender-v12.html';

interface TopicListProps {
  topics: Topic[];
  onSelectTopic: (topic: Topic) => void;
  onOpenReport: () => void;
  onOpenVideoHub: (videoId?: string) => void;
  onOpenVideoStudio?: (topicId?: string) => void;
  onOpenTeacherDashboard?: () => void;
}

export const TopicList: React.FC<TopicListProps> = ({
  topics,
  onSelectTopic,
  onOpenReport,
  onOpenVideoHub,
  onOpenVideoStudio,
  onOpenTeacherDashboard
}) => {
  const {
    user,
    isTeacher,
    getUserScore,
    getOverallStats,
    isTopicUnlocked,
    getTopicProgressPercent,
    getTopicUnlockRequirement
  } = useAuth();
  const { videos, getVideosByTopic } = useVideos();

  const [isGameModalOpen, setIsGameModalOpen] = useState(false);
  const [isMediaModalOpen, setIsMediaModalOpen] = useState(false);
  const [isCurriculumModalOpen, setIsCurriculumModalOpen] = useState(false);
  const [selectedMediaId, setSelectedMediaId] = useState<string | undefined>(undefined);
  const [lockedNotice, setLockedNotice] = useState<{
    title: string;
    message: string;
    prereqTopic?: Topic;
  } | null>(null);

  const stats = getOverallStats();
  const completionPercent = Math.round((stats.completedTopics / topics.length) * 100);

  const getTopicTitleById = (topicId: string) => {
    if (topicId === 'general') return 'ทั่วไป / รวมทุกบทเรียน';
    const t = topics.find((item) => item.id === topicId);
    return t ? `บทที่ ${t.number}: ${t.title}` : topicId;
  };

  const handleAttemptSelectTopic = (topic: Topic, index: number) => {
    if (isTopicUnlocked(index, topics)) {
      setLockedNotice(null);
      onSelectTopic(topic);
    } else {
      const reason =
        getTopicUnlockRequirement(index, topics) ||
        'กรุณาสอบหลังเรียนบทก่อนหน้าให้ผ่านเกณฑ์ 60% ขึ้นไปเพื่อปลดล็อคบทนี้';
      setLockedNotice({
        title: `บทที่ ${topic.number}: ${topic.title} ยังล็อคอยู่`,
        message: reason,
        prereqTopic: index > 0 ? topics[index - 1] : undefined,
      });
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 pb-16">
      {/* Welcome & Role-Based Overview Hero */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6">
          <div className="space-y-2.5 sm:space-y-3 max-w-xl">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] sm:text-xs font-medium text-indigo-200">
              <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                <School className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
                <span>รหัสวิชา 20000-1401 · ปวช.</span>
              </span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              {isTeacher ? (
                <span className="inline-flex items-center gap-1.5 text-emerald-300 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span>โหมดอาจารย์ · เข้าถึงทุกบทและอัปโหลดคลิป</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-indigo-200 font-semibold">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-300 shrink-0" />
                  <span>โหมดนักเรียน · ผ่าน ≥60% เพื่อปลดล็อคบทถัดไป</span>
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-3xl font-bold font-display tracking-tight text-white leading-snug">
              {isTeacher
                ? `ยินดีต้อนรับ, คุณครู${user?.name?.replace(/^ครู/, '') || ''}!`
                : `ยินดีต้อนรับ, ${user?.name || 'นักเรียน'}!`}
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed">
              {isTeacher
                ? 'อัปโหลดและจัดการคลิปวิดีโอการสอนในหน้า Studio เฉพาะอาจารย์ ติดตามคะแนนสอบของนักเรียนทุกคน และเปิดตรวจเนื้อหาครบทั้ง 7 หน่วย'
                : 'ชุดการเรียนรู้คณิตศาสตร์พื้นฐานอาชีพ 7 หน่วย พร้อมบทเรียน คลิปเสียงบรรยาย AI คลังวิดีโอการสอน และระบบปลดล็อคบทเรียนเมื่อสอบหลังเรียนผ่านเกณฑ์ 60%'}
            </p>

            <div className="pt-1.5 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
              <button
                id="btn-hero-video-hub"
                type="button"
                onClick={() => onOpenVideoHub()}
                className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                <span>คลังวิดีโอการสอน</span>
              </button>

              {isTeacher && onOpenVideoStudio && (
                <button
                  id="btn-hero-upload-video"
                  type="button"
                  onClick={() => onOpenVideoStudio()}
                  className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 px-3.5 py-2.5 sm:py-2 bg-emerald-500/25 hover:bg-emerald-500/40 text-emerald-100 hover:text-white border border-emerald-400/40 rounded-xl text-xs font-semibold transition-all cursor-pointer shadow-xs whitespace-nowrap"
                >
                  <Upload className="w-4 h-4 text-emerald-300 shrink-0" />
                  <span>สตูดิโออัปโหลดคลิป (เฉพาะอาจารย์)</span>
                </button>
              )}

              {isTeacher && onOpenTeacherDashboard && (
                <button
                  id="btn-hero-teacher-dashboard"
                  type="button"
                  onClick={onOpenTeacherDashboard}
                  className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm whitespace-nowrap"
                >
                  <Users className="w-4 h-4 shrink-0" />
                  <span>ติดตามผลนักเรียน</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsCurriculumModalOpen(true)}
                className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2.5 sm:py-2 bg-white text-slate-900 hover:bg-slate-100 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm whitespace-nowrap"
              >
                <School className="w-4 h-4 text-indigo-600 shrink-0" />
                <span className="truncate">หลักสูตร สอศ.</span>
              </button>
            </div>
          </div>

          {/* Right-side Summary Card (Teacher vs Student) */}
          {isTeacher ? (
            <div className="bg-white/10 backdrop-blur-md border border-white/15 p-4 sm:p-5 rounded-2xl w-full md:w-auto shrink-0 sm:min-w-[290px] space-y-3">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-300">
                <span>สถานะสิทธิ์ครูผู้สอน</span>
                <span className="text-emerald-300 font-mono tabular-nums font-bold text-sm">
                  ปลดล็อค 7 / 7 บท
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-center">
                <div className="p-2.5 rounded-xl bg-white/10 border border-white/10">
                  <div className="text-[11px] text-slate-300">คลิปที่อัปโหลด</div>
                  <div className="text-lg font-bold font-mono tabular-nums text-white">{videos.length} คลิป</div>
                </div>
                <div className="p-2.5 rounded-xl bg-white/10 border border-white/10">
                  <div className="text-[11px] text-slate-300">เกณฑ์ผ่านนักเรียน</div>
                  <div className="text-lg font-bold font-mono tabular-nums text-amber-300">≥ 60%</div>
                </div>
              </div>
              {onOpenTeacherDashboard && (
                <button
                  type="button"
                  onClick={onOpenTeacherDashboard}
                  className="w-full py-2 rounded-xl bg-white text-slate-900 hover:bg-indigo-50 text-xs font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Users className="w-3.5 h-3.5 text-indigo-600" />
                  <span>ดูคะแนนนักเรียนทุกคน</span>
                </button>
              )}
            </div>
          ) : (
            <div className="bg-white/10 backdrop-blur-md border border-white/15 p-4 sm:p-5 rounded-2xl w-full md:w-auto shrink-0 sm:min-w-[290px] space-y-3">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-300">
                <span>ความก้าวหน้าทั้ง 7 บท</span>
                <span className="text-white font-mono tabular-nums font-bold text-sm">
                  {stats.completedTopics} / {topics.length} บท ({completionPercent}%)
                </span>
              </div>

              <div className="w-full bg-slate-800/80 rounded-full h-2.5 overflow-hidden p-0.5 border border-white/10">
                <div
                  className="bg-gradient-to-r from-indigo-500 to-emerald-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${completionPercent}%` }}
                />
              </div>

              <div className="flex justify-between items-center pt-1 text-[11px] text-slate-300">
                <div>
                  สอบผ่าน ≥60%:{' '}
                  <span className="font-bold font-mono tabular-nums text-emerald-300">
                    {stats.completedTopics} บท
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onOpenReport}
                  className="text-indigo-300 hover:text-white underline cursor-pointer"
                >
                  ดูรายงานผลทั้งหมด
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 7-Unit Learning Progress Stepper */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              แผนผังความคืบหน้าการเรียนรู้ 7 หน่วย (Learning Path)
            </h2>
            <p className="text-xs text-slate-500">
              {isTeacher
                ? 'บัญชีครูผู้สอนสามารถคลิกเปิดตรวจเนื้อหาและแบบทดสอบได้ทุกบททันที'
                : 'เรียนตามลำดับ 1 → 7 เมื่อสอบหลังเรียนผ่านเกณฑ์ 60% ระบบจะปลดล็อคบทถัดไปให้อัตโนมัติ'}
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-lg self-start sm:self-auto">
            {isTeacher ? 'เข้าถึงได้ 7/7 บท' : `ผ่านแล้ว ${stats.completedTopics}/${topics.length} บท`}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {topics.map((topic, idx) => {
            const score = getUserScore(topic.id);
            const unlocked = isTopicUnlocked(idx, topics);
            const passed = Boolean(score?.completed);
            const pct = getTopicProgressPercent(topic.id);

            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => handleAttemptSelectTopic(topic, idx)}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-1.5 ${
                  passed
                    ? 'bg-emerald-50 border-emerald-200 hover:border-emerald-400 text-emerald-900'
                    : unlocked
                    ? 'bg-indigo-50/60 border-indigo-200 hover:border-indigo-400 text-slate-900'
                    : 'bg-slate-50 border-slate-200 text-slate-400 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[11px] font-bold">บทที่ {topic.number}</span>
                  {passed ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  ) : unlocked ? (
                    <Unlock className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  )}
                </div>
                <div className="text-[11px] font-semibold line-clamp-1">{topic.title}</div>
                {!isTeacher && (
                  <div className="w-full h-1 bg-white/80 rounded-full overflow-hidden border border-slate-200/70">
                    <div
                      className={`h-full rounded-full ${passed ? 'bg-emerald-500' : unlocked ? 'bg-indigo-500' : 'bg-slate-300'}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Inline Locked Alert Banner */}
      {lockedNotice && (
        <div
          role="alert"
          className="bg-amber-50 border border-amber-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
        >
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-sm font-bold text-amber-950">{lockedNotice.title}</h4>
              <p className="text-xs text-amber-800">{lockedNotice.message}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
            {lockedNotice.prereqTopic && (
              <button
                type="button"
                onClick={() => {
                  const target = lockedNotice.prereqTopic!;
                  setLockedNotice(null);
                  onSelectTopic(target);
                }}
                className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <span>ไปเรียนบทที่ {lockedNotice.prereqTopic.number}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setLockedNotice(null)}
              className="p-1.5 rounded-lg text-amber-700 hover:bg-amber-100 cursor-pointer"
              aria-label="ปิดการแจ้งเตือน"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 7 Modules Section Header */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-700">
                รายวิชา 20000-1401
              </span>
              <span className="text-xs font-semibold text-slate-500">
                หลักสูตร ปวช. พุทธศักราช 2562 (ปรับปรุง 2567)
              </span>
            </div>
            <h2 className="text-xl font-bold text-slate-900 font-display mt-0.5">
              หน่วยการเรียนรู้คณิตศาสตร์พื้นฐานอาชีพ 7 หน่วย (Course Modules)
            </h2>
            <p className="text-xs text-slate-500">
              มาตรฐานสมรรถนะรายหน่วย ครอบคลุมการคำนวณและประยุกต์ใช้ในสายช่างอุตสาหกรรม พาณิชยกรรม และเกษตรกรรม
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setIsCurriculumModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors cursor-pointer border border-slate-200 shadow-2xs"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-500" />
              <span>ตารางวิเคราะห์หลักสูตร</span>
            </button>
            <span className="text-xs font-semibold px-2.5 py-1.5 bg-slate-100 text-slate-600 rounded-xl hidden sm:block">
              7 หน่วย • 36 คาบ
            </span>
          </div>
        </div>

        {/* 7 Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {topics.map((topic, index) => {
            const score = getUserScore(topic.id);
            const hasPre = score?.preTestScore !== undefined;
            const hasPost = score?.postTestScore !== undefined;
            const isCompleted = Boolean(score?.completed);
            const unlocked = isTopicUnlocked(index, topics);
            const progressPct = getTopicProgressPercent(topic.id);
            const uploadedForTopic = getVideosByTopic(topic.id);
            const prevTopicNumber = index > 0 ? topics[index - 1].number : undefined;

            return (
              <div
                key={topic.id}
                id={`card-topic-${topic.number}`}
                onClick={() => handleAttemptSelectTopic(topic, index)}
                className={`group rounded-2xl p-5 transition-all cursor-pointer flex flex-col justify-between relative overflow-hidden border ${
                  unlocked
                    ? 'bg-white border-slate-200/90 hover:border-indigo-400 shadow-xs hover:shadow-md'
                    : 'bg-slate-100/80 border-slate-200 opacity-90 hover:border-amber-300'
                }`}
              >
                {/* Top header */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`font-mono text-xs font-bold px-2 py-0.5 rounded-md ${
                          unlocked ? 'bg-slate-100 text-slate-700' : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        บทที่ {topic.number}
                      </span>
                      {topic.academicProfile?.creditHours && (
                        <span className="text-[10px] font-mono text-slate-500">
                          {topic.academicProfile.creditHours}
                        </span>
                      )}
                      {isCompleted && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          ผ่านแล้ว (≥60%)
                        </span>
                      )}
                      {!unlocked && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full">
                          <Lock className="w-3 h-3 text-slate-600" />
                          ล็อค
                        </span>
                      )}
                    </div>

                    {/* Pre / Post test mini score pill */}
                    <div className="flex items-center gap-1.5 text-[11px] font-mono tabular-nums">
                      {hasPre && (
                        <span className="text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200" title="คะแนนก่อนเรียน">
                          ก่อน: {score?.preTestScore}/{score?.preTestTotal || 15}
                        </span>
                      )}
                      {hasPost && (
                        <span
                          className={`px-1.5 py-0.5 rounded border font-bold ${
                            isCompleted
                              ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                              : 'text-rose-700 bg-rose-50 border-rose-200'
                          }`}
                          title="คะแนนหลังเรียน"
                        >
                          หลัง: {score?.postTestScore}/{score?.postTestTotal || 15}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* 3D Illustration Thumbnail */}
                  {topic.illustration && (
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedMediaId(topic.illustration);
                        setIsMediaModalOpen(true);
                      }}
                      className="mb-3.5 relative rounded-xl overflow-hidden bg-slate-950 aspect-video group/img border border-slate-100 cursor-pointer shadow-2xs"
                      title="คลิกเพื่อดูภาพประกอบสื่อการสอน 3 มิติขนาดเต็ม"
                    >
                      <img
                        src={topic.illustration}
                        alt={topic.title}
                        referrerPolicy="no-referrer"
                        className={`w-full h-full object-cover transition-transform duration-300 ${
                          unlocked ? 'group-hover/img:scale-105' : 'grayscale opacity-60'
                        }`}
                      />
                      {!unlocked && (
                        <div className="absolute inset-0 bg-slate-900/55 flex flex-col items-center justify-center p-3 text-center">
                          <div className="w-10 h-10 rounded-full bg-white/90 text-slate-800 flex items-center justify-center mb-1.5 shadow">
                            <Lock className="w-5 h-5" />
                          </div>
                          <span className="text-[11px] font-bold text-white bg-slate-900/80 px-2.5 py-1 rounded-lg">
                            สอบหลังเรียนบทที่ {prevTopicNumber} ≥60% เพื่อปลดล็อค
                          </span>
                        </div>
                      )}
                      {unlocked && (
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover/img:opacity-100 transition-opacity flex items-end justify-between p-2">
                          <span className="text-[10px] text-white font-medium flex items-center gap-1 bg-slate-900/80 px-2 py-0.5 rounded-md backdrop-blur-xs">
                            <Maximize2 className="w-3 h-3 text-indigo-400" />
                            <span>ดูภาพสื่อ 3D ขยายใหญ่</span>
                          </span>
                        </div>
                      )}
                      <div className="absolute top-2 right-2">
                        <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-md bg-slate-900/80 text-indigo-300 backdrop-blur-xs border border-white/10 flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5 text-amber-400" />
                          <span>สื่อ 3D</span>
                        </span>
                      </div>
                    </div>
                  )}

                  <h3
                    className={`text-base font-bold transition-colors leading-snug ${
                      unlocked ? 'text-slate-900 group-hover:text-indigo-600' : 'text-slate-600'
                    }`}
                  >
                    {topic.title}
                  </h3>
                  <div className="flex items-center gap-1.5 flex-wrap mb-2">
                    <span className="text-[11px] font-medium text-slate-500">
                      {topic.subtitle}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200/80 px-2 py-0.5 rounded-full">
                      <Radio className="w-3 h-3 text-amber-600" />
                      <span>เสียงบรรยาย AI</span>
                    </span>
                    {uploadedForTopic.length > 0 && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded-full">
                        <Video className="w-3 h-3 text-indigo-600" />
                        <span>คลิปครู {uploadedForTopic.length}</span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {topic.description}
                  </p>

                  {/* Per-Unit Progress Bar for Student */}
                  {!isTeacher && (
                    <div className="mt-3 pt-2 border-t border-slate-100 space-y-1">
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="text-slate-500">ความคืบหน้าประจำหน่วย</span>
                        <span className="font-mono tabular-nums font-bold text-slate-700">
                          {progressPct}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-200/80 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${
                            isCompleted ? 'bg-emerald-500' : 'bg-indigo-600'
                          }`}
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Bottom card footer */}
                <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  {!unlocked ? (
                    <>
                      <div className="text-amber-700 text-[11px] font-semibold">
                        ต้องสอบบทที่ {prevTopicNumber} ผ่าน ≥60%
                      </div>
                      <div className="flex items-center gap-1 text-slate-500 font-semibold">
                        <Lock className="w-3.5 h-3.5" />
                        <span>ล็อค</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="text-slate-500 text-[11px]">
                        {isTeacher
                          ? 'สิทธิ์ครู: เปิดดูและจัดการสื่อได้ทันที'
                          : !hasPre
                          ? 'เริ่มต้นด้วยแบบทดสอบก่อนเรียน'
                          : !hasPost
                          ? 'พร้อมทำแบบทดสอบหลังเรียน'
                          : isCompleted
                          ? 'ผ่านเกณฑ์แล้ว • ทบทวนเนื้อหาได้'
                          : 'ทำแบบทดสอบหลังเรียนอีกครั้งเพื่อ ≥60%'}
                      </div>
                      <div className="flex items-center gap-1 text-indigo-600 font-semibold group-hover:translate-x-1 transition-transform">
                        <span>เข้าสู่บทเรียน</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Teacher Video Clips Section (Video Hub) */}
        <div className="mt-8 bg-white border border-slate-200 rounded-3xl p-5 sm:p-7 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shrink-0">
                <Video className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 font-display">
                    คลังคลิปวิดีโอการสอนจากอาจารย์ (Video Hub)
                  </h3>
                  <span className="text-xs font-mono tabular-nums font-bold text-indigo-700">
                    {videos.length} คลิปจากอาจารย์
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  {isTeacher
                    ? 'อัปโหลดคลิปใหม่ได้ที่หน้าสตูดิโออาจารย์ หรือเปิดดูในหน้าคลังวิดีโอการสอน'
                    : 'เปิดดูคลิปที่อาจารย์อัปโหลดทั้งหมดได้ทุกบทในหน้าคลังวิดีโอการสอน'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <button
                type="button"
                onClick={() => onOpenVideoHub()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-100 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-red-600 fill-current" />
                <span>เปิดดูทั้งหมด ({videos.length})</span>
              </button>
              {isTeacher && onOpenVideoStudio && (
                <button
                  id="btn-section-upload-video"
                  type="button"
                  onClick={() => onOpenVideoStudio()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>อัปโหลดคลิป (Studio)</span>
                </button>
              )}
            </div>
          </div>

          {videos.length === 0 ? (
            <div className="p-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto">
                <FileVideo className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <div className="text-sm font-bold text-slate-800">
                  ยังไม่มีคลิปวิดีโอที่อาจารย์อัปโหลด
                </div>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  {isTeacher
                    ? 'คุณครูสามารถเปิดหน้าสตูดิโออัปโหลดคลิปเพื่อเพิ่มไฟล์วิดีโอ (.mp4, .webm, .mov) หรือแนบลิงก์คลิปให้นักเรียนรับชมได้ทันที'
                    : 'เมื่ออาจารย์อัปโหลดคลิปวิดีโอการสอนเข้ามาในระบบ คลิปทั้งหมดจะแสดงให้นักเรียนเปิดดูได้ที่นี่ทันที'}
                </p>
              </div>
              {isTeacher && onOpenVideoStudio && (
                <button
                  type="button"
                  onClick={() => onOpenVideoStudio()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  <span>ไปหน้าสตูดิโออัปโหลดคลิป</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {videos.slice(0, 6).map((clip) => (
                <div
                  key={clip.id}
                  onClick={() => onOpenVideoHub(clip.id)}
                  className="group rounded-2xl border border-slate-200 bg-white hover:border-indigo-300 hover:shadow-md transition-all flex flex-col justify-between overflow-hidden cursor-pointer"
                >
                  <div>
                    <div className="relative aspect-video w-full bg-slate-900 overflow-hidden">
                      {clip.sourceType === 'youtube' && clip.youtubeId ? (
                        <img
                          src={`https://i.ytimg.com/vi/${clip.youtubeId}/hqdefault.jpg`}
                          alt={clip.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                        />
                      ) : clip.sourceType === 'file' ? (
                        <video
                          src={`${clip.videoUrl}#t=0.5`}
                          preload="metadata"
                          muted
                          playsInline
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-slate-900 text-indigo-300">
                          <Video className="w-8 h-8" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/25 transition-colors flex items-center justify-center">
                        <div className="w-11 h-11 rounded-full bg-indigo-600 text-white flex items-center justify-center opacity-90 group-hover:scale-110 transition-transform shadow-md">
                          <Play className="w-5 h-5 fill-current ml-0.5" />
                        </div>
                      </div>
                      {clip.duration && (
                        <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-slate-950/85 text-white text-[10px] font-mono tabular-nums font-semibold">
                          {clip.duration}
                        </span>
                      )}
                    </div>

                    <div className="p-4 space-y-1.5">
                      <div className="flex items-center gap-2 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1 font-semibold text-indigo-700">
                          {clip.sourceType === 'youtube' ? (
                            <Video className="w-3.5 h-3.5 text-indigo-600" />
                          ) : (
                            <FileVideo className="w-3.5 h-3.5 text-indigo-600" />
                          )}
                          <span>{clip.tag || 'คลิปจากอาจารย์'}</span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate text-indigo-600 font-medium">
                          {getTopicTitleById(clip.topicId)}
                        </span>
                      </div>

                      <h4 className="font-bold text-sm text-slate-900 group-hover:text-indigo-600 line-clamp-2 leading-snug transition-colors">
                        {clip.title}
                      </h4>

                      {clip.description && (
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {clip.description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500 flex items-center gap-1 truncate">
                      <UserIcon className="w-3 h-3 shrink-0" />
                      <span className="truncate">{clip.uploaderName}</span>
                    </span>
                    <span className="text-xs font-bold text-indigo-600 inline-flex items-center gap-1 shrink-0">
                      <Play className="w-3 h-3 fill-current" />
                      <span>เปิดดูคลิป</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Option: เกมทดสอบความสามารถ */}
        <div className="mt-8">
          <div
            id="card-game-ability-test"
            className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 border-2 border-indigo-500/40 text-white p-6 sm:p-8 shadow-2xl transition-all hover:border-indigo-400 group"
          >
            <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-cyan-600/15 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute inset-0 bg-[radial-gradient(#6366f1_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-3 py-1 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-xs font-bold rounded-full shadow-md flex items-center gap-1.5 uppercase tracking-wider">
                    <Gamepad2 className="w-3.5 h-3.5 text-amber-300" />
                    เกมทดสอบความสามารถ
                  </span>
                  <span className="px-2.5 py-0.5 bg-amber-500/20 text-amber-300 border border-amber-500/40 text-xs font-semibold rounded-full flex items-center gap-1">
                    <Trophy className="w-3 h-3" />
                    Math Space Defender
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-bold font-display text-white flex items-center gap-2.5">
                  <span>เกมทดสอบความสามารถ: ยานอวกาศปกป้องกาแล็กซี</span>
                  <Rocket className="w-6 h-6 text-amber-400 group-hover:-translate-y-1 transition-transform" />
                </h3>

                <p className="text-slate-300 text-sm leading-relaxed">
                  ต่อยอดความรู้จากบทเรียนคณิตศาสตร์ทั้ง 7 ด้าน มาประลองไหวพริบ ความเร็ว และความแม่นยำในการแก้โจทย์! บังคับยานอวกาศ Math Space Defender ยิงอุกกาบาตและทำลายศัตรูด้วยคำตอบคณิตศาสตร์ที่ถูกต้อง
                </p>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-1">
                  <div className="flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-amber-400" />
                    <span>วัดสปีดความเร็วในการคิดเลข</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-indigo-400" />
                    <span>คำนวณสมการ & สัดส่วนแบบเรียลไทม์</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
                <a
                  id="btn-play-game-direct"
                  href={GAME_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-bold text-sm shadow-xl shadow-amber-500/30 hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-slate-950" />
                  <span>กดเล่นเกมทดสอบความสามารถ</span>
                  <ExternalLink className="w-4 h-4" />
                </a>

                <button
                  id="btn-open-game-modal"
                  type="button"
                  onClick={() => setIsGameModalOpen(true)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-600 text-slate-200 text-xs font-medium hover:text-white transition-all cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5 text-indigo-400" />
                  <span>เล่นเกมบนหน้านี้ (In-App Player)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* In-App Game Player Modal */}
      {isGameModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-2 sm:p-4">
          <div className="bg-slate-900 border border-slate-700 w-full max-w-5xl h-[88vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-fade-in">
            <div className="px-4 py-3 bg-slate-800/90 border-b border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                  <Gamepad2 className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <span>เกมทดสอบความสามารถ: Math Space Defender</span>
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    ยิงคำตอบคณิตศาสตร์ที่ถูกต้องเพื่อทำลายอุกกาบาต
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  id="btn-game-modal-back"
                  type="button"
                  onClick={() => setIsGameModalOpen(false)}
                  className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>ย้อนกลับ</span>
                </button>
                <a
                  href={GAME_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="เปิดเล่นแบบเต็มจอในแท็บใหม่"
                >
                  <span>เปิดเต็มจอ</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setIsGameModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-700 transition-colors cursor-pointer"
                  title="ปิดเกม"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 w-full bg-black relative">
              <iframe
                src={GAME_URL}
                title="เกมทดสอบความสามารถ Math Space Defender"
                className="w-full h-full border-0"
                allow="autoplay; fullscreen; encrypted-media"
              />
            </div>

            <div className="px-4 py-2 bg-slate-800 border-t border-slate-700 text-center text-xs text-slate-400 flex items-center justify-between">
              <span>หากหน้าต่างเกมไม่โหลดหรือติดปัญหาความปลอดภัยของเบราว์เซอร์</span>
              <a
                href={GAME_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-400 hover:text-amber-300 font-semibold underline flex items-center gap-1 cursor-pointer"
              >
                <span>คลิกที่นี่เพื่อเปิดเล่นในแท็บใหม่โดยตรง</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* 3D Teaching Media Viewer Modal */}
      <MediaViewerModal
        isOpen={isMediaModalOpen}
        onClose={() => setIsMediaModalOpen(false)}
        initialMediaId={selectedMediaId}
        onSelectTopic={(topicId) => {
          const idx = topics.findIndex((t) => t.id === topicId);
          if (idx !== -1) {
            handleAttemptSelectTopic(topics[idx], idx);
          }
          setIsMediaModalOpen(false);
        }}
      />

      {/* Official Curriculum Framework & Syllabus Modal */}
      <CurriculumFrameworkModal
        isOpen={isCurriculumModalOpen}
        onClose={() => setIsCurriculumModalOpen(false)}
      />
    </div>
  );
};

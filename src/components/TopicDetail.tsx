import React, { useState, useEffect } from 'react';
import { Topic } from '../types';
import { useAuth } from '../context/AuthContext';
import { QuizView } from './QuizView';
import { LessonContent } from './LessonContent';
import { InteractiveTools } from './InteractiveTools';
import { CertificateModal } from './CertificateModal';
import { CurriculumFrameworkModal } from './CurriculumFrameworkModal';
import { AiAudioPlayer } from './AiAudioPlayer';
import { TOPIC_NARRATIONS } from '../data/narrationData';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle,
  Award,
  Calculator,
  TrendingUp,
  Sparkles,
  GraduationCap,
  Radio,
  School,
  Lock
} from 'lucide-react';

interface TopicDetailProps {
  topic: Topic;
  allTopics: Topic[];
  onBack: () => void;
  onSelectTopic: (topic: Topic) => void;
  onOpenReport: () => void;
  onOpenVideoHub?: () => void;
  onOpenVideoUpload?: (topicId?: string) => void;
}

export type LearningTab = 'pre-test' | 'lesson' | 'audio' | 'tool' | 'post-test' | 'summary';

export const TopicDetail: React.FC<TopicDetailProps> = ({
  topic,
  allTopics,
  onBack,
  onSelectTopic,
  onOpenReport,
  onOpenVideoHub,
  onOpenVideoUpload
}) => {
  const {
    isTeacher,
    getUserScore,
    isTopicUnlocked,
    getTopicProgressPercent,
    getTopicUnlockRequirement
  } = useAuth();

  const scoreData = getUserScore(topic.id);
  const topicIndex = allTopics.findIndex((t) => t.id === topic.id);
  const isUnlocked = topicIndex === -1 ? true : isTopicUnlocked(topicIndex, allTopics);
  const lockReason = topicIndex !== -1 ? getTopicUnlockRequirement(topicIndex, allTopics) : null;
  const prevTopic = topicIndex > 0 ? allTopics[topicIndex - 1] : undefined;
  const nextTopic = topicIndex >= 0 && topicIndex < allTopics.length - 1 ? allTopics[topicIndex + 1] : undefined;

  const getDefaultTab = (): LearningTab => {
    if (scoreData?.postTestScore !== undefined) return 'summary';
    if (scoreData?.preTestScore !== undefined) return 'lesson';
    return isTeacher ? 'lesson' : 'pre-test';
  };

  const [activeTab, setActiveTab] = useState<LearningTab>(getDefaultTab);
  const [showCertModal, setShowCertModal] = useState(false);
  const [isCurriculumModalOpen, setIsCurriculumModalOpen] = useState(false);

  // Reset tab sensibly when switching between topics
  useEffect(() => {
    setActiveTab(getDefaultTab());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topic.id]);

  const hasPreTest = scoreData?.preTestScore !== undefined;
  const hasPostTest = scoreData?.postTestScore !== undefined;
  const progressPct = getTopicProgressPercent(topic.id);
  const postPercent =
    hasPostTest && scoreData?.postTestTotal
      ? Math.round(((scoreData.postTestScore || 0) / scoreData.postTestTotal) * 100)
      : 0;
  const isPassed = Boolean(scoreData?.completed) || postPercent >= 60;
  const isNextUnlocked = nextTopic ? isTopicUnlocked(topicIndex + 1, allTopics) : false;

  if (!isUnlocked) {
    return (
      <div className="max-w-xl mx-auto py-12 px-4">
        <div className="bg-white border border-slate-200 rounded-3xl p-8 shadow-sm text-center space-y-5">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 text-slate-500 flex items-center justify-center mx-auto">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold">
              <Lock className="w-3.5 h-3.5" />
              <span>บทที่ {topic.number} ยังถูกล็อคอยู่</span>
            </span>
            <h2 className="text-xl font-bold text-slate-900 font-display">{topic.title}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              {lockReason || 'กรุณาเรียนและสอบหลังเรียนบทก่อนหน้าให้ผ่านเกณฑ์ 60% ขึ้นไปก่อนจึงจะเข้าสู่บทนี้ได้'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {prevTopic && (
              <button
                type="button"
                onClick={() => onSelectTopic(prevTopic)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition-colors cursor-pointer"
              >
                <span>ไปเรียนบทที่ {prevTopic.number}: {prevTopic.title}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>กลับหน้ารายการบทเรียน</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6 pb-16">
      {/* Top back & navigation bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 border-b border-slate-200 pb-3.5 sm:pb-4">
        <div className="flex items-center justify-between sm:justify-start gap-2 flex-wrap">
          <button
            id="btn-topic-back"
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 hover:text-indigo-600 transition-colors cursor-pointer shadow-2xs whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span className="sm:hidden">ย้อนกลับ</span>
            <span className="hidden sm:inline">ย้อนกลับหน้ารายการบทเรียน</span>
          </button>

          <button
            type="button"
            onClick={() => setIsCurriculumModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <School className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
            <span className="sm:hidden">หลักสูตร สอศ.</span>
            <span className="hidden sm:inline">โครงสร้างหลักสูตรและเกณฑ์ สอศ.</span>
          </button>
        </div>

        {/* Current status & progress bar */}
        <div className="flex items-center gap-2 flex-wrap text-xs">
          {!isTeacher && (
            <div className="flex items-center gap-2 px-2.5 py-1 bg-white border border-slate-200 rounded-lg">
              <span className="text-slate-500 font-medium">ความคืบหน้าบทนี้</span>
              <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${isPassed ? 'bg-emerald-500' : 'bg-indigo-600'}`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <span className="font-mono tabular-nums font-bold text-slate-800">{progressPct}%</span>
            </div>
          )}
          {hasPreTest && (
            <span className="px-2.5 py-1 bg-amber-50 border border-amber-200 text-amber-800 rounded-lg font-mono tabular-nums">
              ก่อนเรียน: {scoreData?.preTestScore}/{scoreData?.preTestTotal || 15}
            </span>
          )}
          {hasPostTest && (
            <span
              className={`px-2.5 py-1 rounded-lg font-mono tabular-nums font-bold flex items-center gap-1 border ${
                isPassed
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              <CheckCircle className={`w-3.5 h-3.5 ${isPassed ? 'text-emerald-600' : 'text-rose-600'}`} />
              หลังเรียน: {scoreData?.postTestScore}/{scoreData?.postTestTotal || 15} ({postPercent}%)
            </span>
          )}
        </div>
      </div>

      {/* 5-Step Navigation Tabs: single-row scrollable on mobile */}
      <div className="bg-white border border-slate-200 rounded-2xl p-1.5 shadow-xs flex items-center gap-1.5 overflow-x-auto sm:overflow-visible">
        <button
          type="button"
          onClick={() => setActiveTab('pre-test')}
          className={`shrink-0 sm:flex-1 whitespace-nowrap py-2 px-3 sm:px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'pre-test'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <span>1. ทดสอบก่อนเรียน</span>
          {hasPreTest && <CheckCircle className="w-3.5 h-3.5 text-amber-300" />}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('lesson')}
          className={`shrink-0 sm:flex-1 whitespace-nowrap py-2 px-3 sm:px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'lesson'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>2. เนื้อหาและสูตร</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('audio')}
          className={`shrink-0 sm:flex-1 whitespace-nowrap py-2 px-3 sm:px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'audio'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Radio className="w-3.5 h-3.5 text-amber-500" />
          <span>3. คลิปเสียงบรรยาย AI</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('tool')}
          className={`shrink-0 sm:flex-1 whitespace-nowrap py-2 px-3 sm:px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'tool'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Calculator className="w-3.5 h-3.5" />
          <span>4. ห้องทดลองคิดคำนวณ</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('post-test')}
          className={`shrink-0 sm:flex-1 whitespace-nowrap py-2 px-3 sm:px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'post-test'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <span>5. ทดสอบหลังเรียน</span>
          {hasPostTest && <CheckCircle className="w-3.5 h-3.5 text-emerald-300" />}
        </button>

        {(hasPreTest || hasPostTest) && (
          <button
            type="button"
            onClick={() => setActiveTab('summary')}
            className={`shrink-0 sm:flex-1 whitespace-nowrap py-2 px-3 sm:px-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              activeTab === 'summary'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>สรุปผล</span>
          </button>
        )}
      </div>

      {/* Tab Content Display */}
      <div>
        {activeTab === 'pre-test' && (
          <QuizView
            topicId={topic.id}
            topicTitle={topic.title}
            topic={topic}
            type="pre"
            questions={topic.preTest}
            onBack={onBack}
            backLabel="ย้อนกลับ"
            onComplete={() => setActiveTab('lesson')}
            onNavigateLesson={() => setActiveTab('lesson')}
          />
        )}

        {activeTab === 'lesson' && (
          <LessonContent
            topic={topic}
            onGoBack={onBack}
            onGoToTool={() => setActiveTab('tool')}
            onGoToPostTest={() => setActiveTab('post-test')}
            onOpenVideoHub={onOpenVideoHub}
            onOpenVideoUpload={isTeacher ? onOpenVideoUpload : undefined}
          />
        )}

        {activeTab === 'audio' && (
          <div className="max-w-4xl mx-auto space-y-6">
            {TOPIC_NARRATIONS[topic.id] ? (
              <AiAudioPlayer
                tracks={TOPIC_NARRATIONS[topic.id]}
                topicTitle={topic.title}
              />
            ) : (
              <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center text-slate-500">
                ไม่มีคลิปเสียงสำหรับบทเรียนนี้
              </div>
            )}
            <div className="flex justify-between items-center pt-2 gap-3 flex-wrap">
              <button
                type="button"
                onClick={() => setActiveTab('lesson')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:text-indigo-600 bg-white border border-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>ย้อนกลับไปดูเนื้อหาบทเรียน</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('tool')}
                className="px-5 py-2.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                ไปฝึกคิดคำนวณในห้องทดลอง →
              </button>
            </div>
          </div>
        )}

        {activeTab === 'tool' && (
          <div className="max-w-4xl mx-auto space-y-4">
            <InteractiveTools toolType={topic.toolType} />
            <div className="flex justify-between items-center pt-2 gap-3 flex-wrap">
              <button
                type="button"
                onClick={() => setActiveTab('lesson')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:text-indigo-600 bg-white border border-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>ย้อนกลับไปเนื้อหาบทเรียน</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('post-test')}
                className="px-5 py-2.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                พร้อมแล้ว ไปทำแบบทดสอบหลังเรียน →
              </button>
            </div>
          </div>
        )}

        {activeTab === 'post-test' && (
          <QuizView
            topicId={topic.id}
            topicTitle={topic.title}
            topic={topic}
            type="post"
            questions={topic.postTest}
            onBack={() => setActiveTab('tool')}
            backLabel="ย้อนกลับ"
            onComplete={() => setActiveTab('summary')}
            nextTopic={nextTopic}
            onGoToNextTopic={nextTopic ? () => onSelectTopic(nextTopic) : undefined}
          />
        )}

        {activeTab === 'summary' && (
          <div className="max-w-2xl mx-auto bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="text-center space-y-2">
              <div className="w-14 h-14 bg-indigo-50 border border-indigo-200 rounded-2xl flex items-center justify-center mx-auto text-indigo-600 mb-2">
                <Award className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">
                สรุปผลการเรียนรู้: {topic.title}
              </h3>
              <p className="text-xs text-slate-500">
                การเปรียบเทียบผลการทำแบบทดสอบก่อนเรียน (Pre-test) และหลังเรียน (Post-test)
              </p>
            </div>

            {/* Score cards comparison */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-5 bg-amber-50/70 border border-amber-200 rounded-xl text-center space-y-1">
                <span className="text-xs font-semibold text-amber-800">
                  คะแนนก่อนเรียน (Pre-test)
                </span>
                <div className="text-3xl font-bold font-mono tabular-nums text-amber-900">
                  {scoreData?.preTestScore !== undefined ? `${scoreData.preTestScore} / ${scoreData.preTestTotal || 15}` : '-'}
                </div>
                <div className="text-[11px] font-mono tabular-nums text-amber-700">
                  {scoreData?.preTestScore !== undefined
                    ? `${Math.round((scoreData.preTestScore / (scoreData.preTestTotal || 15)) * 100)}%`
                    : 'ยังไม่ได้ทำ'}
                </div>
              </div>

              <div className="p-5 bg-emerald-50/70 border border-emerald-200 rounded-xl text-center space-y-1">
                <span className="text-xs font-semibold text-emerald-800">
                  คะแนนหลังเรียน (Post-test)
                </span>
                <div className="text-3xl font-bold font-mono tabular-nums text-emerald-900">
                  {scoreData?.postTestScore !== undefined ? `${scoreData.postTestScore} / ${scoreData.postTestTotal || 15}` : '-'}
                </div>
                <div className="text-[11px] font-mono tabular-nums text-emerald-700">
                  {scoreData?.postTestScore !== undefined
                    ? `${Math.round((scoreData.postTestScore / (scoreData.postTestTotal || 15)) * 100)}%`
                    : 'ยังไม่ได้ทำ'}
                </div>
              </div>
            </div>

            {/* 60% Gate Status Box */}
            {hasPostTest && !isTeacher && (
              <div
                className={`p-4 rounded-xl border text-center text-xs font-semibold ${
                  isPassed
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}
              >
                {isPassed
                  ? nextTopic
                    ? `✅ ผ่านเกณฑ์ 60% แล้ว! บทที่ ${nextTopic.number}: ${nextTopic.title} ถูกปลดล็อคเรียบร้อย`
                    : '🎉 คุณผ่านแบบทดสอบครบตามเกณฑ์ 60% ของบทเรียนนี้เรียบร้อยแล้ว'
                  : '🔒 คะแนนหลังเรียนยังไม่ถึงเกณฑ์ 60% กรุณาทบทวนเนื้อหาและสอบหลังเรียนใหม่เพื่อปลดล็อคบทถัดไป'}
              </div>
            )}

            {/* Improvement analysis */}
            {scoreData?.preTestScore !== undefined && scoreData?.postTestScore !== undefined && (
              <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl text-center space-y-2">
                <div className="text-xs text-indigo-700 font-semibold flex items-center justify-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-500" />
                  <span>ดัชนีพัฒนาการทางการเรียนรู้ (Learning Gain)</span>
                </div>
                <div className="text-2xl font-bold text-indigo-950 font-display font-mono tabular-nums">
                  {scoreData.postTestScore >= scoreData.preTestScore ? (
                    <span className="text-emerald-600">
                      +{Math.round(((scoreData.postTestScore - scoreData.preTestScore) / (scoreData.postTestTotal || 15)) * 100)}% พัฒนาขึ้น!
                    </span>
                  ) : (
                    <span className="text-slate-600 font-sans">ควรทบทวนเนื้อหาเพิ่มเติม</span>
                  )}
                </div>
              </div>
            )}

            {/* Certificate and action buttons */}
            <div className="flex flex-wrap gap-3 justify-center pt-2">
              {nextTopic && isNextUnlocked && (
                <button
                  type="button"
                  onClick={() => onSelectTopic(nextTopic)}
                  className="px-5 py-2.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span>ไปเรียนบทถัดไป: บทที่ {nextTopic.number}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              {scoreData?.postTestScore !== undefined && isPassed && (
                <button
                  id="btn-topic-certificate"
                  type="button"
                  onClick={() => setShowCertModal(true)}
                  className="px-5 py-2.5 text-xs font-bold bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 text-slate-950 rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer ring-2 ring-amber-300/60"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>ดูเกียรติบัตรประจำหลักสูตรนี้</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveTab('post-test')}
                className="px-4 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
              >
                ทำแบบทดสอบหลังเรียนใหม่
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('lesson')}
                className="px-4 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer"
              >
                ทบทวนเนื้อหาบทเรียน
              </button>

              <button
                type="button"
                onClick={onOpenReport}
                className="px-5 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                ดูภาพรวมคะแนน 7 ด้าน
              </button>

              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>ย้อนกลับหน้ารายการบทเรียน</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Certificate Modal for this Topic */}
      <CertificateModal
        isOpen={showCertModal}
        onClose={() => setShowCertModal(false)}
        topic={topic}
        score={scoreData?.postTestScore}
        total={scoreData?.postTestTotal || 15}
      />

      {/* Official Curriculum Framework & Syllabus Modal */}
      <CurriculumFrameworkModal
        isOpen={isCurriculumModalOpen}
        onClose={() => setIsCurriculumModalOpen(false)}
      />
    </div>
  );
};

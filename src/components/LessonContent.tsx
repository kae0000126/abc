import React, { useState, useMemo } from 'react';
import { Topic } from '../types';
import { TOPIC_NARRATIONS } from '../data/narrationData';
import { useAuth } from '../context/AuthContext';
import { useVideos } from '../context/VideoContext';
import { AiAudioPlayer } from './AiAudioPlayer';
import { MediaViewerModal } from './MediaViewerModal';
import {
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Lightbulb,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Play,
  Clock,
  Tv,
  Image as ImageIcon,
  Maximize2,
  Layers,
  Wrench,
  AlertTriangle,
  GraduationCap,
  ShieldCheck,
  Target,
  FileText,
  Bookmark,
  Library,
  BookMarked,
  Upload,
  FileVideo,
  Video
} from 'lucide-react';

interface LessonContentProps {
  topic: Topic;
  onGoBack?: () => void;
  onGoToTool: () => void;
  onGoToPostTest: () => void;
  onOpenVideoHub?: () => void;
  onOpenVideoUpload?: (topicId?: string) => void;
}

export const LessonContent: React.FC<LessonContentProps> = ({
  topic,
  onGoBack,
  onGoToTool,
  onGoToPostTest,
  onOpenVideoHub,
  onOpenVideoUpload
}) => {
  const { isTeacher } = useAuth();
  const { getVideosByTopic } = useVideos();
  const [openExamples, setOpenExamples] = useState<Record<string, boolean>>({
    '0-0': true, // Open first example by default
    '1-0': true
  });
  const [selectedVideoIndex, setSelectedVideoIndex] = useState(0);
  const [showMediaModal, setShowMediaModal] = useState(false);

  const toggleExample = (key: string) => {
    setOpenExamples((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const uploadedTopicVideos = getVideosByTopic(topic.id);

  const allVideos = useMemo(() => {
    return uploadedTopicVideos.map((v) => ({
      id: v.id,
      title: v.title,
      channel: v.uploaderName || 'อาจารย์ผู้สอน',
      sourceType: v.sourceType,
      youtubeId: v.youtubeId,
      videoUrl: v.videoUrl,
      description: v.description || 'คลิปวิดีโอการสอนที่อาจารย์อัปโหลดเพิ่มเติมประจำบทเรียน',
      duration: v.duration,
      tag: v.tag || 'คลิปจากอาจารย์',
      isUploaded: true,
    }));
  }, [uploadedTopicVideos]);

  const safeVideoIndex = selectedVideoIndex < allVideos.length ? selectedVideoIndex : 0;
  const currentVideo = allVideos[safeVideoIndex];

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Lesson Header Banner */}
      <div className={`p-6 sm:p-8 rounded-2xl bg-gradient-to-r ${topic.color.primary} text-white shadow-md relative overflow-hidden`}>
        <div className="max-w-2xl relative z-10 space-y-2">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 bg-white/20 backdrop-blur-md rounded-lg text-xs font-semibold">
            <span>บทที่ {topic.number}</span>
            <span>•</span>
            <span>{topic.subtitle}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-display tracking-tight">
            {topic.title}
          </h1>
          <p className="text-white/80 text-sm leading-relaxed">
            {topic.description}
          </p>
        </div>
      </div>

      {/* Academic Unit Profile & Behavioral Objectives (K-P-A Matrix) */}
      {topic.academicProfile && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-5 transition-colors">
          {/* Top Academic Standard Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold shrink-0 shadow-xs">
                <GraduationCap className="w-5 h-5 text-indigo-400"/>
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                    รหัสวิชา {topic.academicProfile.courseCode}
                  </span>
                  <span className="text-xs font-bold text-slate-700">
                    {topic.academicProfile.unitCode} • เวลาเรียน {topic.academicProfile.creditHours}
                  </span>
                  <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                    สอศ.
                  </span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-slate-900 mt-0.5 font-display">
                  มาตรฐานสมรรถนะการเรียนรู้และจุดประสงค์เชิงพฤติกรรม (Learning Competency & K-P-A)
                </h3>
              </div>
            </div>

            <div className="text-right self-start sm:self-auto shrink-0 text-xs text-slate-500">
              หลักสูตร ปวช. พุทธศักราช 2562 (ปรับปรุง 2567)
            </div>
          </div>

          {/* Standards & Competencies */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-slate-800 uppercase tracking-wider text-[11px]">
                <ShieldCheck className="w-4 h-4 text-indigo-600"/>
                <span>มาตรฐานการเรียนรู้ (Curriculum Standard)</span>
              </div>
              <p className="text-slate-600 leading-relaxed pl-5.5">
                {topic.academicProfile.curriculumStandard}
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-indigo-50/50 border border-indigo-100 space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-indigo-900 uppercase tracking-wider text-[11px]">
                <Target className="w-4 h-4 text-indigo-600"/>
                <span>สมรรถนะประจำหน่วย (Unit Competency)</span>
              </div>
              <p className="text-indigo-950 leading-relaxed pl-5.5">
                {topic.academicProfile.unitCompetency}
              </p>
            </div>
          </div>

          {/* Behavioral Objectives: K-P-A 3 Columns */}
          <div className="space-y-2 pt-1">
            <div className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-indigo-500"/>
              <span>จุดประสงค์เชิงพฤติกรรมจำแนกตามอนุกรมวิธานการเรียนรู้ (Behavioral Objectives: K-P-A)</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Knowledge (K) */}
              <div className="p-3.5 rounded-2xl bg-blue-50/60 border border-blue-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-blue-900 text-xs">
                    <span className="w-5 h-5 rounded-md bg-blue-600 text-white flex items-center justify-center font-bold text-[10px]">
                      K
                    </span>
                    <span>ด้านความรู้ (Knowledge)</span>
                  </div>
                  <span className="text-[10px] text-blue-700 font-mono">
                    {topic.academicProfile.learningObjectivesKPA.knowledge.length} ข้อ
                  </span>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {topic.academicProfile.learningObjectivesKPA.knowledge.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-1.5 leading-snug">
                      <span className="text-blue-600 font-bold shrink-0 mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Practice / Skills (P) */}
              <div className="p-3.5 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-emerald-900 text-xs">
                    <span className="w-5 h-5 rounded-md bg-emerald-600 text-white flex items-center justify-center font-bold text-[10px]">
                      P
                    </span>
                    <span>ด้านทักษะกระบวนการ (Practice)</span>
                  </div>
                  <span className="text-[10px] text-emerald-700 font-mono">
                    {topic.academicProfile.learningObjectivesKPA.practice.length} ข้อ
                  </span>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {topic.academicProfile.learningObjectivesKPA.practice.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-1.5 leading-snug">
                      <span className="text-emerald-600 font-bold shrink-0 mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Attitude (A) */}
              <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-amber-900 text-xs">
                    <span className="w-5 h-5 rounded-md bg-amber-600 text-white flex items-center justify-center font-bold text-[10px]">
                      A
                    </span>
                    <span>ด้านจิตพิสัย (Attitude)</span>
                  </div>
                  <span className="text-[10px] text-amber-700 font-mono">
                    {topic.academicProfile.learningObjectivesKPA.attitude.length} ข้อ
                  </span>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-700">
                  {topic.academicProfile.learningObjectivesKPA.attitude.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-1.5 leading-snug">
                      <span className="text-amber-600 font-bold shrink-0 mt-0.5">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3D Instructional Visual Media Card */}
      {topic.illustration && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6 overflow-hidden transition-colors">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold shrink-0">
                <ImageIcon className="w-5 h-5"/>
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base font-bold text-slate-900">
                    ภาพประกอบสื่อการสอน 3 มิติ (Instructional Visual Concept)
                  </h3>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 border border-indigo-200">
                    3D Graphic
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  จำลองแนวคิดทางคณิตศาสตร์และการเชื่อมโยงการประยุกต์ใช้จริงในงานช่างและอาชีพ
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowMediaModal(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto shrink-0"
            >
              <Maximize2 className="w-3.5 h-3.5 text-indigo-500"/>
              <span>ดูภาพเต็ม & คลังสื่อ</span>
            </button>
          </div>

          <div
            onClick={() => setShowMediaModal(true)}
            className="group relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-200 shadow-sm cursor-pointer"
          >
            <img
              src={topic.illustration}
              alt={topic.title}
              referrerPolicy="no-referrer"
              className="w-full h-auto max-h-[380px] object-cover sm:object-contain group-hover:scale-[1.01] transition-transform duration-300"
            />
            <div className="p-3.5 sm:p-4 bg-slate-900/95 border-t border-slate-800 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0"/>
                <span className="font-medium text-slate-200 text-xs sm:text-sm">
                  {topic.illustrationCaption || topic.title}
                </span>
              </div>
              <span className="text-[11px] font-semibold text-indigo-300 flex items-center gap-1 shrink-0">
                <span>คลิกเพื่อขยายดูรายละเอียด</span>
                <Maximize2 className="w-3 h-3"/>
              </span>
            </div>
          </div>

          {/* Breakdown of Visual Elements Connected to Lesson & Trade Applications */}
          {topic.illustrationConnections && topic.illustrationConnections.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-100 space-y-3">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700">
                  <Layers className="w-4 h-4 text-indigo-500"/>
                  <span>จุดเชื่อมโยงภาพ 3 มิติ กับเนื้อหาบทเรียนและการประยุกต์งานอาชีพ</span>
                </div>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 font-medium">
                  {topic.illustrationConnections.length} จุดสังเกตในภาพ
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {topic.illustrationConnections.map((conn, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-2 hover:border-indigo-300 transition-colors"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start gap-1.5">
                        <span className="w-5 h-5 rounded-md bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-[11px] shrink-0 mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="text-xs font-bold text-slate-800 leading-snug">
                          {conn.visualElement}
                        </span>
                      </div>

                      <div className="p-1.5 rounded-lg bg-indigo-50/80 text-indigo-900 font-mono-math text-xs font-bold border border-indigo-100">
                        {conn.mathFormula}
                      </div>
                    </div>

                    <div className="space-y-1 pt-1.5 border-t border-slate-200/80 text-[11px]">
                      <div className="text-indigo-600 font-medium">
                        📍 {conn.lessonSectionRef}
                      </div>
                      <div className="text-slate-600 flex items-start gap-1">
                        <Wrench className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5"/>
                        <span className="leading-tight">{conn.vocationalApplication}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* AI Audio Narration Player Section */}
      {TOPIC_NARRATIONS[topic.id] && TOPIC_NARRATIONS[topic.id].length > 0 && (
        <AiAudioPlayer
          tracks={TOPIC_NARRATIONS[topic.id]}
          topicTitle={topic.title}
        />
      )}

      {/* Video Tutorials & Uploaded Clips Section */}
      <div id="section-youtube-tutorials" className="bg-slate-900 text-white border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-xl space-y-5">
        {/* Video Header & Selector Tabs */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30 shrink-0">
              <Video className="w-5 h-5"/>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-white text-base">
                  วิดีโอคลิปการสอนจากอาจารย์ประจำบทเรียน
                </h3>
                {allVideos.length > 0 && (
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    คลิปจากอาจารย์ ({allVideos.length})
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                รับชมคลิปวิดีโอการสอนและคำอธิบายที่อาจารย์อัปโหลดประจำหน่วยการเรียนรู้
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
            {onOpenVideoHub && (
              <button
                type="button"
                onClick={onOpenVideoHub}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 text-xs font-semibold transition-colors cursor-pointer"
              >
                <Video className="w-3.5 h-3.5 text-red-400"/>
                <span>เปิดดูในคลังวิดีโอทั้งหมด</span>
              </button>
            )}
            {isTeacher && onOpenVideoUpload && (
              <button
                type="button"
                onClick={() => onOpenVideoUpload(topic.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md transition-colors cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5"/>
                <span>+ อัปโหลดคลิปใน Studio</span>
              </button>
            )}
          </div>
        </div>

        {/* Video switcher */}
        {allVideos.length > 1 && (
          <div className="flex flex-wrap gap-1.5 bg-slate-800/90 p-1.5 rounded-xl border border-slate-700/60">
            {allVideos.map((vid, idx) => (
              <button
                key={vid.id}
                type="button"
                onClick={() => setSelectedVideoIndex(idx)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                  safeVideoIndex === idx
                    ? vid.isUploaded
                      ? 'bg-emerald-600 text-white shadow-md'
                      : 'bg-red-600 text-white shadow-md'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                }`}
              >
                {vid.isUploaded ? <FileVideo className="w-3 h-3"/> : <Play className="w-3 h-3 fill-current"/>}
                <span className="truncate max-w-[180px]">{vid.isUploaded ? `${vid.title}`: (vid.tag || `คลิปที่ ${idx + 1}`)}</span>
              </button>
            ))}
          </div>
        )}

        {currentVideo ? (
          <>
            {/* Video Player */}
            <div className="relative aspect-video w-full rounded-2xl overflow-hidden bg-black border border-slate-800 shadow-2xl">
              {currentVideo.sourceType === 'youtube' && currentVideo.youtubeId ? (
                <iframe
                  key={currentVideo.youtubeId}
                  src={`https://www.youtube-nocookie.com/embed/${currentVideo.youtubeId}?rel=0&modestbranding=1`}
                  title={currentVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              ) : (
                <video
                  key={currentVideo.id}
                  src={currentVideo.videoUrl}
                  controls
                  className="w-full h-full"
                />
              )}
            </div>

            {/* Video Metadata & Link */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1 bg-slate-800/40 p-4 rounded-2xl border border-slate-800">
              <div className="space-y-1">
                <h4 className="font-bold text-white text-sm sm:text-base leading-snug">
                  {currentVideo.title}
                </h4>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                  <span className="flex items-center gap-1 text-slate-300">
                    <Tv className="w-3.5 h-3.5 text-red-400"/>
                    <span>{currentVideo.isUploaded ? 'ผู้อัปโหลด:': 'ช่อง:'} <strong className="text-white">{currentVideo.channel}</strong></span>
                  </span>
                  {currentVideo.duration && (
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-400"/>
                      <span>ความยาว: {currentVideo.duration}</span>
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed pt-1">
                  {currentVideo.description}
                </p>
              </div>

              {currentVideo.sourceType === 'youtube' && currentVideo.youtubeId ? (
                <a
                  id={`btn-open-youtube-${currentVideo.youtubeId}`}
                  href={`https://www.youtube.com/watch?v=${currentVideo.youtubeId}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600/90 hover:bg-red-600 text-white text-xs font-semibold shadow-lg shadow-red-600/20 transition-all shrink-0 self-start sm:self-center cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5"/>
                  <span>เปิดดูในหน้าต่างใหม่</span>
                </a>
              ) : (
                <a
                  href={currentVideo.videoUrl}
                  download
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-lg transition-all shrink-0 self-start sm:self-center cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5"/>
                  <span>เปิดไฟล์ / ดาวน์โหลด</span>
                </a>
              )}
            </div>
          </>
        ) : (
          <div className="p-8 rounded-2xl bg-slate-800/40 border border-dashed border-slate-700 text-center space-y-3">
            <Video className="w-10 h-10 text-slate-400 mx-auto"/>
            <div className="text-sm font-semibold text-slate-200">ยังไม่มีคลิปวิดีโอที่อาจารย์อัปโหลดในบทเรียนนี้</div>
            <p className="text-xs text-slate-400">
              {isTeacher
                ? 'คุณครูสามารถอัปโหลดคลิปการสอนเข้าบทเรียนนี้ได้จากหน้าสตูดิโออาจารย์'
                : 'เมื่ออาจารย์อัปโหลดคลิปการสอนประจำบทนี้ จะแสดงให้นักเรียนรับชมได้ที่นี่'}
            </p>
            {isTeacher && onOpenVideoUpload && (
              <button
                type="button"
                onClick={() => onOpenVideoUpload(topic.id)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
              >
                <Upload className="w-4 h-4"/>
                <span>อัปโหลดคลิปการสอนเข้าบทนี้</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Structured Sections */}
      <div className="space-y-6">
        {topic.sections.map((sec, secIdx) => (
          <div
            key={secIdx}
            className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-5 transition-colors"
          >
            {/* Section Title */}
            <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
              <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xs">
                {secIdx + 1}
              </div>
              <h2 className="text-lg font-bold text-slate-800">{sec.title}</h2>
            </div>

            {/* Paragraphs / Explanations */}
            <div className="space-y-2.5 text-slate-700 text-sm leading-relaxed">
              {sec.content.map((p, pIdx) => (
                <p key={pIdx} className="flex items-start gap-2">
                  <span className="text-indigo-500 mt-1">•</span>
                  <span>{p}</span>
                </p>
              ))}
            </div>

            {/* Key Formula Box */}
            {sec.formula && (
              <div className="p-4 bg-indigo-50/70 border border-indigo-200/80 rounded-xl">
                <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700 mb-1 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5"/>
                  <span>สูตรและรูปทั่วไปที่สำคัญ</span>
                </div>
                <div className="font-mono-math text-base sm:text-lg font-bold text-indigo-950">
                  {sec.formula}
                </div>
              </div>
            )}

            {/* Visual Diagram: Conceptual Breakdown, Process Flow & Vocational Case */}
            {sec.visualDiagram && (
              <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-slate-50 via-indigo-50/30 to-purple-50/20 border border-indigo-200/70 space-y-4 shadow-2xs">
                {/* Diagram Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-indigo-100">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-indigo-600 text-white text-[10px] font-bold uppercase tracking-wider">
                      {sec.visualDiagram.type === 'process-flow'
                        ? 'ผังขั้นตอนการคำนวณ'
                        : sec.visualDiagram.type === 'comparison'
                        ? 'ผังเปรียบเทียบมโนทัศน์'
                        : sec.visualDiagram.type === 'vocational-case'
                        ? 'กรณีศึกษางานช่าง'
                        : 'โครงสร้างวิเคราะห์สูตร'}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">
                      {sec.visualDiagram.title}
                    </h3>
                  </div>

                  {sec.visualDiagram.formulaHighlight && (
                    <span className="font-mono-math text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-100 text-indigo-800 border border-indigo-200 self-start sm:self-auto">
                      {sec.visualDiagram.formulaHighlight}
                    </span>
                  )}
                </div>

                {/* Diagram Components Breakdown */}
                {sec.visualDiagram.components && sec.visualDiagram.components.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {sec.visualDiagram.components.map((comp, cIdx) => (
                      <div
                        key={cIdx}
                        className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-1"
                      >
                        <div className="flex items-center justify-between">
                          <span className={`font-mono-math text-sm font-bold ${comp.color || 'text-indigo-600'}`}>
                            {comp.symbol}
                          </span>
                          <span className="text-[11px] font-semibold text-slate-500">
                            {comp.meaning}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {comp.role}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* Step-by-Step Flow */}
                {sec.visualDiagram.steps && sec.visualDiagram.steps.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-indigo-500"/>
                      <span>ลำดับขั้นตอนการคิดและการแก้ปัญหา (Step-by-Step Logic):</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                      {sec.visualDiagram.steps.map((st) => (
                        <div
                          key={st.step}
                          className="p-3 rounded-xl bg-white border border-slate-200 shadow-2xs space-y-1 relative"
                        >
                          <div className="flex items-center gap-1.5">
                            <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                              {st.step}
                            </span>
                            <span className="text-xs font-bold text-slate-800 truncate">
                              {st.title}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 leading-tight">
                            {st.action}
                          </p>
                          <div className="text-xs font-mono-math font-bold text-indigo-700 pt-0.5">
                            {st.formula}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Vocational Case Study */}
                {sec.visualDiagram.vocationalCase && (
                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-300/60 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                        <Wrench className="w-4 h-4 text-amber-600"/>
                        <span>กรณีศึกษางานช่างจริง: {sec.visualDiagram.vocationalCase.field}</span>
                      </div>
                      <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-md bg-amber-200/60 text-amber-900">
                        Real-World Case
                      </span>
                    </div>

                    <p className="text-xs text-slate-700">
                      <strong>สถานการณ์:</strong> {sec.visualDiagram.vocationalCase.scenario}
                    </p>

                    <div className="p-2.5 rounded-lg bg-white/80 border border-amber-200 font-mono-math text-xs text-amber-950">
                      <span className="font-sans font-bold text-slate-600 mr-1.5">วิธีคำนวณ:</span>
                      {sec.visualDiagram.vocationalCase.calculation}
                    </div>

                    <div className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600"/>
                      <span>ผลลัพธ์ที่นำไปใช้: {sec.visualDiagram.vocationalCase.result}</span>
                    </div>
                  </div>
                )}

                {/* Common Mistake Alert */}
                {sec.visualDiagram.mistakeAlert && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2 text-xs text-rose-900">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5"/>
                    <div>
                      <strong className="font-bold text-rose-800">จุดที่ต้องระวังเป็นพิเศษ: </strong>
                      <span>{sec.visualDiagram.mistakeAlert}</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Step-by-Step Examples */}
            {sec.examples && sec.examples.length > 0 && (
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  ตัวอย่างโจทย์และการแสดงวิธีทำอย่างละเอียด
                </h3>
                {sec.examples.map((ex, exIdx) => {
                  const key = `${secIdx}-${exIdx}`;
                  const isOpen = !!openExamples[key];
                  return (
                    <div
                      key={exIdx}
                      className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/50"
                    >
                      <button
                        type="button"
                        onClick={() => toggleExample(key)}
                        className="w-full text-left p-4 bg-slate-100/70 hover:bg-slate-100 flex items-center justify-between text-sm font-semibold text-slate-800 transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2">
                          <span className="text-indigo-600 font-mono">ตัวอย่างที่ {exIdx + 1}:</span>
                          <span>{ex.problem}</span>
                        </span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-slate-500"/>
                        ) : (
                          <ChevronDown className="w-4 h-4 text-slate-500"/>
                        )}
                      </button>

                      {isOpen && (
                        <div className="p-4 bg-white space-y-3 text-xs sm:text-sm font-mono-math border-t border-slate-200">
                          <div className="space-y-2">
                            {ex.steps.map((st, stIdx) => (
                              <div key={stIdx} className="text-slate-700 flex items-start gap-2">
                                <span className="text-indigo-500 font-bold font-sans">↳</span>
                                <span>{st}</span>
                              </div>
                            ))}
                          </div>
                          <div className="pt-2 border-t border-dashed border-slate-200 flex items-center gap-2 text-emerald-700 font-bold">
                            <CheckCircle className="w-4 h-4 text-emerald-600"/>
                            <span>ตอบ: {ex.answer}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Exam Tips & Caveats */}
            {sec.tips && sec.tips.length > 0 && (
              <div className="p-3.5 bg-amber-50/80 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-1.5">
                <div className="font-semibold flex items-center gap-1.5 text-amber-800">
                  <Lightbulb className="w-4 h-4"/>
                  <span>ข้อสังเกตและเทคนิคระวังพลาดในการทำข้อสอบ:</span>
                </div>
                {sec.tips.map((t, tIdx) => (
                  <div key={tIdx} className="pl-5 leading-relaxed text-amber-900/90">
                    • {t}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Formal Definitions, Axioms & Theorems (บทนิยามและทฤษฎีบททางคณิตศาสตร์อย่างเป็นทางการ) */}
      {topic.academicProfile?.formalDefinitions && topic.academicProfile.formalDefinitions.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4 transition-colors">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold shrink-0">
              <Bookmark className="w-5 h-5"/>
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 font-display">
                บทนิยาม สัจพจน์ และทฤษฎีบททางคณิตศาสตร์ (Formal Definitions & Axioms)
              </h3>
              <p className="text-xs text-slate-500">
                ข้อกำหนดและเงื่อนไขทางคณิตศาสตร์ตามมาตรฐานวิชาการ สอศ. และ สสวท.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {topic.academicProfile.formalDefinitions.map((def) => (
              <div
                key={def.id}
                className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 border border-slate-200 space-y-3"
              >
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-xs font-bold text-indigo-700 font-mono">
                    {def.label}
                  </span>
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-indigo-100/70 text-indigo-700">
                    Academic Standard
                  </span>
                </div>

                {/* Statement */}
                <p className="text-xs sm:text-sm text-slate-800 font-medium leading-relaxed">
                  "{def.statement}"
                </p>

                {/* Mathematical Conditions Formula Box */}
                {def.mathematicalConditions && (
                  <div className="p-3 rounded-xl bg-slate-900 text-indigo-300 font-mono text-xs sm:text-sm border border-slate-800 shadow-inner overflow-x-auto">
                    <span className="text-slate-400 text-[11px] block mb-1 font-sans font-semibold">
                      เงื่อนไขเชิงสัญลักษณ์ทางคณิตศาสตร์ (Formal Symbolic Condition):
                    </span>
                    <span className="text-emerald-400 font-bold">{def.mathematicalConditions}</span>
                  </div>
                )}

                {/* Properties list */}
                {def.properties && def.properties.length > 0 && (
                  <div className="space-y-1.5 pt-1 text-xs text-slate-600">
                    <span className="font-semibold text-slate-700 block text-[11px] uppercase tracking-wider">
                      คุณสมบัติและทฤษฎีบทสืบเนื่อง (Corollaries & Properties):
                    </span>
                    <ul className="space-y-1 pl-1">
                      {def.properties.map((prop, pIdx) => (
                        <li key={pIdx} className="flex items-start gap-2 leading-relaxed">
                          <span className="text-indigo-500 font-bold shrink-0 mt-0.5">◈</span>
                          <span>{prop}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bilingual Academic & Technical Glossary (พจนานุกรมศัพท์วิชาการสองภาษา) */}
      {topic.academicProfile?.bilingualGlossary && topic.academicProfile.bilingualGlossary.length > 0 && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs p-5 sm:p-6 space-y-4 transition-colors">
          <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold shrink-0">
              <BookMarked className="w-5 h-5"/>
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 font-display">
                พจนานุกรมคำศัพท์วิชาการและงานอาชีพสองภาษา (Bilingual Technical Glossary)
              </h3>
              <p className="text-xs text-slate-500">
                ศัพท์บัญญัติทางคณิตศาสตร์ สมาคมคณิตศาสตร์แห่งประเทศไทย และการประยุกต์ใช้ในสายอาชีพ
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {topic.academicProfile.bilingualGlossary.map((gloss, gIdx) => (
              <div
                key={gIdx}
                className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 hover:border-emerald-300 transition-colors"
              >
                <div className="flex items-baseline justify-between gap-2 border-b border-slate-200/60 pb-1.5">
                  <span className="font-bold text-xs sm:text-sm text-slate-900">
                    {gloss.termTh}
                  </span>
                  <span className="font-mono text-xs font-semibold text-emerald-600 italic">
                    {gloss.termEn}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {gloss.definition}
                </p>

                {gloss.appliedContext && (
                  <div className="p-2 rounded-xl bg-emerald-50/60 text-[11px] text-emerald-800 border border-emerald-100 flex items-start gap-1.5">
                    <Wrench className="w-3.5 h-3.5 shrink-0 text-emerald-600 mt-0.5"/>
                    <span><strong className="font-semibold">บริบทงานช่าง/อาชีพ:</strong> {gloss.appliedContext}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Academic Citations & Scholarly Bibliography (เอกสารอ้างอิงและบรรณานุกรม) */}
      {topic.academicProfile?.references && topic.academicProfile.references.length > 0 && (
        <div className="p-4 sm:p-5 rounded-3xl bg-slate-100/70 border border-slate-200 text-xs text-slate-600 space-y-2.5">
          <div className="flex items-center gap-2 font-bold text-slate-800 text-xs uppercase tracking-wider">
            <Library className="w-4 h-4 text-indigo-500"/>
            <span>เอกสารอ้างอิงและบรรณานุกรมทางวิชาการ (Academic References & Bibliography)</span>
          </div>
          <ul className="space-y-1.5 font-sans leading-relaxed text-[11px]">
            {topic.academicProfile.references.map((ref, rIdx) => (
              <li key={rIdx} className="flex items-start gap-2">
                <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-mono font-bold text-indigo-600 shrink-0">
                  {ref.sourceType}
                </span>
                <span className="text-slate-700">
                  {ref.citation}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Quick Navigation Footer */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4 transition-colors">
        <div>
          <h4 className="text-sm font-bold text-slate-800">
            เข้าใจเนื้อหาแล้วหรือยัง?
          </h4>
          <p className="text-xs text-slate-500">
            ลองใช้เครื่องมือจำลองคำนวณ หรือทำแบบทดสอบวัดผลหลังเรียนเพื่อเก็บเหรียญความสำเร็จ
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          {onGoBack && (
            <button
              type="button"
              onClick={onGoBack}
              className="px-4 py-2.5 text-xs font-semibold bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-xl transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5"
            >
              <ArrowLeft className="w-3.5 h-3.5"/>
              <span>ย้อนกลับ</span>
            </button>
          )}
          <button
            type="button"
            onClick={onGoToTool}
            className="flex-1 sm:flex-initial px-4 py-2.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors cursor-pointer text-center"
          >
            เครื่องมือฝึกคำนวณ
          </button>
          <button
            type="button"
            onClick={onGoToPostTest}
            className="flex-1 sm:flex-initial px-5 py-2.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>ทำแบบทดสอบหลังเรียน</span>
            <ArrowRight className="w-3.5 h-3.5"/>
          </button>
        </div>
      </div>

      {/* Media Viewer Modal */}
      <MediaViewerModal
        isOpen={showMediaModal}
        onClose={() => setShowMediaModal(false)}
        initialMediaId={topic.illustration}
      />
    </div>
  );
};

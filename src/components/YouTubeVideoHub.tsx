import React, { useState, useMemo, useEffect } from 'react';
import { TOPICS } from '../data/topicsData';
import { Topic } from '../types';
import { useAuth } from '../context/AuthContext';
import { useVideos } from '../context/VideoContext';
import {
  Search,
  Play,
  ArrowLeft,
  Video,
  FileVideo,
  Clock,
  Upload,
  ExternalLink,
  Download,
  BookOpen,
  ChevronDown,
  ChevronUp,
  X,
  ListVideo,
  Lock
} from 'lucide-react';

export interface CatalogVideoItem {
  id: string;
  title: string;
  topicId: string;
  topicNumber?: string;
  topicTitle: string;
  description: string;
  channelName: string;
  channelInitial: string;
  sourceType: 'file' | 'youtube' | 'url';
  videoUrl: string;
  youtubeId?: string;
  duration?: string;
  tag: string;
  isTeacherUpload: boolean;
  createdAt?: string;
}

interface YouTubeVideoHubProps {
  initialVideoId?: string | null;
  onBackHome: () => void;
  onSelectTopic: (topic: Topic) => void;
  onOpenStudio?: () => void;
}

function formatShortDate(iso?: string): string {
  if (!iso) return 'สื่อประกอบบทเรียน';
  try {
    return new Date(iso).toLocaleDateString('th-TH', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'อัปโหลดโดยอาจารย์';
  }
}

const VideoThumbnail: React.FC<{
  item: CatalogVideoItem;
  compact?: boolean;
}> = ({ item, compact = false }) => {
  const [imgError, setImgError] = useState(false);

  const ytThumb =
    item.sourceType === 'youtube' && item.youtubeId
      ? `https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`
      : null;

  return (
    <div
      className={`relative w-full aspect-video bg-slate-900 overflow-hidden select-none ${
        compact ? 'rounded-lg' : 'rounded-xl'
      }`}
    >
      {ytThumb && !imgError ? (
        <img
          src={ytThumb}
          alt={item.title}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
        />
      ) : item.sourceType === 'file' ? (
        <video
          src={`${item.videoUrl}#t=0.5`}
          preload="metadata"
          muted
          playsInline
          className="w-full h-full object-cover bg-slate-950"
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-indigo-950 flex flex-col items-center justify-center p-3 text-center">
          <Video className={`${compact ? 'w-5 h-5' : 'w-8 h-8'} text-indigo-300 mb-1`} />
          {!compact && (
            <span className="text-[11px] font-medium text-slate-300 line-clamp-1 px-3">
              {item.topicTitle}
            </span>
          )}
        </div>
      )}

      {/* Subtle hover play affordance */}
      <div className="absolute inset-0 bg-slate-950/0 group-hover:bg-slate-950/25 transition-colors flex items-center justify-center">
        <div
          className={`${
            compact ? 'w-8 h-8' : 'w-11 h-11'
          } rounded-full bg-slate-950/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md`}
        >
          <Play className={`${compact ? 'w-3.5 h-3.5' : 'w-5 h-5'} fill-current ml-0.5`} />
        </div>
      </div>

      {/* Duration badge in corner */}
      <div className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded bg-slate-950/85 text-white text-[10px] font-mono tabular-nums font-semibold">
        {item.duration || 'วิดีโอ'}
      </div>
    </div>
  );
};

export const YouTubeVideoHub: React.FC<YouTubeVideoHubProps> = ({
  initialVideoId = null,
  onBackHome,
  onSelectTopic,
  onOpenStudio,
}) => {
  const { isTeacher, isTopicUnlocked } = useAuth();
  const { videos, isLoading } = useVideos();

  const [searchQuery, setSearchQuery] = useState('');
  const [unitFilter, setUnitFilter] = useState<string>('all');
  const [activeVideoId, setActiveVideoId] = useState<string | null>(initialVideoId);
  const [isDescExpanded, setIsDescExpanded] = useState(false);

  useEffect(() => {
    setActiveVideoId(initialVideoId ?? null);
    setIsDescExpanded(false);
  }, [initialVideoId]);

  const catalog = useMemo<CatalogVideoItem[]>(() => {
    return videos.map((v) => {
      const matchedTopic = TOPICS.find((t) => t.id === v.topicId);
      const channel = v.uploaderName?.trim() || 'อาจารย์ผู้สอน';
      return {
        id: v.id,
        title: v.title,
        topicId: v.topicId || 'general',
        topicNumber: matchedTopic?.number,
        topicTitle: matchedTopic
          ? `บทที่ ${matchedTopic.number}: ${matchedTopic.title}`
          : 'ทั่วไป / รวมทุกบทเรียน',
        description: v.description || 'คลิปวิดีโอการสอนที่อาจารย์อัปโหลดเข้าสู่คลังวิดีโอประจำวิชา',
        channelName: channel,
        channelInitial: channel.charAt(0).toUpperCase() || 'อ',
        sourceType: v.sourceType,
        videoUrl: v.videoUrl,
        youtubeId: v.youtubeId,
        duration: v.duration,
        tag: v.tag || 'คลิปจากอาจารย์',
        isTeacherUpload: true,
        createdAt: v.createdAt,
      };
    });
  }, [videos]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog.filter((item) => {
      if (unitFilter !== 'all' && item.topicId !== unitFilter) return false;
      if (q) {
        const matchText = `${item.title} ${item.channelName} ${item.topicTitle} ${item.description} ${item.tag}`.toLowerCase();
        if (!matchText.includes(q)) return false;
      }
      return true;
    });
  }, [catalog, searchQuery, unitFilter]);

  const activeVideo = useMemo(
    () => catalog.find((item) => item.id === activeVideoId) || null,
    [catalog, activeVideoId]
  );

  // Up Next playlist: prioritize same-topic videos, then remaining videos
  const upNextQueue = useMemo(() => {
    if (!activeVideo) return [];
    const others = catalog.filter((item) => item.id !== activeVideo.id);
    const sameTopic = others.filter((item) => item.topicId === activeVideo.topicId);
    const remaining = others.filter((item) => item.topicId !== activeVideo.topicId);
    return [...sameTopic, ...remaining];
  }, [catalog, activeVideo]);

  const handleOpenWatch = (videoId: string) => {
    setActiveVideoId(videoId);
    setIsDescExpanded(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeTopicObj = activeVideo
    ? TOPICS.find((t) => t.id === activeVideo.topicId)
    : undefined;
  const activeTopicIdx = activeTopicObj
    ? TOPICS.findIndex((t) => t.id === activeTopicObj.id)
    : -1;
  const isRelatedTopicUnlocked =
    activeTopicIdx === -1 ? true : isTopicUnlocked(activeTopicIdx, TOPICS);

  const teacherUploadCount = catalog.length;

  return (
    <div className="space-y-4 sm:space-y-6 pb-16">
      {/* Top Bar / YouTube-style Search & Action Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-5 space-y-3 sm:space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
          {/* Mobile Top Row: Back button + Video Count + Studio CTA (hidden on lg where 3-zone row takes over) */}
          <div className="flex lg:hidden items-center justify-between gap-2">
            <button
              id="btn-video-hub-back-mobile"
              type="button"
              onClick={() => {
                if (activeVideo) {
                  setActiveVideoId(null);
                } else {
                  onBackHome();
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>ย้อนกลับ</span>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-[11px] font-semibold text-slate-700 font-mono tabular-nums whitespace-nowrap">
                {teacherUploadCount} คลิป
              </span>
              {isTeacher && onOpenStudio && (
                <button
                  type="button"
                  onClick={onOpenStudio}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>อัปโหลด</span>
                </button>
              )}
            </div>
          </div>

          {/* Left: Back (lg+) + Title */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              id="btn-video-hub-back"
              type="button"
              onClick={() => {
                if (activeVideo) {
                  setActiveVideoId(null);
                } else {
                  onBackHome();
                }
              }}
              className="hidden lg:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              title={activeVideo ? 'ย้อนกลับไปหน้ารวมคลิปวิดีโอ' : 'ย้อนกลับหน้าก่อนหน้า'}
            >
              <ArrowLeft className="w-4 h-4" />
              <span>ย้อนกลับ</span>
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-red-600 text-white flex items-center justify-center shrink-0">
                  <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                </div>
                <h1 className="text-base sm:text-xl font-bold text-slate-900 font-display truncate">
                  คลังวิดีโอจากอาจารย์ผู้สอน
                </h1>
              </div>
              <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 line-clamp-1">
                รับชมคลิปวิดีโอการสอนที่อาจารย์อัปโหลด ({teacherUploadCount} คลิป) ครบทั้ง 7 หน่วย
              </p>
            </div>
          </div>

          {/* Center: YouTube-style Search Input */}
          <div className="flex-1 lg:max-w-xl w-full">
            <div className="relative flex items-center">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
              <input
                id="input-video-hub-search"
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (activeVideo) setActiveVideoId(null);
                }}
                placeholder="ค้นหาชื่อคลิป หัวข้อคณิตศาสตร์ หรือชื่ออาจารย์..."
                className="w-full bg-slate-50 border border-slate-300 rounded-full pl-10 pr-10 py-2 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="ล้างคำค้นหา"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Right (lg+): Teacher Video Count + Studio CTA (Teacher only) */}
          <div className="hidden lg:flex items-center gap-2 flex-wrap shrink-0">
            <span className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 font-mono tabular-nums whitespace-nowrap">
              คลิปจากอาจารย์ {teacherUploadCount} คลิป
            </span>

            {isTeacher && onOpenStudio && (
              <button
                id="btn-hub-open-studio"
                type="button"
                onClick={onOpenStudio}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>สตูดิโออัปโหลดคลิป</span>
              </button>
            )}
          </div>
        </div>

        {/* Horizontal Unit Filter Strip (YouTube Chips Bar) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 border-t border-slate-100">
          <button
            type="button"
            onClick={() => {
              setUnitFilter('all');
              if (activeVideo) setActiveVideoId(null);
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              unitFilter === 'all'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            ทุกหน่วยการเรียนรู้
          </button>
          <button
            type="button"
            onClick={() => {
              setUnitFilter('general');
              if (activeVideo) setActiveVideoId(null);
            }}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              unitFilter === 'general'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            ทั่วไป / รวมทุกบท
          </button>
          {TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setUnitFilter(t.id);
                if (activeVideo) setActiveVideoId(null);
              }}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                unitFilter === t.id
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              บทที่ {t.number}: {t.title}
            </button>
          ))}
        </div>
      </div>

      {/* WATCH VIEW (YouTube 2-Column Theater + Up Next Playlist) */}
      {activeVideo ? (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setActiveVideoId(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 hover:text-indigo-600 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>ย้อนกลับไปหน้ารายการวิดีโอ</span>
            </button>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {activeVideo.topicTitle}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Main Player & Metadata Column */}
            <div className="lg:col-span-8 space-y-4">
              <div className="w-full aspect-video bg-black rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
                {activeVideo.sourceType === 'youtube' && activeVideo.youtubeId ? (
                  <iframe
                    key={activeVideo.youtubeId}
                    src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
                    title={activeVideo.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                ) : (
                  <video
                    key={activeVideo.id}
                    src={activeVideo.videoUrl}
                    controls
                    autoPlay
                    className="w-full h-full"
                  />
                )}
              </div>

              {/* Title + Channel Strip */}
              <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
                <div className="space-y-1.5">
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 font-display leading-snug">
                    {activeVideo.title}
                  </h2>
                  <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
                    <span>{activeVideo.isTeacherUpload ? 'อัปโหลดโดยอาจารย์' : 'สื่อวิดีโอประจำหลักสูตร'}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeVideo.tag}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeVideo.topicTitle}</span>
                    {activeVideo.createdAt && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{formatShortDate(activeVideo.createdAt)}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Channel Profile Row + Actions */}
                <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm shrink-0 ${
                        activeVideo.isTeacherUpload ? 'bg-indigo-600' : 'bg-red-600'
                      }`}
                    >
                      {activeVideo.channelInitial}
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        {activeVideo.channelName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {activeVideo.isTeacherUpload
                          ? 'อาจารย์ผู้สอนคณิตศาสตร์พื้นฐานอาชีพ'
                          : 'ช่องสื่อการสอนแนะนำ'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    {activeTopicObj && (
                      isRelatedTopicUnlocked ? (
                        <button
                          type="button"
                          onClick={() => onSelectTopic(activeTopicObj)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>เปิดบทเรียนบทที่ {activeTopicObj.number}</span>
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 text-slate-500 border border-slate-200 text-xs font-medium whitespace-nowrap">
                          <Lock className="w-3.5 h-3.5" />
                          <span>บทที่ {activeTopicObj.number} ยังล็อคแบบทดสอบ</span>
                        </span>
                      )
                    )}

                    {activeVideo.sourceType === 'youtube' && activeVideo.youtubeId ? (
                      <a
                        href={`https://www.youtube.com/watch?v=${activeVideo.youtubeId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>เปิดดูในหน้าต่างใหม่</span>
                      </a>
                    ) : activeVideo.sourceType === 'file' ? (
                      <a
                        href={activeVideo.videoUrl}
                        download
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>ดาวน์โหลดคลิป</span>
                      </a>
                    ) : (
                      <a
                        href={activeVideo.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>เปิดลิงก์ต้นฉบับ</span>
                      </a>
                    )}
                  </div>
                </div>

                {/* Expandable Description Box */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-700">
                    <span>รายละเอียดคลิปวิดีโอ</span>
                    {activeVideo.duration && (
                      <span className="font-mono tabular-nums text-slate-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {activeVideo.duration}
                      </span>
                    )}
                  </div>
                  <p
                    className={`text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line ${
                      isDescExpanded ? '' : 'line-clamp-3'
                    }`}
                  >
                    {activeVideo.description}
                  </p>
                  {activeVideo.description.length > 140 && (
                    <button
                      type="button"
                      onClick={() => setIsDescExpanded((v) => !v)}
                      className="text-xs font-bold text-indigo-600 hover:text-indigo-800 inline-flex items-center gap-1 cursor-pointer"
                    >
                      {isDescExpanded ? (
                        <>
                          <span>ย่อรายละเอียด</span>
                          <ChevronUp className="w-3.5 h-3.5" />
                        </>
                      ) : (
                        <>
                          <span>อ่านเพิ่มเติม</span>
                          <ChevronDown className="w-3.5 h-3.5" />
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Right Sidebar: Up Next Playlist Queue */}
            <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <ListVideo className="w-4 h-4 text-indigo-600" />
                  <span>คลิปถัดไป (Up Next)</span>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {upNextQueue.length} คลิป
                </span>
              </div>

              <div className="space-y-2.5 max-h-[720px] overflow-y-auto pr-1">
                {upNextQueue.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleOpenWatch(item.id)}
                    className="group w-full flex items-start gap-3 p-2 rounded-xl hover:bg-slate-50 transition-colors text-left cursor-pointer"
                  >
                    <div className="w-36 sm:w-40 shrink-0">
                      <VideoThumbnail item={item} compact />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 line-clamp-2 leading-snug">
                        {item.title}
                      </h4>
                      <div className="text-[11px] text-slate-600 truncate">
                        {item.channelName}
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {item.topicNumber ? `บทที่ ${item.topicNumber}` : 'ทั่วไป'} ·{' '}
                        {item.isTeacherUpload ? 'คลิปจากอาจารย์' : 'สื่อบทเรียน'}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </aside>
          </div>
        </div>
      ) : (
        /* FEED GRID VIEW (YouTube Home Grid) */
        <div>
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="space-y-3 animate-pulse">
                  <div className="w-full aspect-video rounded-xl bg-slate-200" />
                  <div className="flex gap-3">
                    <div className="w-9 h-9 rounded-full bg-slate-200 shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 bg-slate-200 rounded w-5/6" />
                      <div className="h-3 bg-slate-200 rounded w-1/2" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredCatalog.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
                <Video className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-slate-900">
                  {catalog.length === 0
                    ? 'ยังไม่มีคลิปวิดีโอที่อาจารย์อัปโหลดในระบบ'
                    : 'ไม่พบคลิปวิดีโอที่ตรงกับเงื่อนไขการค้นหา'}
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  {catalog.length === 0
                    ? isTeacher
                      ? 'คุณครูสามารถอัปโหลดคลิปการสอนใหม่ได้ที่หน้าสตูดิโออัปโหลดคลิป เพื่อให้นักเรียนเปิดรับชมได้ทันที'
                      : 'เมื่ออาจารย์อัปโหลดคลิปการสอนเข้ามาในระบบ คลิปทั้งหมดจะแสดงให้นักเรียนรับชมได้ที่หน้านี้ทันที'
                    : 'ลองเปลี่ยนคำค้นหา หรือล้างตัวกรองบทเรียนเพื่อแสดงคลิปจากอาจารย์ทั้งหมด'}
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 pt-2">
                {catalog.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setUnitFilter('all');
                    }}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                  >
                    แสดงวิดีโอทั้งหมด ({catalog.length})
                  </button>
                )}
                {isTeacher && onOpenStudio && (
                  <button
                    type="button"
                    onClick={onOpenStudio}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>ไปหน้าสตูดิโออัปโหลดคลิป</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>
                  แสดง <strong className="font-mono tabular-nums text-slate-800">{filteredCatalog.length}</strong> วิดีโอ
                </span>
                <span>คลิกที่วิดีโอใดก็ได้เพื่อเปิดรับชมแบบเต็มจอพร้อมเพลย์ลิสต์</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-7">
                {filteredCatalog.map((item) => (
                  <button
                    key={item.id}
                    id={`video-hub-card-${item.id}`}
                    type="button"
                    onClick={() => handleOpenWatch(item.id)}
                    className="group text-left flex flex-col gap-3 cursor-pointer focus:outline-none"
                  >
                    <VideoThumbnail item={item} />

                    <div className="flex items-start gap-3 px-0.5">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-white text-xs shrink-0 mt-0.5 ${
                          item.isTeacherUpload ? 'bg-indigo-600' : 'bg-red-600'
                        }`}
                      >
                        {item.channelInitial}
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 line-clamp-2 leading-snug transition-colors">
                          {item.title}
                        </h3>
                        <div className="text-xs text-slate-600 truncate flex items-center gap-1">
                          {item.sourceType === 'youtube' ? (
                            <Video className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                          ) : (
                            <FileVideo className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                          )}
                          <span className="truncate">{item.channelName}</span>
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {item.topicNumber ? `บทที่ ${item.topicNumber}` : 'ทั่วไป'} ·{' '}
                          {item.isTeacherUpload ? 'คลิปจากอาจารย์' : 'สื่อบทเรียน'} · {item.tag}
                        </div>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

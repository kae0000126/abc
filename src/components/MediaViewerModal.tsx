import React, { useState } from 'react';
import { TEACHING_MEDIA_GALLERY, TeachingMediaItem } from '../data/mediaData';
import { X, ChevronLeft, ChevronRight, Sparkles, BookOpen, Layers, Target, CheckCircle, ZoomIn, ZoomOut, Download, ArrowLeft } from 'lucide-react';

interface MediaViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMediaId?: string;
  onSelectTopic?: (topicId: string) => void;
}

export const MediaViewerModal: React.FC<MediaViewerModalProps> = ({
  isOpen,
  onClose,
  initialMediaId,
  onSelectTopic
}) => {
  const [currentIndex, setCurrentIndex] = useState(() => {
    if (!initialMediaId) return 0;
    const found = TEACHING_MEDIA_GALLERY.findIndex(m => m.id === initialMediaId || m.imageUrl === initialMediaId);
    return found !== -1 ? found : 0;
  });

  const [isZoomed, setIsZoomed] = useState(false);

  // Update current index if initialMediaId changes
  React.useEffect(() => {
    if (initialMediaId) {
      const found = TEACHING_MEDIA_GALLERY.findIndex(m => m.id === initialMediaId || m.imageUrl === initialMediaId);
      if (found !== -1) {
        setCurrentIndex(found);
      }
    }
  }, [initialMediaId]);

  if (!isOpen) return null;

  const currentMedia = TEACHING_MEDIA_GALLERY[currentIndex];

  const handlePrev = () => {
    setIsZoomed(false);
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : TEACHING_MEDIA_GALLERY.length - 1));
  };

  const handleNext = () => {
    setIsZoomed(false);
    setCurrentIndex((prev) => (prev < TEACHING_MEDIA_GALLERY.length - 1 ? prev + 1 : 0));
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fade-in">
      <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto flex flex-col max-h-[92vh] transition-colors">
        {/* Top Header */}
        <div className="p-4 sm:p-5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-400 flex items-center justify-center font-bold shrink-0">
              <Sparkles className="w-5 h-5 text-amber-400"/>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-indigo-400 uppercase tracking-wider">
                  คลังภาพประกอบสื่อการสอน 3 มิติ
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                  {currentIndex + 1} / {TEACHING_MEDIA_GALLERY.length}
                </span>
              </div>
              <h3 className="text-sm sm:text-base font-bold text-white truncate">
                {currentMedia.title}
              </h3>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsZoomed(!isZoomed)}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              title={isZoomed ? "ย่อขนาดภาพ": "ขยายภาพเต็ม"}
            >
              {isZoomed ? <ZoomOut className="w-4 h-4"/> : <ZoomIn className="w-4 h-4"/>}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label="ปิดหน้าต่าง"
            >
              <X className="w-5 h-5"/>
            </button>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1">
          {/* Main Illustration Display Area */}
          <div className="relative rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 shadow-inner group">
            <div className={`w-full flex items-center justify-center transition-all duration-300 ${isZoomed ? 'scale-105 cursor-zoom-out': 'cursor-zoom-in'}`}
              onClick={() => setIsZoomed(!isZoomed)}
            >
              <img
                src={currentMedia.imageUrl}
                alt={currentMedia.title}
                referrerPolicy="no-referrer"
                className="w-full h-auto max-h-[360px] sm:max-h-[420px] object-cover sm:object-contain rounded-xl"
              />
            </div>

            {/* Navigation Arrows */}
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); handlePrev(); }}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-900/80 hover:bg-indigo-600 text-white flex items-center justify-center backdrop-blur-sm border border-white/20 shadow-lg transition-all cursor-pointer opacity-80 hover:opacity-100"
              aria-label="ภาพก่อนหน้า"
            >
              <ChevronLeft className="w-5 h-5"/>
            </button>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); handleNext(); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-slate-900/80 hover:bg-indigo-600 text-white flex items-center justify-center backdrop-blur-sm border border-white/20 shadow-lg transition-all cursor-pointer opacity-80 hover:opacity-100"
              aria-label="ภาพถัดไป"
            >
              <ChevronRight className="w-5 h-5"/>
            </button>

            {/* Bottom Caption Overlay */}
            <div className="p-3 bg-slate-900/90 border-t border-slate-800/80 text-xs text-slate-300 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400 shrink-0"/>
              <span className="font-medium text-slate-200">{currentMedia.caption}</span>
            </div>
          </div>

          {/* Quick Thumbnails Ribbon */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-1 no-scrollbar">
            {TEACHING_MEDIA_GALLERY.map((media, idx) => {
              const isSelected = idx === currentIndex;
              return (
                <button
                  key={media.id}
                  type="button"
                  onClick={() => { setIsZoomed(false); setCurrentIndex(idx); }}
                  className={`relative rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer w-24 h-16 sm:w-28 sm:h-18 ${
                    isSelected
                      ? 'border-indigo-600 ring-2 ring-indigo-300 scale-105'
                      : 'border-slate-200 opacity-65 hover:opacity-100'
                  }`}
                >
                  <img
                    src={media.imageUrl}
                    alt={media.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex items-end p-1">
                    <span className="text-[9px] font-bold text-white truncate leading-none">
                      #{idx + 1} {media.category}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Instructional Context & Vocational Applications */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left: Vocational Context & Real-world Trade Application */}
            <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/70 border border-indigo-100 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-700">
                <Layers className="w-4 h-4"/>
                <span>การประยุกต์ใช้ในสายงานอาชีพ (Vocational Context)</span>
              </div>
              <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                {currentMedia.vocationalContext}
              </p>
              <div className="pt-2 text-xs text-indigo-600 font-medium">
                หลักสูตรเป้าหมาย: <span className="font-semibold text-slate-900">{currentMedia.curriculumTopic}</span>
              </div>

              {/* Formula Highlights in Illustration */}
              {currentMedia.formulaHighlights && currentMedia.formulaHighlights.length > 0 && (
                <div className="pt-2 border-t border-indigo-100 space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                    สูตรและหลักการคำนวณที่ปรากฏในภาพ:
                  </div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {currentMedia.formulaHighlights.map((formula, fIdx) => (
                      <span
                        key={fIdx}
                        className="px-2 py-0.5 rounded-md bg-white border border-indigo-200 text-indigo-800 font-mono-math text-xs font-bold shadow-2xs"
                      >
                        {formula}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right: Key Concepts & Activities */}
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  <Target className="w-4 h-4 text-emerald-500"/>
                  <span>สาระและมโนทัศน์สำคัญ (Key Concepts)</span>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-600">
                  {currentMedia.keyConcepts.map((concept, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5"/>
                      <span>{concept}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 border-t border-slate-200">
                <div className="text-[11px] font-bold text-slate-500 mb-1">
                  💡 กิจกรรมเสนอแนะในการจัดการเรียนรู้:
                </div>
                <ul className="space-y-1 text-xs text-slate-600 list-disc list-inside">
                  {currentMedia.suggestedActivities.map((act, i) => (
                    <li key={i}>{act}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="p-4 bg-slate-100 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
          <div className="text-xs text-slate-500 hidden sm:block">
            สื่อการสอนชุดนี้สร้างขึ้นเพื่อส่งเสริมทักษะความคิดคำนวณและการเห็นภาพเชิงประยุกต์
          </div>

          <div className="flex items-center gap-2 ml-auto flex-wrap justify-end">
            {currentMedia.targetTopicId && onSelectTopic && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSelectTopic(currentMedia.targetTopicId!);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5"/>
                <span>เข้าสู่บทเรียนนี้</span>
              </button>
            )}

            <button
              type="button"
              onClick={handlePrev}
              className="px-3 py-1.5 rounded-xl border border-slate-300 hover:bg-white text-xs font-semibold text-slate-700 transition-colors cursor-pointer flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4"/>
              <span>ก่อนหน้า</span>
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="px-3 py-1.5 rounded-xl border border-slate-300 hover:bg-white text-xs font-semibold text-slate-700 transition-colors cursor-pointer flex items-center gap-1"
            >
              <span>ถัดไป</span>
              <ChevronRight className="w-4 h-4"/>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-bold transition-colors cursor-pointer shadow-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5"/>
              <span>ย้อนกลับ</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

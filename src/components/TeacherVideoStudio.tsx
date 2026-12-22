import React, { useState, useRef, useEffect } from 'react';
import { TOPICS } from '../data/topicsData';
import { useAuth } from '../context/AuthContext';
import { useVideos } from '../context/VideoContext';
import { UploadedVideoClip } from '../types';
import {
  ArrowLeft,
  Upload,
  Link as LinkIcon,
  FileVideo,
  Play,
  Trash2,
  Download,
  CheckCircle2,
  AlertCircle,
  Clock,
  Tag,
  User as UserIcon,
  Search,
  ShieldAlert,
  Film,
  X,
  ExternalLink
} from 'lucide-react';

interface TeacherVideoStudioProps {
  defaultTopicId?: string;
  onBackHome: () => void;
  onOpenVideoHub: (videoId?: string) => void;
}

const TAG_OPTIONS = [
  'คลิปสอนเนื้อหา',
  'เฉลยแบบฝึกหัด',
  'เทคนิคคิดลัด',
  'ประยุกต์งานช่าง',
  'ทบทวนก่อนสอบ',
];

function formatFileSize(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDurationSeconds(sec: number): string {
  if (!isFinite(sec) || sec <= 0) return '';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function extractYoutubeIdClient(url: string): string | null {
  const trimmed = url.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];
  for (const p of patterns) {
    const match = trimmed.match(p);
    if (match && match[1]) return match[1];
  }
  return null;
}

export const TeacherVideoStudio: React.FC<TeacherVideoStudioProps> = ({
  defaultTopicId,
  onBackHome,
  onOpenVideoHub,
}) => {
  const { user, isTeacher } = useAuth();
  const { videos, uploadFileVideo, addLinkVideo, deleteVideo } = useVideos();

  const [uploadSource, setUploadSource] = useState<'file' | 'link'>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [detectedDuration, setDetectedDuration] = useState<string>('');
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [title, setTitle] = useState('');
  const [topicId, setTopicId] = useState<string>(defaultTopicId || TOPICS[0].id);
  const [tag, setTag] = useState<string>(TAG_OPTIONS[0]);
  const [uploaderName, setUploaderName] = useState<string>(user?.name || 'อาจารย์ผู้สอน');
  const [description, setDescription] = useState('');

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [filterTopic, setFilterTopic] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [previewClip, setPreviewClip] = useState<UploadedVideoClip | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isFetchingYoutubeInfo, setIsFetchingYoutubeInfo] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const detectedYoutubeId = uploadSource === 'link' ? extractYoutubeIdClient(videoUrlInput) : null;

  const lookupYoutubeInfo = async (rawUrl: string, forceFillTitle = false) => {
    const ytId = extractYoutubeIdClient(rawUrl);
    if (!ytId) return;
    try {
      setIsFetchingYoutubeInfo(true);
      const res = await fetch(`/api/videos/youtube-info?url=${encodeURIComponent(rawUrl.trim())}`);
      if (!res.ok) return;
      const data = await res.json();
      if (data?.success && data.title) {
        if (forceFillTitle || !title.trim()) {
          setTitle(data.title);
        }
        if (data.authorName && (!uploaderName.trim() || uploaderName === user?.name || uploaderName === 'อาจารย์ผู้สอน')) {
          setUploaderName(data.authorName);
        }
      }
    } catch {
      // ignore optional lookup errors
    } finally {
      setIsFetchingYoutubeInfo(false);
    }
  };

  useEffect(() => {
    if (defaultTopicId) {
      setTopicId(defaultTopicId);
    }
  }, [defaultTopicId]);

  useEffect(() => {
    if (user?.name) {
      setUploaderName(user.name);
    }
  }, [user?.name]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Strict Teacher-Only Page Guard
  if (!isTeacher) {
    return (
      <div className="max-w-lg mx-auto py-16 px-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-200 text-red-600 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-lg font-bold text-slate-900 font-display">
              หน้านี้จำกัดสิทธิ์เฉพาะบัญชีอาจารย์เท่านั้น
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              บัญชีนักเรียนสามารถเปิดรับชมคลิปวิดีโอทั้งหมดที่อาจารย์อัปโหลดได้ที่หน้าคลังวิดีโอการสอน
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => onOpenVideoHub()}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
            >
              ไปหน้าคลังวิดีโอการสอน
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>ย้อนกลับ</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleSelectFile = (file: File | undefined | null) => {
    if (!file) return;
    setErrorMsg(null);
    setSuccessMsg(null);

    const allowedExts = ['.mp4', '.webm', '.mov', '.m4v', '.avi', '.mkv', '.ogv'];
    const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    if (!file.type.startsWith('video/') && !allowedExts.includes(ext)) {
      setErrorMsg('กรุณาเลือกไฟล์วิดีโอเท่านั้น (.mp4, .webm, .mov, .m4v, .mkv, .avi)');
      return;
    }

    if (file.size > 150 * 1024 * 1024) {
      setErrorMsg('ขนาดไฟล์วิดีโอต้องไม่เกิน 150 MB');
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const objUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(objUrl);
    setDetectedDuration('');

    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleSelectFile(e.dataTransfer.files?.[0]);
  };

  const resetForm = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(null);
    setPreviewUrl(null);
    setDetectedDuration('');
    setVideoUrlInput('');
    setTitle('');
    setDescription('');
    setUploadProgress(0);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (uploadSource === 'file') {
      if (!selectedFile) {
        setErrorMsg('กรุณาเลือกไฟล์วิดีโอที่ต้องการอัปโหลด');
        return;
      }

      setIsUploading(true);
      setUploadProgress(0);

      const res = await uploadFileVideo({
        file: selectedFile,
        title: title.trim() || selectedFile.name.replace(/\.[^/.]+$/, ''),
        topicId,
        description: description.trim(),
        uploaderName: uploaderName.trim() || user?.name || 'อาจารย์ผู้สอน',
        tag,
        duration: detectedDuration,
        onProgress: (pct) => setUploadProgress(pct),
      });

      setIsUploading(false);

      if (res.success && res.video) {
        setSuccessMsg(`อัปโหลดคลิป "${res.video.title}" สำเร็จแล้ว นักเรียนสามารถเปิดดูในคลังวิดีโอได้ทันที`);
        setPreviewClip(res.video);
        resetForm();
      } else {
        setErrorMsg(res.error || 'เกิดข้อผิดพลาดในการอัปโหลดคลิป');
      }
    } else {
      if (!videoUrlInput.trim()) {
        setErrorMsg('กรุณาวางลิงก์วิดีโอหรือ URL วิดีโอ');
        return;
      }

      setIsUploading(true);
      const res = await addLinkVideo({
        videoUrl: videoUrlInput.trim(),
        title: title.trim(),
        topicId,
        description: description.trim(),
        uploaderName: uploaderName.trim() || user?.name || 'อาจารย์ผู้สอน',
        tag,
      });
      setIsUploading(false);

      if (res.success && res.video) {
        setSuccessMsg(`เพิ่มคลิป "${res.video.title}" เข้าสู่คลังวิดีโอสำเร็จแล้ว`);
        setPreviewClip(res.video);
        resetForm();
      } else {
        setErrorMsg(res.error || 'ไม่สามารถเพิ่มลิงก์คลิปได้');
      }
    }
  };

  const handleDelete = async (id: string) => {
    setIsDeleting(true);
    const res = await deleteVideo(id);
    setIsDeleting(false);
    setConfirmDeleteId(null);
    if (res.success) {
      if (previewClip?.id === id) setPreviewClip(null);
    } else {
      setErrorMsg(res.error || 'ไม่สามารถลบคลิปได้');
    }
  };

  const getTopicLabel = (tId: string) => {
    if (tId === 'general') return 'ทั่วไป / รวมทุกบทเรียน';
    const found = TOPICS.find((t) => t.id === tId);
    return found ? `บทที่ ${found.number}: ${found.title}` : tId;
  };

  const filteredVideos = videos.filter((v) => {
    if (filterTopic !== 'all' && v.topicId !== filterTopic) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      return `${v.title} ${v.description} ${v.tag} ${v.uploaderName}`.toLowerCase().includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-4 sm:space-y-6 pb-16">
      {/* Studio Top Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 min-w-0">
          <div className="flex items-center justify-between gap-2 sm:contents">
            <button
              id="btn-studio-back"
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
              title="ย้อนกลับหน้าก่อนหน้า"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>ย้อนกลับ</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenVideoHub()}
              className="sm:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
            >
              <Film className="w-3.5 h-3.5 text-red-600" />
              <span>คลังวิดีโอ</span>
            </button>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base sm:text-xl font-bold text-slate-900 font-display">
                สตูดิโออัปโหลดและจัดการคลิปวิดีโอ
              </h1>
              <span className="text-[11px] sm:text-xs font-mono tabular-nums font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded-md whitespace-nowrap">
                ทั้งหมด {videos.length} คลิป
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5 leading-relaxed">
              เฉพาะอาจารย์ · อัปโหลดไฟล์วิดีโอหรือแนบลิงก์วิดีโอเพื่อเผยแพร่ให้นักเรียนรับชม
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onOpenVideoHub()}
          className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Film className="w-4 h-4 text-red-600" />
          <span>เปิดดูหน้าคลังวิดีโอ (มุมมองนักเรียน)</span>
        </button>
      </div>

      {/* Status Alerts */}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
          <button
            type="button"
            onClick={() => onOpenVideoHub(previewClip?.id)}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0 cursor-pointer whitespace-nowrap"
          >
            ดูคลิปนี้ในหน้าคลังวิดีโอ →
          </button>
        </div>
      )}

      {/* Main 2-Column Studio Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Upload & Link Form */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900 font-display">
              เพิ่มคลิปวิดีโอการสอนใหม่
            </h2>
            <p className="text-xs text-slate-500">
              เลือกอัปโหลดไฟล์จากเครื่อง หรือแนบลิงก์วิดีโอ / URL วิดีโอ
            </p>
          </div>

          {/* Source Switcher */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200">
            <button
              type="button"
              onClick={() => {
                setUploadSource('file');
                setErrorMsg(null);
              }}
              className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                uploadSource === 'file'
                  ? 'bg-white text-indigo-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileVideo className="w-4 h-4" />
              <span>อัปโหลดไฟล์วิดีโอ</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setUploadSource('link');
                setErrorMsg(null);
              }}
              className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                uploadSource === 'link'
                  ? 'bg-white text-indigo-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LinkIcon className="w-4 h-4" />
              <span>แนบลิงก์วิดีโอ</span>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {uploadSource === 'file' ? (
              <div className="space-y-3">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center transition-colors cursor-pointer ${
                    isDragging
                      ? 'border-indigo-500 bg-indigo-50'
                      : selectedFile
                      ? 'border-emerald-400 bg-emerald-50/40'
                      : 'border-slate-300 bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50/30'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    id="studio-input-video-file"
                    type="file"
                    accept="video/*,.mp4,.webm,.mov,.m4v,.mkv,.avi"
                    onChange={(e) => handleSelectFile(e.target.files?.[0])}
                    className="hidden"
                  />

                  {selectedFile ? (
                    <div className="space-y-1.5">
                      <FileVideo className="w-8 h-8 text-emerald-600 mx-auto" />
                      <div className="font-bold text-sm text-slate-900 break-all">
                        {selectedFile.name}
                      </div>
                      <div className="text-xs text-slate-600 font-mono tabular-nums">
                        {formatFileSize(selectedFile.size)}
                        {detectedDuration ? ` · ความยาว ${detectedDuration}` : ''}
                      </div>
                      <div className="text-xs text-indigo-600 font-semibold underline pt-1">
                        คลิกเพื่อเปลี่ยนไฟล์อื่น
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <Upload className="w-8 h-8 text-indigo-600 mx-auto" />
                      <div className="text-sm font-bold text-slate-800">
                        คลิกเลือกไฟล์ หรือลากวิดีโอมาวางที่นี่
                      </div>
                      <p className="text-xs text-slate-500">
                        รองรับ .mp4, .webm, .mov, .mkv (สูงสุด 150 MB)
                      </p>
                    </div>
                  )}
                </div>

                {previewUrl && (
                  <div className="rounded-xl overflow-hidden bg-black border border-slate-200">
                    <video
                      src={previewUrl}
                      controls
                      onLoadedMetadata={(e) => {
                        const dur = formatDurationSeconds(e.currentTarget.duration);
                        if (dur) setDetectedDuration(dur);
                      }}
                      className="w-full max-h-48 mx-auto"
                    />
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    ลิงก์วิดีโอ หรือ URL ไฟล์วิดีโอ <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <LinkIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="studio-input-video-url"
                      type="url"
                      value={videoUrlInput}
                      onChange={(e) => {
                        const val = e.target.value;
                        setVideoUrlInput(val);
                        if (extractYoutubeIdClient(val) && !title.trim()) {
                          void lookupYoutubeInfo(val, false);
                        }
                      }}
                      placeholder="วางลิงก์วิดีโอ หรือ URL ไฟล์วิดีโอ (.mp4)..."
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
                      required={uploadSource === 'link'}
                    />
                  </div>
                </div>

                {detectedYoutubeId && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
                    <div className="aspect-video w-full bg-black relative">
                      <img
                        src={`https://i.ytimg.com/vi/${detectedYoutubeId}/hqdefault.jpg`}
                        alt="ตัวอย่างคลิปวิดีโอ"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 left-2 px-2 py-1 rounded-md bg-indigo-600 text-white text-[11px] font-bold inline-flex items-center gap-1">
                        <LinkIcon className="w-3.5 h-3.5" />
                        <span>ตรวจพบลิงก์วิดีโอพร้อมใช้งาน</span>
                      </div>
                    </div>
                    <div className="px-3 py-2 flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-600">
                        {isFetchingYoutubeInfo ? 'กำลังดึงข้อมูลชื่อคลิปอัตโนมัติ...' : 'พร้อมบันทึกเข้าสู่คลังวิดีโอ'}
                      </span>
                      <button
                        type="button"
                        onClick={() => void lookupYoutubeInfo(videoUrlInput, true)}
                        disabled={isFetchingYoutubeInfo}
                        className="text-indigo-600 hover:text-indigo-800 font-semibold cursor-pointer disabled:opacity-50"
                      >
                        ดึงชื่อคลิปอัตโนมัติ
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                ชื่อคลิปวิดีโอ <span className="text-red-500">*</span>
              </label>
              <input
                id="studio-input-video-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="เช่น เทคนิคแก้สมการเชิงเส้น 2 ขั้นตอน"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  เชื่อมโยงกับบทเรียน
                </label>
                <select
                  id="studio-select-topic"
                  value={topicId}
                  onChange={(e) => setTopicId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
                >
                  {TOPICS.map((t) => (
                    <option key={t.id} value={t.id}>
                      บทที่ {t.number}: {t.title}
                    </option>
                  ))}
                  <option value="general">ทั่วไป / รวมทุกบทเรียน</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  หมวดหมู่คลิป
                </label>
                <select
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
                >
                  {TAG_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                ชื่อผู้สอน / ช่องผู้สอน
              </label>
              <input
                type="text"
                value={uploaderName}
                onChange={(e) => setUploaderName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                คำอธิบายประกอบคลิป
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="อธิบายสาระสำคัญหรือสูตรที่ใช้ในคลิปนี้..."
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white resize-none"
              />
            </div>

            {isUploading && (
              <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200 space-y-2">
                <div className="flex items-center justify-between text-xs font-bold text-indigo-800">
                  <span>กำลังอัปโหลดคลิปขึ้นเซิร์ฟเวอร์...</span>
                  <span className="font-mono tabular-nums">{uploadProgress}%</span>
                </div>
                <div className="w-full h-2 bg-indigo-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 transition-all duration-200"
                    style={{ width: `${uploadSource === 'file' ? uploadProgress : 85}%` }}
                  />
                </div>
              </div>
            )}

            <button
              id="btn-studio-submit-upload"
              type="submit"
              disabled={isUploading}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Upload className="w-4 h-4" />
              <span>
                {isUploading
                  ? 'กำลังบันทึกคลิป...'
                  : uploadSource === 'file'
                  ? 'เผยแพร่คลิปวิดีโอ'
                  : 'บันทึกลิงก์เข้าสู่คลังวิดีโอ'}
              </span>
            </button>
          </form>
        </section>

        {/* Right: Uploaded Video Management List */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-base font-bold text-slate-900 font-display">
                รายการคลิปที่อาจารย์อัปโหลด ({filteredVideos.length})
              </h2>
              <p className="text-xs text-slate-500">
                จัดการ เปิดตรวจ หรือลบคลิปออกจากระบบได้จากรายการด้านล่าง
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="ค้นหาคลิป..."
                  className="bg-slate-50 border border-slate-300 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 w-44"
                />
              </div>

              <select
                value={filterTopic}
                onChange={(e) => setFilterTopic(e.target.value)}
                className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500"
              >
                <option value="all">ทุกบท ({videos.length})</option>
                {TOPICS.map((t) => (
                  <option key={t.id} value={t.id}>
                    บทที่ {t.number} ({videos.filter((v) => v.topicId === t.id).length})
                  </option>
                ))}
                <option value="general">
                  ทั่วไป ({videos.filter((v) => v.topicId === 'general').length})
                </option>
              </select>
            </div>
          </div>

          {/* Inline Teacher Preview Player */}
          {previewClip && (
            <div className="rounded-xl overflow-hidden border border-slate-200 bg-slate-900 text-white">
              <div className="px-4 py-2.5 bg-slate-800 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{previewClip.title}</div>
                  <div className="text-[11px] text-slate-300 truncate">
                    {getTopicLabel(previewClip.topicId)}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenVideoHub(previewClip.id)}
                    className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>ดูในหน้าคลังวิดีโอ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewClip(null)}
                    className="p-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 cursor-pointer"
                    aria-label="ปิดตัวเล่น"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="aspect-video w-full bg-black">
                {previewClip.sourceType === 'youtube' && previewClip.youtubeId ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${previewClip.youtubeId}?rel=0&modestbranding=1`}
                    title={previewClip.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                ) : (
                  <video
                    key={previewClip.id}
                    src={previewClip.videoUrl}
                    controls
                    autoPlay
                    className="w-full h-full"
                  />
                )}
              </div>
            </div>
          )}

          {/* Clips List */}
          {filteredVideos.length === 0 ? (
            <div className="py-12 px-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center space-y-2">
              <Film className="w-8 h-8 text-slate-400 mx-auto" />
              <div className="text-sm font-bold text-slate-800">
                ยังไม่มีคลิปวิดีโอในตัวกรองนี้
              </div>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                อัปโหลดไฟล์วิดีโอหรือแนบลิงก์จากแบบฟอร์มด้านซ้ายเพื่อให้นักเรียนเปิดดูได้ทันที
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {filteredVideos.map((clip) => {
                const isPreviewing = previewClip?.id === clip.id;
                return (
                  <div
                    key={clip.id}
                    className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                      isPreviewing ? 'bg-indigo-50/50' : 'bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-2 text-[11px] text-slate-500">
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
                          {clip.sourceType === 'youtube' ? (
                            <LinkIcon className="w-3.5 h-3.5 text-indigo-600" />
                          ) : (
                            <FileVideo className="w-3.5 h-3.5 text-indigo-600" />
                          )}
                          <span>{clip.tag}</span>
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{getTopicLabel(clip.topicId)}</span>
                      </div>

                      <h3 className="text-sm font-bold text-slate-900 truncate">
                        {clip.title}
                      </h3>

                      {clip.description && (
                        <p className="text-xs text-slate-600 line-clamp-1">
                          {clip.description}
                        </p>
                      )}

                      <div className="flex items-center gap-3 text-[11px] text-slate-500 font-mono tabular-nums pt-0.5">
                        <span className="font-sans flex items-center gap-1">
                          <UserIcon className="w-3 h-3" />
                          {clip.uploaderName}
                        </span>
                        {clip.duration && (
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {clip.duration}
                          </span>
                        )}
                        {clip.fileSize && (
                          <span className="flex items-center gap-1">
                            <Tag className="w-3 h-3" />
                            {formatFileSize(clip.fileSize)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setPreviewClip(clip)}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Play className="w-3 h-3 fill-current" />
                        <span>{isPreviewing ? 'กำลังเล่น' : 'เปิดดู'}</span>
                      </button>

                      {clip.sourceType === 'file' && (
                        <a
                          href={clip.videoUrl}
                          download={clip.fileName || `${clip.title}.mp4`}
                          className="p-2 rounded-xl border border-slate-200 bg-white hover:border-indigo-300 text-slate-600 hover:text-indigo-600 transition-colors"
                          title="ดาวน์โหลดไฟล์"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      )}

                      {confirmDeleteId === clip.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => handleDelete(clip.id)}
                            className="px-2.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold cursor-pointer"
                          >
                            ยืนยันลบ
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1.5 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-[11px] font-semibold cursor-pointer"
                          >
                            ยกเลิก
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(clip.id)}
                          className="p-2 rounded-xl border border-slate-200 bg-white hover:border-red-300 text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
                          title="ลบคลิปนี้"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

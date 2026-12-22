import React, { useState, useEffect, useRef } from 'react';
import { TOPICS } from '../data/topicsData';
import { useAuth } from '../context/AuthContext';
import { useVideos } from '../context/VideoContext';
import { UploadedVideoClip } from '../types';
import {
  X,
  Upload,
  Video,
  Link as LinkIcon,
  Play,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Film,
  FileVideo,
  User,
  Clock,
  Tag,
  Download,
  FolderOpen,
  Plus
} from 'lucide-react';

interface VideoUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTopicId?: string;
  initialTab?: 'upload' | 'library';
}

const TAG_OPTIONS = [
  'คลิปสอนเนื้อหา',
  'เฉลยแบบฝึกหัด',
  'เทคนิคคิดลัด',
  'ประยุกต์งานช่าง',
  'ผลงานนักเรียน',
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

export const VideoUploadModal: React.FC<VideoUploadModalProps> = ({
  isOpen,
  onClose,
  defaultTopicId,
  initialTab = 'upload',
}) => {
  const { user, isTeacher } = useAuth();
  const { videos, uploadFileVideo, addLinkVideo, deleteVideo } = useVideos();

  const [activeTab, setActiveTab] = useState<'upload' | 'library'>(isTeacher ? initialTab : 'library');
  const [uploadSource, setUploadSource] = useState<'file' | 'link'>('file');

  // Form states
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [detectedDuration, setDetectedDuration] = useState<string>('');
  const [videoUrlInput, setVideoUrlInput] = useState('');
  const [title, setTitle] = useState('');
  const [topicId, setTopicId] = useState<string>(defaultTopicId || TOPICS[0].id);
  const [tag, setTag] = useState<string>(TAG_OPTIONS[0]);
  const [uploaderName, setUploaderName] = useState<string>(user?.name || 'ผู้สอน');
  const [description, setDescription] = useState('');

  // Upload progress & status
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Library states
  const [filterTopic, setFilterTopic] = useState<string>('all');
  const [activePreviewClip, setActivePreviewClip] = useState<UploadedVideoClip | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(isTeacher ? initialTab : 'library');
      if (defaultTopicId) {
        setTopicId(defaultTopicId);
        setFilterTopic(defaultTopicId);
      } else {
        setFilterTopic('all');
      }
      if (user?.name) {
        setUploaderName(user.name);
      }
      setErrorMsg(null);
      setSuccessMsg(null);
    }
  }, [isOpen, defaultTopicId, initialTab, user?.name, isTeacher]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  if (!isOpen) return null;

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

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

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
    const file = e.dataTransfer.files?.[0];
    handleSelectFile(file);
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
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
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
        uploaderName: uploaderName.trim() || 'ผู้สอน',
        tag,
        duration: detectedDuration,
        onProgress: (pct) => setUploadProgress(pct),
      });

      setIsUploading(false);

      if (res.success && res.video) {
        setSuccessMsg(`อัปโหลดคลิป "${res.video.title}" สำเร็จเรียบร้อยแล้ว!`);
        setActivePreviewClip(res.video);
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
        uploaderName: uploaderName.trim() || 'ผู้สอน',
        tag,
      });
      setIsUploading(false);

      if (res.success && res.video) {
        setSuccessMsg(`เพิ่มคลิป "${res.video.title}" เข้าสู่บทเรียนสำเร็จแล้ว!`);
        setActivePreviewClip(res.video);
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
      if (activePreviewClip?.id === id) {
        setActivePreviewClip(null);
      }
    } else {
      setErrorMsg(res.error || 'ไม่สามารถลบคลิปได้');
    }
  };

  const getTopicLabel = (tId: string) => {
    if (tId === 'general') return 'ทั่วไป / รวมทุกบท';
    const found = TOPICS.find((t) => t.id === tId);
    return found ? `บทที่ ${found.number}: ${found.title}` : tId;
  };

  const filteredVideos =
    filterTopic === 'all' ? videos : videos.filter((v) => v.topicId === filterTopic);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/75 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white border border-slate-200 w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden my-auto flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-indigo-700 via-indigo-600 to-blue-600 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shadow-xs">
              <Film className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg font-display text-white leading-tight">
                {isTeacher ? 'ระบบอัปโหลดและคลังคลิปวิดีโอการสอน' : 'คลังคลิปวิดีโอการสอน'}
              </h3>
              <p className="text-xs text-indigo-100">
                {isTeacher
                  ? 'อัปโหลดไฟล์คลิปการสอน เฉลยโจทย์ หรือแนบลิงก์วิดีโอเข้าสู่บทเรียน ปวช.'
                  : 'เปิดรับชมคลิปวิดีโอการสอนเพิ่มเติมที่ครูผู้สอนอัปโหลดไว้ในแต่ละบทเรียน'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-white/80 hover:text-white hover:bg-white/15 rounded-xl transition-colors cursor-pointer"
            aria-label="ปิดหน้าต่าง"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main Tab Switcher */}
        <div className="px-5 pt-4 pb-2 bg-slate-50 border-b border-slate-200 flex gap-2 shrink-0">
          {isTeacher && (
            <button
              id="tab-video-upload"
              type="button"
              onClick={() => {
                setActiveTab('upload');
                setErrorMsg(null);
              }}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                activeTab === 'upload'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              <Upload className="w-4 h-4" />
              <span>อัปโหลดคลิปใหม่</span>
            </button>
          )}

          <button
            id="tab-video-library"
            type="button"
            onClick={() => {
              setActiveTab('library');
              setErrorMsg(null);
            }}
            className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
              activeTab === 'library'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <FolderOpen className="w-4 h-4" />
            <span>คลังคลิปที่อัปโหลด ({videos.length})</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5 bg-white">
          {errorMsg && (
            <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-emerald-900">{successMsg}</div>
                  <div className="text-xs text-emerald-700 mt-0.5">
                    คลิปนี้ถูกบันทึกลงในบทเรียนที่เลือกและพร้อมเปิดดูได้ทันที
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('library')}
                className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shrink-0 cursor-pointer transition-colors"
              >
                เปิดดูในคลังคลิป →
              </button>
            </div>
          )}

          {activeTab === 'upload' && isTeacher ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Source Type Toggle */}
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setUploadSource('file');
                    setErrorMsg(null);
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    uploadSource === 'file'
                      ? 'bg-white text-indigo-700 shadow-xs border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <FileVideo className="w-4 h-4" />
                  <span>อัปโหลดไฟล์วิดีโอจากเครื่อง</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUploadSource('link');
                    setErrorMsg(null);
                  }}
                  className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    uploadSource === 'link'
                      ? 'bg-white text-indigo-700 shadow-xs border border-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <LinkIcon className="w-4 h-4" />
                  <span>แนบลิงก์วิดีโอ / URL</span>
                </button>
              </div>

              {uploadSource === 'file' ? (
                <div className="space-y-3">
                  {/* Drag & Drop / File Picker */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all cursor-pointer ${
                      isDragging
                        ? 'border-indigo-500 bg-indigo-50'
                        : selectedFile
                        ? 'border-emerald-400 bg-emerald-50/40'
                        : 'border-slate-300 bg-slate-50 hover:border-indigo-400 hover:bg-indigo-50/30'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      id="input-video-file"
                      type="file"
                      accept="video/*,.mp4,.webm,.mov,.m4v,.mkv,.avi"
                      onChange={(e) => handleSelectFile(e.target.files?.[0])}
                      className="hidden"
                    />

                    {selectedFile ? (
                      <div className="space-y-2">
                        <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                          <FileVideo className="w-6 h-6" />
                        </div>
                        <div className="font-bold text-sm text-slate-900 break-all">
                          {selectedFile.name}
                        </div>
                        <div className="text-xs text-slate-600 flex items-center justify-center gap-3">
                          <span>ขนาด: {formatFileSize(selectedFile.size)}</span>
                          {detectedDuration && <span>ความยาว: {detectedDuration}</span>}
                        </div>
                        <div className="text-xs text-indigo-600 font-semibold underline pt-1">
                          คลิกเพื่อเปลี่ยนไฟล์วิดีโออื่น
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto">
                          <Upload className="w-6 h-6" />
                        </div>
                        <div className="text-sm font-bold text-slate-800">
                          คลิกเพื่อเลือกไฟล์คลิปวิดีโอ หรือลากไฟล์มาวางที่นี่
                        </div>
                        <p className="text-xs text-slate-500">
                          รองรับไฟล์ .mp4, .webm, .mov, .m4v, .mkv (ขนาดสูงสุด 150 MB)
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Video Preview before upload */}
                  {previewUrl && (
                    <div className="rounded-2xl overflow-hidden bg-slate-950 border border-slate-200">
                      <video
                        src={previewUrl}
                        controls
                        onLoadedMetadata={(e) => {
                          const dur = formatDurationSeconds(e.currentTarget.duration);
                          if (dur) setDetectedDuration(dur);
                        }}
                        className="w-full max-h-56 mx-auto"
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    ลิงก์วิดีโอ หรือ URL ไฟล์วิดีโอ (.mp4)
                  </label>
                  <div className="relative">
                    <LinkIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="input-video-url"
                      type="url"
                      value={videoUrlInput}
                      onChange={(e) => setVideoUrlInput(e.target.value)}
                      placeholder="วางลิงก์วิดีโอ หรือ URL ไฟล์วิดีโอ (.mp4)..."
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
                      required={uploadSource === 'link'}
                    />
                  </div>
                </div>
              )}

              {/* Metadata Inputs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    ชื่อคลิปวิดีโอ <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="input-video-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="เช่น สรุปสูตรสมการเชิงเส้นและการแก้โจทย์"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    เชื่อมโยงกับบทเรียน
                  </label>
                  <select
                    id="select-video-topic"
                    value={topicId}
                    onChange={(e) => setTopicId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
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
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
                  >
                    {TAG_OPTIONS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    ชื่อผู้สอน / ผู้อัปโหลด
                  </label>
                  <input
                    type="text"
                    value={uploaderName}
                    onChange={(e) => setUploaderName(e.target.value)}
                    placeholder="เช่น ครูสมเกียรติ หรือชื่อนักเรียน"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  คำอธิบายคลิปสั้นๆ (ไม่บังคับ)
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="ระบุประเด็นสำคัญหรือตัวอย่างโจทย์ที่สอนในคลิปนี้..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white resize-none"
                />
              </div>

              {/* Upload Progress */}
              {isUploading && (
                <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-indigo-800">
                    <span>กำลังอัปโหลดคลิปไปยังเซิร์ฟเวอร์...</span>
                    <span className="font-mono">{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-2.5 bg-indigo-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-indigo-600 to-blue-500 transition-all duration-200"
                      style={{ width: `${uploadSource === 'file' ? uploadProgress : 80}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-bold transition-colors cursor-pointer"
                >
                  ปิดหน้าต่าง
                </button>
                <button
                  id="btn-submit-upload-video"
                  type="submit"
                  disabled={isUploading}
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white text-xs sm:text-sm font-bold shadow-md shadow-indigo-600/20 flex items-center gap-2 transition-all cursor-pointer disabled:cursor-not-allowed"
                >
                  <Upload className="w-4 h-4" />
                  <span>
                    {isUploading
                      ? 'กำลังบันทึก...'
                      : uploadSource === 'file'
                      ? 'อัปโหลดคลิปเข้าสู่ระบบ'
                      : 'บันทึกลิงก์คลิป'}
                  </span>
                </button>
              </div>
            </form>
          ) : (
            /* LIBRARY TAB */
            <div className="space-y-4">
              {/* Filter Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
                <div className="flex items-center gap-2 flex-1">
                  <span className="text-xs font-bold text-slate-600 shrink-0">กรองตามบทเรียน:</span>
                  <select
                    value={filterTopic}
                    onChange={(e) => setFilterTopic(e.target.value)}
                    className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="all">ทั้งหมด ({videos.length} คลิป)</option>
                    {TOPICS.map((t) => (
                      <option key={t.id} value={t.id}>
                        บทที่ {t.number}: {t.title} ({videos.filter((v) => v.topicId === t.id).length})
                      </option>
                    ))}
                    <option value="general">
                      ทั่วไป ({videos.filter((v) => v.topicId === 'general').length})
                    </option>
                  </select>
                </div>

                {isTeacher && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('upload')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer self-start sm:self-auto"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>อัปโหลดคลิปเพิ่ม</span>
                  </button>
                )}
              </div>

              {/* Active Video Player */}
              {activePreviewClip && (
                <div className="rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 text-white shadow-lg">
                  <div className="px-4 py-2.5 bg-slate-800 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{activePreviewClip.title}</div>
                      <div className="text-[11px] text-slate-300 truncate">
                        {getTopicLabel(activePreviewClip.topicId)} • โดย {activePreviewClip.uploaderName}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActivePreviewClip(null)}
                      className="text-xs px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-slate-200 cursor-pointer shrink-0"
                    >
                      ซ่อนตัวเล่น
                    </button>
                  </div>
                  <div className="aspect-video w-full bg-black">
                    {activePreviewClip.sourceType === 'youtube' && activePreviewClip.youtubeId ? (
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${activePreviewClip.youtubeId}?rel=0&modestbranding=1`}
                        title={activePreviewClip.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full border-0"
                      />
                    ) : (
                      <video
                        key={activePreviewClip.id}
                        src={activePreviewClip.videoUrl}
                        controls
                        autoPlay
                        className="w-full h-full"
                      />
                    )}
                  </div>
                </div>
              )}

              {/* Clip List */}
              {filteredVideos.length === 0 ? (
                <div className="py-12 text-center border border-dashed border-slate-300 rounded-2xl bg-slate-50 space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center mx-auto">
                    <Video className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="font-bold text-sm text-slate-800">ยังไม่มีคลิปวิดีโอที่อัปโหลดในหมวดนี้</div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {isTeacher
                        ? 'คุณสามารถอัปโหลดไฟล์คลิปสอน (.mp4, .webm, .mov) หรือแนบลิงก์วิดีโอได้เลย'
                        : 'ครูผู้สอนยังไม่ได้อัปโหลดคลิปเพิ่มเติมในหมวดนี้'}
                    </p>
                  </div>
                  {isTeacher && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('upload')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer transition-colors"
                    >
                      <Upload className="w-4 h-4" />
                      <span>อัปโหลดคลิปแรกเลย</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  {filteredVideos.map((clip) => {
                    const isPlayingThis = activePreviewClip?.id === clip.id;
                    return (
                      <div
                        key={clip.id}
                        className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          isPlayingThis
                            ? 'bg-indigo-50/70 border-indigo-300'
                            : 'bg-slate-50 border-slate-200 hover:border-indigo-300'
                        }`}
                      >
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-indigo-100 text-indigo-700">
                              {clip.sourceType === 'youtube' ? (
                                <LinkIcon className="w-3 h-3 text-indigo-600" />
                              ) : (
                                <FileVideo className="w-3 h-3 text-indigo-600" />
                              )}
                              <span>{clip.tag}</span>
                            </span>
                            <span className="text-[11px] font-medium text-slate-500 truncate">
                              {getTopicLabel(clip.topicId)}
                            </span>
                          </div>

                          <h4 className="font-bold text-sm text-slate-900 truncate">{clip.title}</h4>

                          {clip.description && (
                            <p className="text-xs text-slate-600 line-clamp-1">{clip.description}</p>
                          )}

                          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-0.5">
                            <span className="flex items-center gap-1">
                              <User className="w-3 h-3" />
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

                        {/* Actions */}
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setActivePreviewClip(clip)}
                            className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>{isPlayingThis ? 'กำลังเล่น' : 'เปิดดู'}</span>
                          </button>

                          {clip.sourceType === 'file' && (
                            <a
                              href={clip.videoUrl}
                              download={clip.fileName || `${clip.title}.mp4`}
                              className="p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-300 transition-colors"
                              title="ดาวน์โหลดไฟล์คลิป"
                            >
                              <Download className="w-4 h-4" />
                            </a>
                          )}

                          {isTeacher && (
                            confirmDeleteId === clip.id ? (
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
                                className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-300 transition-colors cursor-pointer"
                                title="ลบคลิปนี้"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

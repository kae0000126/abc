import React, { useState } from 'react';
import { TOPICS } from '../data/topicsData';
import { 
  X, 
  Sparkles, 
  Mic, 
  Volume2, 
  Play, 
  Pause, 
  Download, 
  FileText, 
  CheckCircle2, 
  RotateCcw,
  BookOpen,
  Wand2
} from 'lucide-react';

interface AiVoiceStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTopicId?: string;
}

export const AiVoiceStudioModal: React.FC<AiVoiceStudioModalProps> = ({
  isOpen,
  onClose,
  defaultTopicId,
}) => {
  const [selectedTopicId, setSelectedTopicId] = useState<string>(defaultTopicId || '01-linear-equation');
  const [customPrompt, setCustomPrompt] = useState<string>('');
  const [style, setStyle] = useState<'summary' | 'exam' | 'practical'>('summary');
  const [voice, setVoice] = useState<'Kore' | 'Puck' | 'Fenrir'>('Kore');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatedScript, setGeneratedScript] = useState<string | null>(null);
  const [generatedAudioUrl, setGeneratedAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  if (!isOpen) return null;

  const currentTopic = TOPICS.find((t) => t.id === selectedTopicId) || TOPICS[0];

  const handleGenerate = async () => {
    setIsGenerating(true);
    setErrorMsg(null);
    setGeneratedScript(null);
    setGeneratedAudioUrl(null);
    setIsPlaying(false);

    try {
      const topicTitle = currentTopic.title;
      const topicConcept = customPrompt.trim() 
        ? `${currentTopic.title} (เน้นประเด็น: ${customPrompt.trim()})`
        : currentTopic.description;

      const response = await fetch('/api/gemini/generate-narration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topicTitle,
          topicConcept,
          style,
          voice,
        }),
      });

      const data = await response.json();

      if (data.script) {
        setGeneratedScript(data.script);
        if (data.audioUrl) {
          setGeneratedAudioUrl(data.audioUrl);
        }
      } else {
        setErrorMsg('ไม่สามารถสร้างบทบรรยายได้ในขณะนี้');
      }
    } catch (err: any) {
      console.error('Error generating AI narration:', err);
      setErrorMsg('เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleTogglePlay = () => {
    if (generatedAudioUrl && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    } else if (generatedScript && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      // Fallback speech synthesis
      if (isPlaying) {
        window.speechSynthesis.cancel();
        setIsPlaying(false);
      } else {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(generatedScript);
        utterance.lang = 'th-TH';
        utterance.rate = 1.0;
        utterance.pitch = voice === 'Kore' ? 1.05 : voice === 'Puck' ? 0.95 : 0.85;
        utterance.onend = () => setIsPlaying(false);
        utterance.onerror = () => setIsPlaying(false);
        window.speechSynthesis.speak(utterance);
        setIsPlaying(true);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-2xl rounded-3xl p-5 sm:p-7 shadow-2xl space-y-5 text-white max-h-[92vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/30">
              <Mic className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-lg font-display text-white">
                สตูดิโอสร้างคลิปเสียงบรรยาย AI
              </h3>
              <p className="text-xs text-slate-400">
                ให้ AI สังเคราะห์เสียงบรรยายสรุปเนื้อหาและเทคนิคคำนวณตามต้องการ
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Configuration Form */}
        <div className="space-y-4">
          {/* Topic Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              1. เลือกหน่วยการเรียนรู้ (คณิตศาสตร์ ปวช.)
            </label>
            <select
              value={selectedTopicId}
              onChange={(e) => setSelectedTopicId(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-indigo-500"
            >
              {TOPICS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.number}. {t.title}
                </option>
              ))}
            </select>
          </div>

          {/* Style Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              2. สไตล์และรูปแบบบทบรรยาย
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setStyle('summary')}
                className={`p-3 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                  style === 'summary'
                    ? 'bg-indigo-600/20 border-indigo-500 text-white'
                    : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                <span className="font-bold block text-indigo-300 mb-0.5">สรุปสาระสำคัญ</span>
                <span>เน้นนิยามและสูตรหลัก 2 นาที</span>
              </button>

              <button
                type="button"
                onClick={() => setStyle('exam')}
                className={`p-3 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                  style === 'exam'
                    ? 'bg-amber-600/20 border-amber-500 text-white'
                    : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                <span className="font-bold block text-amber-300 mb-0.5">เทคนิคทำข้อสอบ</span>
                <span>จุดหลอกและวิธีคิดเร็ว</span>
              </button>

              <button
                type="button"
                onClick={() => setStyle('practical')}
                className={`p-3 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                  style === 'practical'
                    ? 'bg-emerald-600/20 border-emerald-500 text-white'
                    : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                <span className="font-bold block text-emerald-300 mb-0.5">การประยุกต์งานอาชีพ</span>
                <span>เชื่อมโยงงานช่างและธุรกิจ</span>
              </button>
            </div>
          </div>

          {/* Voice Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              3. เลือกเสียงครูผู้สอน AI (Gemini TTS Voice)
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'Kore', name: 'ครูพิมพา', desc: 'เสียงหญิง นุ่มนวล ชัดเจน' },
                { id: 'Puck', name: 'ครูธีรภัทร', desc: 'เสียงชาย สดใส เป็นกันเอง' },
                { id: 'Fenrir', name: 'ครูสมเกียรติ', desc: 'เสียงชาย ทุ้มลึก น่าเชื่อถือ' },
              ].map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVoice(v.id as any)}
                  className={`p-2.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                    voice === v.id
                      ? 'bg-indigo-600/30 border-indigo-500 text-white'
                      : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  <span className="font-bold text-white block">{v.name}</span>
                  <span className="text-[10px] text-slate-400 leading-tight block">{v.desc}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Instruction (Optional) */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1">
              4. เจาะจงประเด็นที่อยากให้ AI พูดถึง (ไม่บังคับ)
            </label>
            <input
              type="text"
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="เช่น อธิบายสูตรการคูณไขว้ หรือยกตัวอย่างการคิดภาษี VAT 7%"
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Generate Button */}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isGenerating}
            className={`w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer ${
              isGenerating
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-indigo-600 via-purple-600 to-amber-600 hover:opacity-95 text-white shadow-indigo-600/30'
            }`}
          >
            {isGenerating ? (
              <>
                <div className="w-4 h-4 border-2 border-slate-400 border-t-white rounded-full animate-spin" />
                <span>AI กำลังเขียนบทและสังเคราะห์เสียง...</span>
              </>
            ) : (
              <>
                <Wand2 className="w-4 h-4 text-amber-300" />
                <span>สร้างคลิปเสียงบรรยาย AI เดี๋ยวนี้</span>
              </>
            )}
          </button>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-900/40 border border-red-700/60 rounded-xl text-xs text-red-300">
            {errorMsg}
          </div>
        )}

        {/* Result Area */}
        {generatedScript && (
          <div className="p-4 bg-slate-950/80 border border-indigo-500/40 rounded-2xl space-y-4 animate-fade-in">
            {/* Audio player bar */}
            <div className="flex items-center justify-between gap-3 p-3 bg-slate-900 rounded-xl border border-slate-800">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className="w-10 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center transition-colors cursor-pointer shadow-md"
                >
                  {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
                </button>
                <div>
                  <div className="font-bold text-white text-xs sm:text-sm">
                    คลิปเสียงบรรยาย AI สำเร็จแล้ว
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {generatedAudioUrl ? 'พร้อมเล่นด้วยคลื่นเสียงสังเคราะห์ (Gemini 24kHz)' : 'เล่นด้วยเสียงจำลองอัตโนมัติ'}
                  </div>
                </div>
              </div>

              {generatedAudioUrl && (
                <a
                  href={generatedAudioUrl}
                  download={`ai-narration-${selectedTopicId}.wav`}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  <span>โหลดเสียง .wav</span>
                </a>
              )}
            </div>

            {/* Hidden audio element */}
            {generatedAudioUrl && (
              <audio
                ref={audioRef}
                src={generatedAudioUrl}
                onEnded={() => setIsPlaying(false)}
              />
            )}

            {/* Script Text */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold text-slate-300">บทบรรยายที่สร้างขึ้น:</span>
              </div>
              <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 text-xs sm:text-sm text-slate-200 leading-relaxed max-h-40 overflow-y-auto whitespace-pre-line select-text">
                {generatedScript}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import { NarrationTrack } from '../types';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  FastForward, 
  Rewind, 
  Volume2, 
  VolumeX, 
  Download, 
  Sparkles, 
  Radio, 
  FileText, 
  Copy, 
  Check, 
  Mic, 
  Layers,
  Info
} from 'lucide-react';

interface AiAudioPlayerProps {
  tracks: NarrationTrack[];
  topicTitle: string;
}

export const AiAudioPlayer: React.FC<AiAudioPlayerProps> = ({ tracks, topicTitle }) => {
  const [selectedTrackIndex, setSelectedTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [selectedVoice, setSelectedVoice] = useState<'Kore' | 'Puck' | 'Fenrir'>('Kore');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(150); // default approx 2.5 min
  const [isMuted, setIsMuted] = useState(false);
  const [isGeneratingTts, setIsGeneratingTts] = useState(false);
  const [ttsAudioUrl, setTtsAudioUrl] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);
  const [engineType, setEngineType] = useState<'gemini' | 'speechSynthesis'>('gemini');
  const [statusMessage, setStatusMessage] = useState<string>('พร้อมเล่นคลิปเสียงบรรยาย AI');

  const currentTrack = tracks[selectedTrackIndex] || tracks[0];
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const speechUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Clear audio and state when changing track
  useEffect(() => {
    stopPlayback();
    setTtsAudioUrl(null);
    setCurrentTime(0);
    setStatusMessage('พร้อมเล่นคลิปเสียงบรรยาย AI');
  }, [selectedTrackIndex, currentTrack]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, []);

  const stopPlayback = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsPlaying(false);
  };

  // Generate audio using Gemini TTS (/api/gemini/tts)
  const handleGenerateTts = async () => {
    if (!currentTrack) return;
    setIsGeneratingTts(true);
    setStatusMessage('กำลังเชื่อมต่อ Gemini AI สังเคราะห์คลื่นเสียง...');
    
    try {
      const response = await fetch('/api/gemini/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: currentTrack.script,
          voice: selectedVoice,
        }),
      });

      const data = await response.json();

      if (data.success && data.audioUrl) {
        setTtsAudioUrl(data.audioUrl);
        setEngineType('gemini');
        setStatusMessage(`สร้างเสียง AI คุณครู (${selectedVoice}) สำเร็จเรียบร้อย`);
        // If ready, play it
        if (audioRef.current) {
          audioRef.current.src = data.audioUrl;
          audioRef.current.playbackRate = playbackSpeed;
          audioRef.current.play();
          setIsPlaying(true);
        }
      } else {
        // Fallback to client Web Speech Synthesis
        setEngineType('speechSynthesis');
        setStatusMessage('เปิดใช้งานเสียงบรรยายอัตโนมัติ (Web Speech Engine)');
        playViaSpeechSynthesis();
      }
    } catch (err) {
      console.warn('TTS request error, fallback to Web Speech Synthesis:', err);
      setEngineType('speechSynthesis');
      setStatusMessage('สลับใช้ระบบเสียงบรรยายความเร็วสูง');
      playViaSpeechSynthesis();
    } finally {
      setIsGeneratingTts(false);
    }
  };

  // Web Speech Synthesis Fallback
  const playViaSpeechSynthesis = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setStatusMessage('อุปกรณ์ของคุณไม่รองรับ Speech Synthesis โปรดลองเปิดบน Chrome หรือ Edge');
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(currentTrack.script);
    utterance.lang = 'th-TH';
    utterance.rate = playbackSpeed;
    utterance.pitch = selectedVoice === 'Kore' ? 1.05 : selectedVoice === 'Puck' ? 0.95 : 0.85;

    // Estimate duration based on word count
    const words = currentTrack.script.length;
    const estSec = Math.max(30, Math.round(words / (4 * playbackSpeed)));
    setDuration(estSec);

    utterance.onstart = () => {
      setIsPlaying(true);
      setCurrentTime(0);
      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = window.setInterval(() => {
        setCurrentTime((prev) => {
          if (prev >= estSec) {
            clearInterval(timerRef.current!);
            return estSec;
          }
          return prev + 1;
        });
      }, 1000);
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      if (timerRef.current) clearInterval(timerRef.current);
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      if (timerRef.current) clearInterval(timerRef.current);
    };

    speechUtteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      if (audioRef.current && ttsAudioUrl) {
        audioRef.current.pause();
      } else if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.pause();
      }
      setIsPlaying(false);
      if (timerRef.current) clearInterval(timerRef.current);
    } else {
      // If we already have Gemini TTS audio, play audio element
      if (ttsAudioUrl && audioRef.current) {
        audioRef.current.playbackRate = playbackSpeed;
        audioRef.current.play();
        setIsPlaying(true);
      } else {
        // If not generated yet, try Gemini TTS first or fallback
        handleGenerateTts();
      }
    }
  };

  const handleReplay = () => {
    stopPlayback();
    setCurrentTime(0);
    if (ttsAudioUrl && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
      setIsPlaying(true);
    } else {
      playViaSpeechSynthesis();
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = Number(e.target.value);
    setCurrentTime(newTime);
    if (audioRef.current && ttsAudioUrl) {
      audioRef.current.currentTime = newTime;
    }
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (audioRef.current) {
      audioRef.current.playbackRate = speed;
    }
    if (isPlaying && engineType === 'speechSynthesis') {
      // Restart utterance with new speed
      playViaSpeechSynthesis();
    }
  };

  const handleCopyScript = () => {
    if (!currentTrack) return;
    navigator.clipboard.writeText(currentTrack.script);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (!currentTrack) return null;

  return (
    <div className="bg-slate-900 text-white border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-xl space-y-6">
      {/* Hidden audio element for Gemini generated WAV */}
      <audio
        ref={audioRef}
        onTimeUpdate={() => {
          if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
            setDuration(audioRef.current.duration || 150);
          }
        }}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
      />

      {/* Header section with badge & playlist tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Radio className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-white text-base sm:text-lg">
                คลิปเสียงบรรยาย AI (AI Audio Narration)
              </h3>
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                Gemini Voice
              </span>
            </div>
            <p className="text-xs text-slate-400">
              ฟังคำอธิบายสรุปบทเรียนและตัวอย่างการคิดคำนวณในสายอาชีพได้ทุกที่ทุกเวลา
            </p>
          </div>
        </div>

        {/* Track selector if multiple tracks exist */}
        {tracks.length > 1 && (
          <div className="flex flex-wrap gap-1 bg-slate-800/80 p-1 rounded-xl border border-slate-700/60 self-start sm:self-auto">
            {tracks.map((track, idx) => (
              <button
                key={track.id}
                type="button"
                onClick={() => setSelectedTrackIndex(idx)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                  selectedTrackIndex === idx
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-slate-700/60'
                }`}
              >
                <Mic className="w-3 h-3" />
                <span>แทร็กที่ {idx + 1}: {track.title.split(':')[0]}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Player Display Panel */}
      <div className="bg-gradient-to-br from-slate-950/80 to-slate-900 border border-slate-800/90 rounded-2xl p-5 space-y-5">
        {/* Track info & Voice avatar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-indigo-400">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>{currentTrack.speaker} ({currentTrack.speakerRole})</span>
            </div>
            <h4 className="text-lg font-bold text-white leading-snug">
              {currentTrack.title}
            </h4>
            <p className="text-xs text-slate-400">
              {currentTrack.description}
            </p>
          </div>

          {/* Voice selector dropdown */}
          <div className="flex items-center gap-2 self-start sm:self-auto bg-slate-800/80 border border-slate-700/80 px-3 py-1.5 rounded-xl text-xs">
            <span className="text-slate-400">น้ำเสียง AI:</span>
            <select
              value={selectedVoice}
              onChange={(e) => {
                setSelectedVoice(e.target.value as any);
                setTtsAudioUrl(null); // regenerate with new voice
              }}
              className="bg-transparent text-indigo-300 font-semibold focus:outline-none cursor-pointer"
            >
              <option value="Kore" className="bg-slate-800 text-white">👩‍🏫 ครูพิมพา (เสียงหญิง นุ่มนวล)</option>
              <option value="Puck" className="bg-slate-800 text-white">👨‍🏫 ครูธีรภัทร (เสียงชาย สดใส)</option>
              <option value="Fenrir" className="bg-slate-800 text-white">👨‍💼 ครูสมเกียรติ (เสียงชาย ทุ้มลึก)</option>
            </select>
          </div>
        </div>

        {/* Waveform Animation Bars */}
        <div className="h-14 bg-slate-950 rounded-xl px-4 flex items-center justify-center gap-1 border border-slate-800 overflow-hidden">
          {Array.from({ length: 32 }).map((_, i) => {
            const randomHeight = isPlaying 
              ? Math.sin((i / 3) + (currentTime * 4)) * 18 + 24
              : 8;
            return (
              <div
                key={i}
                className={`w-1.5 rounded-full transition-all duration-150 ${
                  isPlaying 
                    ? 'bg-gradient-to-t from-indigo-500 via-purple-400 to-amber-300' 
                    : 'bg-slate-800'
                }`}
                style={{
                  height: `${Math.max(6, Math.min(48, randomHeight))}px`,
                }}
              />
            );
          })}
        </div>

        {/* Progress Bar & Timers */}
        <div className="space-y-1.5">
          <input
            type="range"
            min={0}
            max={duration || 150}
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
          />
          <div className="flex justify-between text-[11px] font-mono text-slate-400">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* Audio Controls Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          {/* Speed Selector */}
          <div className="flex items-center gap-1 bg-slate-800/80 p-1 rounded-xl border border-slate-700/60">
            {[0.75, 1, 1.25, 1.5].map((speed) => (
              <button
                key={speed}
                type="button"
                onClick={() => handleSpeedChange(speed)}
                className={`px-2 py-1 text-[11px] font-bold rounded-lg transition-colors cursor-pointer ${
                  playbackSpeed === speed
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {speed}x
              </button>
            ))}
          </div>

          {/* Main Playback Buttons */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const newTime = Math.max(0, currentTime - 10);
                setCurrentTime(newTime);
                if (audioRef.current && ttsAudioUrl) audioRef.current.currentTime = newTime;
              }}
              title="ย้อนกลับ 10 วินาที"
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              <Rewind className="w-5 h-5" />
            </button>

            <button
              id="btn-toggle-ai-audio"
              type="button"
              onClick={handleTogglePlay}
              disabled={isGeneratingTts}
              className={`w-13 h-13 rounded-2xl flex items-center justify-center transition-all cursor-pointer shadow-lg ${
                isGeneratingTts
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : isPlaying
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/30'
                  : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/30'
              }`}
            >
              {isGeneratingTts ? (
                <div className="w-5 h-5 border-2 border-slate-400 border-t-white rounded-full animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-6 h-6 fill-current" />
              ) : (
                <Play className="w-6 h-6 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                const newTime = Math.min(duration, currentTime + 10);
                setCurrentTime(newTime);
                if (audioRef.current && ttsAudioUrl) audioRef.current.currentTime = newTime;
              }}
              title="ข้ามไปข้างหน้า 10 วินาที"
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              <FastForward className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={handleReplay}
              title="เริ่มฟังใหม่ตั้งแต่ต้น"
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Action buttons: Generate Gemini Live Audio & Download */}
          <div className="flex items-center gap-2">
            {!ttsAudioUrl ? (
              <button
                type="button"
                onClick={handleGenerateTts}
                disabled={isGeneratingTts}
                className="px-3 py-1.5 bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/40 text-indigo-200 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>สร้างเสียงสดด้วย AI</span>
              </button>
            ) : (
              <a
                href={ttsAudioUrl}
                download={`${topicTitle}-narration-${selectedVoice}.wav`}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>ดาวน์โหลดเสียง (.wav)</span>
              </a>
            )}
          </div>
        </div>

        {/* Status Indicator */}
        <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-800/80 pt-2.5">
          <div className="flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`} />
            <span>สถานะ: <strong className="text-slate-200">{statusMessage}</strong></span>
          </div>
          <span className="text-[10px] text-slate-500">
            ระบบเสียง: {engineType === 'gemini' ? 'Gemini 3.1 Flash TTS (24kHz)' : 'Web Speech Engine'}
          </span>
        </div>
      </div>

      {/* Key points takeaways from this narration */}
      {currentTrack.keyPoints && currentTrack.keyPoints.length > 0 && (
        <div className="bg-slate-800/40 border border-slate-800 rounded-2xl p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
            <Info className="w-4 h-4" />
            <span>ประเด็นสำคัญที่ได้ยินในคลิปเสียงนี้:</span>
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-300">
            {currentTrack.keyPoints.map((point, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Interactive Transcript Section */}
      <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-400" />
            <h5 className="font-bold text-white text-xs sm:text-sm">
              บทบรรยายเสียงภาษาไทย (Full Audio Transcript)
            </h5>
          </div>

          <button
            type="button"
            onClick={handleCopyScript}
            className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{isCopied ? 'คัดลอกแล้ว' : 'คัดลอกบทบรรยาย'}</span>
          </button>
        </div>

        <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 max-h-48 overflow-y-auto text-xs sm:text-sm text-slate-300 leading-relaxed font-sans whitespace-pre-line select-text">
          {currentTrack.script}
        </div>
      </div>
    </div>
  );
};

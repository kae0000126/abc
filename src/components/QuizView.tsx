import React, { useState } from 'react';
import { QuizQuestion, TopicScore, Topic } from '../types';
import { useAuth } from '../context/AuthContext';
import { CertificateModal } from './CertificateModal';
import { CheckCircle2, XCircle, HelpCircle, ArrowLeft, ArrowRight, RotateCcw, Award, Lightbulb, Sparkles, GraduationCap } from 'lucide-react';

const triggerConfetti = () => {
  try {
    const canvas = document.createElement('canvas');
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '9999';
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      canvas.remove();
      return;
    }
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const pieces: { x: number; y: number; vx: number; vy: number; color: string; size: number }[] = [];
    const colors = ['#6366F1', '#EC4899', '#10B981', '#F59E0B', '#3B82F6', '#8B5CF6'];
    for (let i = 0; i < 60; i++) {
      pieces.push({
        x: canvas.width * 0.5,
        y: canvas.height * 0.45,
        vx: (Math.random() - 0.5) * 14,
        vy: Math.random() * -12 - 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: Math.random() * 8 + 4
      });
    }
    let frame = 0;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.35;
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, p.size, p.size * 0.6);
      });
      frame++;
      if (frame < 110) {
        requestAnimationFrame(render);
      } else {
        canvas.remove();
      }
    };
    render();
  } catch {
    // safe fallback
  }
};

interface QuizViewProps {
  topicId: string;
  topicTitle: string;
  topic?: Topic;
  type: 'pre' | 'post';
  questions: QuizQuestion[];
  onComplete: () => void;
  onBack?: () => void;
  backLabel?: string;
  onNavigateLesson?: () => void;
  nextTopic?: Topic;
  onGoToNextTopic?: () => void;
}

export const QuizView: React.FC<QuizViewProps> = ({
  topicId,
  topicTitle,
  topic,
  type,
  questions,
  onComplete,
  onBack,
  backLabel = 'ย้อนกลับ',
  onNavigateLesson,
  nextTopic,
  onGoToNextTopic
}) => {
  const { recordScore, getUserScore, isTeacher } = useAuth();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showHint, setShowHint] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);

  const existingScore = getUserScore(topicId);
  const currentQuestion = questions[currentIndex];

  const handleSelectOption = (optionIndex: number) => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentIndex]: optionIndex
    }));
  };

  const handleNext = () => {
    setShowHint(false);
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    setShowHint(false);
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const calculateScore = () => {
    let score = 0;
    questions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correctIndex) {
        score++;
      }
    });
    return score;
  };

  const handleSubmitQuiz = async () => {
    const score = calculateScore();
    setIsSubmitted(true);
    setIsSaving(true);
    try {
      await recordScore(topicId, type, score, questions.length);
    } finally {
      setIsSaving(false);
    }

    if (score >= Math.ceil(questions.length * 0.8)) {
      triggerConfetti();
    }
  };

  const handleRetake = () => {
    setSelectedAnswers({});
    setCurrentIndex(0);
    setIsSubmitted(false);
    setShowHint(false);
  };

  const answeredCount = Object.keys(selectedAnswers).length;
  const isAllAnswered = answeredCount === questions.length;
  const score = isSubmitted ? calculateScore() : 0;
  const percentScore = questions.length > 0 ? Math.round((score / questions.length) * 100) : 0;
  const passed60 = percentScore >= 60 || Boolean(existingScore?.completed);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Quiz Header */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 flex-wrap">
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{backLabel}</span>
              </button>
            )}
            <span
              className={`px-2.5 py-0.5 text-xs font-bold rounded-md ${
                type === 'pre'
                  ? 'bg-amber-100 text-amber-800'
                  : 'bg-indigo-100 text-indigo-800'
              }`}
            >
              {type === 'pre' ? '📝 แบบทดสอบก่อนเรียน (Pre-test)' : '🎯 แบบทดสอบหลังเรียน (Post-test)'}
            </span>
            <span className="text-xs text-slate-400">• {questions.length} ข้อคำถาม</span>
          </div>
          <h2 className="text-lg font-bold text-slate-900">{topicTitle}</h2>
        </div>

        {/* Progress pills */}
        {!isSubmitted && (
          <div className="flex items-center gap-1.5 flex-wrap self-start sm:self-center">
            {questions.map((_, idx) => {
              const isAnswered = selectedAnswers[idx] !== undefined;
              const isCurrent = idx === currentIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setCurrentIndex(idx);
                    setShowHint(false);
                  }}
                  className={`w-8 h-8 rounded-lg text-xs font-bold font-mono tabular-nums transition-all cursor-pointer ${
                    isCurrent
                      ? 'bg-indigo-600 text-white ring-2 ring-indigo-300'
                      : isAnswered
                      ? 'bg-indigo-100 text-indigo-700'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Main question card */}
      {!isSubmitted ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-6 transition-colors">
          <div className="flex items-center justify-between text-xs text-slate-500 pb-3 border-b border-slate-100">
            <span className="font-semibold text-indigo-600">
              ข้อที่ {currentIndex + 1} จาก {questions.length} ข้อ
            </span>
            <span className="font-mono tabular-nums">ตอบแล้ว {answeredCount} จาก {questions.length} ข้อ</span>
          </div>

          {/* Question text */}
          <div className="text-base sm:text-lg font-medium text-slate-900 leading-relaxed">
            {currentQuestion.question}
          </div>

          {/* Options */}
          <div className="space-y-3">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedAnswers[currentIndex] === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between group cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-50/90 border-indigo-500 text-indigo-950 font-medium shadow-xs'
                      : 'bg-slate-50/60 border-slate-200 text-slate-700 hover:bg-slate-100/80 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold font-mono transition-colors ${
                        isSelected
                          ? 'bg-indigo-600 text-white'
                          : 'bg-white border border-slate-300 text-slate-600 group-hover:border-slate-400'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="text-sm sm:text-base font-mono-math">{option}</span>
                  </div>
                  <div
                    className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                      isSelected
                        ? 'border-indigo-600 bg-indigo-600 text-white'
                        : 'border-slate-300'
                    }`}
                  >
                    {isSelected && <div className="w-1.5 h-1.5 bg-white rounded-full"/>}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Hint accordion */}
          {currentQuestion.hint && (
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowHint(!showHint)}
                className="text-xs font-medium text-amber-600 hover:text-amber-700 flex items-center gap-1.5 cursor-pointer"
              >
                <Lightbulb className="w-4 h-4"/>
                <span>{showHint ? 'ซ่อนคำใบ้': 'ดูคำใบ้ช่วยเหลือ'}</span>
              </button>
              {showHint && (
                <div className="mt-2 p-3 bg-amber-50/80 border border-amber-200 text-amber-900 rounded-xl text-xs leading-relaxed animate-fade-in">
                  💡 {currentQuestion.hint}
                </div>
              )}
            </div>
          )}

          {/* Navigation buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            >
              ย้อนกลับ
            </button>

            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-5 py-2.5 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <span>ข้อถัดไป</span>
                <ArrowRight className="w-3.5 h-3.5"/>
              </button>
            ) : (
              <button
                id="btn-submit-test"
                type="button"
                onClick={handleSubmitQuiz}
                disabled={!isAllAnswered || isSaving}
                className="px-6 py-2.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="w-4 h-4"/>
                <span>{isSaving ? 'กำลังบันทึกคะแนน...' : 'ส่งคำตอบและดูผลคะแนน'}</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Results and Explanation Review Screen */
        <div className="space-y-6">
          {/* Score banner card */}
          <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
            <div className="absolute right-0 top-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none"/>

            <div className="text-center max-w-lg mx-auto space-y-3">
              <div className="inline-flex p-3 rounded-2xl bg-white/10 border border-white/20 mb-1">
                {percentScore >= 80 ? (
                  <Sparkles className="w-8 h-8 text-amber-300"/>
                ) : (
                  <Award className="w-8 h-8 text-indigo-300"/>
                )}
              </div>

              <h3 className="text-xl font-bold">
                {percentScore >= 80
                  ? 'ยอดเยี่ยมมาก! คุณมีความเข้าใจในระดับดีเยี่ยม'
                  : percentScore >= 60
                  ? 'ผ่านเกณฑ์ 60%! คุณมีความเข้าใจในระดับผ่านมาตรฐาน'
                  : 'ยังไม่ถึงเกณฑ์ 60% มาทบทวนเนื้อหากันอีกรอบนะ'}
              </h3>

              <div className="py-2">
                <span className="text-5xl font-black font-mono tabular-nums text-white tracking-tight">
                  {score}
                </span>
                <span className="text-2xl text-slate-400 font-bold font-mono tabular-nums"> / {questions.length}</span>
                <div className="text-sm font-semibold text-indigo-300 mt-1 font-mono tabular-nums">
                  คิดเป็น {percentScore}% ของคะแนนเต็ม
                </div>
              </div>

              {/* 60% Unlock Status Banner on Post-Test */}
              {type === 'post' && !isTeacher && (
                <div
                  className={`p-3 rounded-xl border text-xs font-semibold ${
                    passed60
                      ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                      : 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                  }`}
                >
                  {passed60 ? (
                    nextTopic ? (
                      <span>✅ ผ่านเกณฑ์ 60% แล้ว! ปลดล็อคบทที่ {nextTopic.number}: {nextTopic.title} เรียบร้อย</span>
                    ) : (
                      <span>🎉 ยินดีด้วย! คุณผ่านแบบทดสอบครบตามเกณฑ์ 60% ของบทเรียนนี้แล้ว</span>
                    )
                  ) : (
                    <span>🔒 ต้องทำคะแนนสอบหลังเรียนให้ได้อย่างน้อย 60% ({Math.ceil(questions.length * 0.6)}/{questions.length} ข้อ) เพื่อปลดล็อคบทถัดไป</span>
                  )}
                </div>
              )}

              {/* Pre vs Post Comparison if this is post-test */}
              {type === 'post' && existingScore?.preTestScore !== undefined && (
                <div className="mt-3 p-3 bg-white/10 backdrop-blur-md rounded-xl border border-white/15 text-xs text-slate-200">
                  <div className="font-semibold text-white mb-1">📊 เปรียบเทียบผลการเรียนรู้:</div>
                  <div className="flex justify-around items-center pt-1 font-mono tabular-nums">
                    <div>
                      ก่อนเรียน:{' '}
                      <span className="font-bold text-amber-300">
                        {existingScore.preTestScore}/{existingScore.preTestTotal || questions.length}
                      </span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400"/>
                    <div>
                      หลังเรียน:{' '}
                      <span className="font-bold text-emerald-300">
                        {score}/{questions.length}
                      </span>
                    </div>
                  </div>
                  {score >= (existingScore.preTestScore || 0) && (
                    <div className="mt-2 text-emerald-300 font-bold">
                      🎉 มีพัฒนาการเพิ่มขึ้น +{Math.max(0, percentScore - Math.round(((existingScore.preTestScore || 0) / (existingScore.preTestTotal || questions.length)) * 100))}%!
                    </div>
                  )}
                </div>
              )}

              {/* Action buttons */}
              <div className="flex flex-wrap items-center justify-center gap-3 pt-3">
                <button
                  type="button"
                  onClick={handleRetake}
                  className="px-4 py-2 text-xs font-semibold bg-white/15 hover:bg-white/20 text-white rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5"/>
                  <span>ทำแบบทดสอบอีกครั้ง</span>
                </button>

                {type === 'pre' && onNavigateLesson && (
                  <button
                    id="btn-goto-lesson"
                    type="button"
                    onClick={onNavigateLesson}
                    className="px-5 py-2 text-xs font-bold bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl shadow-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>เข้าสู่เนื้อหาบทเรียน</span>
                    <ArrowRight className="w-3.5 h-3.5"/>
                  </button>
                )}

                {type === 'post' && passed60 && nextTopic && onGoToNextTopic && (
                  <button
                    id="btn-goto-next-topic"
                    type="button"
                    onClick={onGoToNextTopic}
                    className="px-5 py-2 text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>เรียนบทถัดไป: บทที่ {nextTopic.number}</span>
                    <ArrowRight className="w-3.5 h-3.5"/>
                  </button>
                )}

                {type === 'post' && (
                  <button
                    id="btn-view-certificate"
                    type="button"
                    onClick={() => setShowCertificate(true)}
                    className="px-5 py-2 text-xs font-bold bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 rounded-xl shadow-lg transition-all flex items-center gap-1.5 cursor-pointer ring-2 ring-amber-300/60"
                  >
                    <GraduationCap className="w-4 h-4"/>
                    <span>รับเกียรติบัตรหลักสูตรนี้</span>
                  </button>
                )}

                {onBack && (
                  <button
                    type="button"
                    onClick={onBack}
                    className="px-4 py-2 text-xs font-semibold bg-white/15 hover:bg-white/25 text-white rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5"/>
                    <span>{backLabel}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onComplete}
                  className="px-5 py-2 text-xs font-bold bg-indigo-500 hover:bg-indigo-600 text-white rounded-xl shadow-lg transition-colors cursor-pointer"
                >
                  ดูหน้าสรุปผลบทเรียน
                </button>
              </div>
            </div>
          </div>

          {/* Detailed Question Explanations Review */}
          <div className="space-y-4">
            <h4 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-indigo-600"/>
              <span>เฉลยละเอียดและคำอธิบายแนวคิด (ครบทุกข้อ)</span>
            </h4>

            {questions.map((q, idx) => {
              const userAnswer = selectedAnswers[idx];
              const isCorrect = userAnswer === q.correctIndex;

              return (
                <div
                  key={q.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    isCorrect
                      ? 'bg-emerald-50/40 border-emerald-200'
                      : 'bg-red-50/40 border-red-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white ${
                          isCorrect ? 'bg-emerald-600': 'bg-red-500'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-sm font-semibold text-slate-900">
                        {q.question}
                      </span>
                    </div>
                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md shrink-0 border border-transparent">
                        <CheckCircle2 className="w-3.5 h-3.5"/> ถูกต้อง
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded-md shrink-0 border border-transparent">
                        <XCircle className="w-3.5 h-3.5"/> ไม่ถูกต้อง
                      </span>
                    )}
                  </div>

                  {/* Answers chosen vs correct */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs mb-3 font-mono-math">
                    <div
                      className={`p-2.5 rounded-lg border ${
                        isCorrect
                          ? 'bg-emerald-100/70 border-emerald-300 text-emerald-900 font-medium'
                          : 'bg-red-100/70 border-red-300 text-red-900'
                      }`}
                    >
                      <span className="text-[10px] text-slate-500 block uppercase font-sans">
                        คำตอบของคุณ:
                      </span>
                      {userAnswer !== undefined ? q.options[userAnswer] : 'ยังไม่ได้ตอบ'}
                    </div>

                    {!isCorrect && (
                      <div className="p-2.5 rounded-lg border bg-emerald-100/70 border-emerald-300 text-emerald-900 font-medium">
                        <span className="text-[10px] text-slate-500 block uppercase font-sans">
                          คำตอบที่ถูกต้อง:
                        </span>
                        {q.options[q.correctIndex]}
                      </div>
                    )}
                  </div>

                  {/* Explanation box */}
                  <div className="p-3 bg-white border border-slate-200 rounded-xl text-xs text-slate-700 space-y-1">
                    <span className="font-semibold text-indigo-700 flex items-center gap-1">
                      💡 คำอธิบายวิธีคิด:
                    </span>
                    <p className="leading-relaxed">{q.explanation}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Course Certificate Modal */}
      <CertificateModal
        isOpen={showCertificate}
        onClose={() => setShowCertificate(false)}
        topic={topic}
        score={score}
        total={questions.length}
      />
    </div>
  );
};

import React from 'react';
import { X, Printer, Award, Sparkles, CheckCircle2, ShieldCheck, ArrowLeft } from 'lucide-react';
import { Topic } from '../types';
import { useAuth } from '../context/AuthContext';

interface CertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  topic?: Topic | null;
  score?: number;
  total?: number;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  isOpen,
  onClose,
  topic,
  score,
  total = 15
}) => {
  const { user } = useAuth();

  if (!isOpen || !user) return null;

  const handlePrint = () => {
    window.print();
  };

  const todayStr = new Date().toLocaleDateString('th-TH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const percentage = score !== undefined ? Math.round((score / total) * 100) : 100;
  const gradeLevel = percentage >= 80 ? 'ระดับดีเยี่ยม (Distinction)': percentage >= 60 ? 'ระดับผ่านเกณฑ์ดี (Merit)': 'ระดับผ่านเกณฑ์ (Pass)';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto print:p-0 print:bg-white">
      <div className="bg-white w-full max-w-3xl rounded-2xl sm:rounded-3xl shadow-2xl border border-amber-200 overflow-hidden my-auto animate-scale-in print:shadow-none print:border-none print:max-w-none">
        {/* Modal Controls (Hidden in Print) */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 print:hidden">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400"/>
            <span className="font-bold text-sm">เกียรติบัตรรับรองการสำเร็จหลักสูตร</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-lg transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4"/>
              <span>พิมพ์ / บันทึก PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-5 h-5"/>
            </button>
          </div>
        </div>

        {/* Certificate Canvas Area */}
        <div className="p-6 sm:p-12 bg-radial from-amber-50/40 via-white to-amber-50/20 text-center relative overflow-hidden print:p-8">
          {/* Ornate Double Border */}
          <div className="border-4 border-double border-amber-600/40 rounded-2xl p-6 sm:p-10 relative bg-white/70 shadow-xs">
            {/* Corner Ornamental Accents */}
            <div className="absolute top-2 left-2 w-6 h-6 border-t-2 border-l-2 border-amber-600"/>
            <div className="absolute top-2 right-2 w-6 h-6 border-t-2 border-r-2 border-amber-600"/>
            <div className="absolute bottom-2 left-2 w-6 h-6 border-b-2 border-l-2 border-amber-600"/>
            <div className="absolute bottom-2 right-2 w-6 h-6 border-b-2 border-r-2 border-amber-600"/>

            {/* Emblem Header */}
            <div className="flex justify-center mb-3">
              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center text-slate-950 shadow-lg border-2 border-white ring-4 ring-amber-100">
                <Award className="w-9 h-9"/>
              </div>
            </div>

            <div className="text-amber-800 font-display font-bold text-xs uppercase tracking-[0.25em] mb-1">
              Certificate of Mathematical Excellence
            </div>
            
            <h1 className="text-xl sm:text-3xl font-bold font-display text-slate-900 tracking-tight mb-2">
              เกียรติบัตรรับรองผลการทดสอบ
            </h1>

            <p className="text-xs text-slate-500 mb-4 font-sans">
              โครงการสื่อการเรียนรู้คณิตศาสตร์พื้นฐานอาชีพเพื่อเสริมสร้างทักษะการคิดคำนวณ (หลักสูตร ปวช.)
            </p>

            <div className="text-xs text-slate-600 mb-1">ขอมอบเกียรติบัตรฉบับนี้เพื่อแสดงว่า</div>

            {/* Recipient Name */}
            <div className="text-2xl sm:text-3xl font-bold text-indigo-950 font-serif border-b-2 border-amber-400/80 pb-2 inline-block px-8 sm:px-12 my-2">
              {user.name}
            </div>

            <div className="text-xs text-slate-500 mb-4 font-medium">
              ระดับชั้น / แผนกวิชา: {user.grade}
            </div>

            {/* Achievement Description */}
            <div className="max-w-xl mx-auto text-xs sm:text-sm text-slate-700 leading-relaxed space-y-2 mb-6">
              <p>
                ได้ผ่านการศึกษาบทเรียนและผ่านการประเมินแบบทดสอบวัดผลสัมฤทธิ์หลังเรียน (Post-test)
              </p>
              <div className="p-3 bg-amber-50/80 border border-amber-200/80 rounded-xl font-medium text-amber-950 inline-block">
                {topic ? (
                  <span>
                    หน่วยการเรียนรู้ที่ {topic.number}: <strong className="font-bold">{topic.title}</strong>
                  </span>
                ) : (
                  <span>
                    ครบถ้วนทั้ง <strong className="font-bold">7 ด้านคณิตศาสตร์พื้นฐานอาชีพ หลักสูตร ปวช.</strong>
                  </span>
                )}
                {score !== undefined && (
                  <span className="block text-xs mt-1 text-indigo-900 font-semibold">
                    ทำคะแนนได้ {score} จาก {total} ข้อ ({percentage}%) • ผลการประเมิน: {gradeLevel}
                  </span>
                )}
              </div>
            </div>

            {/* Signatures & Seal */}
            <div className="pt-6 border-t border-slate-200/80 grid grid-cols-2 sm:grid-cols-3 items-end text-xs text-slate-600 gap-4 mt-6">
              {/* Date & Ref */}
              <div className="text-left font-mono">
                <div className="text-[11px] text-slate-400">วันที่ออกเกียรติบัตร</div>
                <div className="font-semibold text-slate-700">{todayStr}</div>
                <div className="text-[10px] text-slate-400 mt-1">ID: VEC-{user.username.toUpperCase()}-{topic?.number || 'ALL'}</div>
              </div>

              {/* Official Seal */}
              <div className="hidden sm:flex flex-col items-center justify-center">
                <div className="w-14 h-14 rounded-full border-2 border-dashed border-amber-600/60 flex items-center justify-center bg-amber-100/50">
                  <ShieldCheck className="w-7 h-7 text-amber-700"/>
                </div>
                <span className="text-[10px] text-amber-800 font-bold uppercase tracking-wider mt-1">
                  Verified Result
                </span>
              </div>

              {/* Authority */}
              <div className="text-right">
                <div className="font-serif font-bold text-slate-900 text-sm italic">
                  คณะกรรมการวิชาการคณิตศาสตร์พื้นฐานอาชีพ
                </div>
                <div className="text-[11px] text-slate-500">
                  สื่อการเรียนรู้คณิตศาสตร์พื้นฐานอาชีพ (หลักสูตร ปวช.)
                </div>
                <div className="inline-flex items-center gap-1 text-[10px] text-emerald-600 font-bold mt-1">
                  <CheckCircle2 className="w-3 h-3"/> รับรองผลสมบูรณ์
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer actions for screen view */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2 print:hidden">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white rounded-xl transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5"/>
            <span>ย้อนกลับ</span>
          </button>
        </div>
      </div>
    </div>
  );
};

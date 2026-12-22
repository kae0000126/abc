import React from 'react';
import { VOCATIONAL_MATH_CURRICULUM } from '../data/curriculumSpecification';
import { X, BookOpen, Award, CheckCircle2, ShieldCheck, FileText, School, Target, Layers, ArrowLeft } from 'lucide-react';

interface CurriculumFrameworkModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CurriculumFrameworkModal: React.FC<CurriculumFrameworkModalProps> = ({
  isOpen,
  onClose
}) => {
  if (!isOpen) return null;

  const cur = VOCATIONAL_MATH_CURRICULUM;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-200">
              <School className="w-5 h-5"/>
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 border border-indigo-200">
                  รหัสวิชา {cur.courseCode}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  {cur.curriculumLevel} • {cur.curriculumYear}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 font-display">
                มาตรฐานโครงสร้างหลักสูตรและแผนการจัดการเรียนรู้ (Course Syllabus)
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5"/>
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-slate-700 text-sm">
          {/* Institutional Badge */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-indigo-900 via-slate-900 to-indigo-950 text-white border border-indigo-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300">
                <ShieldCheck className="w-4 h-4 text-emerald-400"/>
                <span>{cur.governingBody} • {cur.ministry}</span>
              </div>
              <div className="text-lg font-bold text-white font-display">
                {cur.courseTitleTh} ({cur.courseTitleEn})
              </div>
              <div className="text-xs text-slate-300">
                หน่วยกิตและเวลาเรียน: <span className="font-semibold text-white">{cur.credits}</span> (รวม {cur.totalPeriods} คาบ)
              </div>
            </div>

            <div className="px-3.5 py-2 rounded-xl bg-white/10 backdrop-blur-sm border border-white/20 text-center shrink-0">
              <div className="text-[10px] uppercase font-bold text-indigo-200">มาตรฐานคุณวุฒิ</div>
              <div className="text-xs font-bold text-white">ปวช. หมวดวิชาสมรรถนะแกนกลาง</div>
            </div>
          </div>

          {/* Course Description */}
          <div className="space-y-2 p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center gap-2 font-bold text-slate-900 text-xs uppercase tracking-wider">
              <FileText className="w-4 h-4 text-indigo-600"/>
              <span>คำอธิบายรายวิชา (Course Description)</span>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 text-justify">
              {cur.courseDescription}
            </p>
          </div>

          {/* Objectives & Competencies (2 Columns) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Objectives */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex items-center gap-2 font-bold text-slate-900 text-xs uppercase tracking-wider">
                <Target className="w-4 h-4 text-emerald-600"/>
                <span>จุดประสงค์รายวิชา (Course Objectives)</span>
              </div>
              <ul className="space-y-2 text-xs">
                {cur.courseObjectives.map((obj) => (
                  <li key={obj.id} className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-md bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                      {obj.id}
                    </span>
                    <span className="leading-relaxed text-slate-700">
                      {obj.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Competencies */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex items-center gap-2 font-bold text-slate-900 text-xs uppercase tracking-wider">
                <Award className="w-4 h-4 text-indigo-600"/>
                <span>สมรรถนะรายวิชา (Course Competencies)</span>
              </div>
              <ul className="space-y-2 text-xs">
                {cur.courseCompetencies.map((comp) => (
                  <li key={comp.id} className="flex items-start gap-2">
                    <span className="w-5 h-5 rounded-md bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                      {comp.id}
                    </span>
                    <span className="leading-relaxed text-slate-700">
                      {comp.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Curriculum Specification Table (ตารางวิเคราะห์หลักสูตร) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2 font-bold text-slate-900 text-xs uppercase tracking-wider">
                <Layers className="w-4 h-4 text-indigo-600"/>
                <span>ตารางวิเคราะห์หลักสูตรรายหน่วยและการวัดประเมินผล (Curriculum Specification Matrix)</span>
              </div>
              <span className="text-[11px] text-slate-500 font-medium">
                รวมเวลาเรียน {cur.totalPeriods} คาบ | คะแนนรวม 100 คะแนน
              </span>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 shadow-2xs">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 w-12 text-center">หน่วย</th>
                    <th className="py-2.5 px-3">ชื่อหน่วยการเรียนรู้</th>
                    <th className="py-2.5 px-2 text-center w-16">เวลา (คาบ)</th>
                    <th className="py-2.5 px-2 text-center w-14"title="ด้านความรู้ (Knowledge)">K</th>
                    <th className="py-2.5 px-2 text-center w-14"title="ด้านทักษะกระบวนการ (Practice)">P</th>
                    <th className="py-2.5 px-2 text-center w-14"title="ด้านจิตพิสัย (Attitude)">A</th>
                    <th className="py-2.5 px-2 text-center w-16">รวม</th>
                    <th className="py-2.5 px-3">สาขาวิชาชีพที่ประยุกต์ใช้</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {cur.unitsMatrix.map((u) => (
                    <tr key={u.unitNumber} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2 px-3 text-center font-bold text-indigo-600">
                        {u.unitNumber}
                      </td>
                      <td className="py-2 px-3 font-semibold text-slate-800">
                        {u.unitTitle}
                      </td>
                      <td className="py-2 px-2 text-center font-mono">
                        {u.periods}
                      </td>
                      <td className="py-2 px-2 text-center font-mono text-slate-600">
                        {u.kScore}
                      </td>
                      <td className="py-2 px-2 text-center font-mono text-slate-600">
                        {u.pScore}
                      </td>
                      <td className="py-2 px-2 text-center font-mono text-slate-600">
                        {u.aScore}
                      </td>
                      <td className="py-2 px-2 text-center font-mono font-bold text-indigo-700">
                        {u.totalScore}
                      </td>
                      <td className="py-2 px-3">
                        <div className="flex flex-wrap gap-1">
                          {u.targetVocationalFields.map((f, fIdx) => (
                            <span
                              key={fIdx}
                              className="px-1.5 py-0.5 rounded bg-slate-100 text-[10px] text-slate-600 border border-slate-200"
                            >
                              {f}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Assessment Criteria */}
          <div className="space-y-2 p-4 rounded-2xl bg-amber-50/60 border border-amber-200">
            <div className="flex items-center gap-2 font-bold text-amber-900 text-xs uppercase tracking-wider">
              <Award className="w-4 h-4 text-amber-600"/>
              <span>เกณฑ์การวัดและประเมินผลตามระเบียบ สอศ. (Grading & Assessment Framework)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              {cur.evaluationCriteria.map((crit, cIdx) => (
                <div key={cIdx} className="p-3 rounded-xl bg-white/80 border border-amber-200 space-y-1">
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-xs text-slate-800">
                      {crit.category}
                    </span>
                    <span className="font-mono font-bold text-amber-700 text-xs px-1.5 py-0.5 rounded bg-amber-100">
                      {crit.weight}%
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-snug">
                    {crit.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50/80 flex items-center justify-between shrink-0">
          <div className="text-[11px] text-slate-500">
            มาตรฐานหลักสูตรประกาศนียบัตรวิชาชีพ (ปวช.) สำนักงานคณะกรรมการการอาชีวศึกษา
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
          >
            <ArrowLeft className="w-3.5 h-3.5"/>
            <span>ย้อนกลับ</span>
          </button>
        </div>
      </div>
    </div>
  );
};

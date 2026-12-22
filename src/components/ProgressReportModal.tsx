import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { TOPICS } from '../data/topicsData';
import { Topic } from '../types';
import { CertificateModal } from './CertificateModal';
import { X, Award, CheckCircle, TrendingUp, Printer, Sparkles, BookOpen, GraduationCap, ArrowLeft } from 'lucide-react';

interface ProgressReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ProgressReportModal: React.FC<ProgressReportModalProps> = ({ isOpen, onClose }) => {
  const { user, getOverallStats } = useAuth();
  const [showCertificate, setShowCertificate] = useState(false);
  const [selectedTopicForCert, setSelectedTopicForCert] = useState<Topic | null>(null);
  const [showSpecificCert, setShowSpecificCert] = useState(false);
  const stats = getOverallStats();

  if (!isOpen || !user) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-8 animate-scale-in transition-colors">
        {/* Modal Header */}
        <div className="p-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 text-indigo-400 flex items-center justify-center font-bold">
              <TrendingUp className="w-5 h-5"/>
            </div>
            <div>
              <h3 className="text-lg font-bold font-display">
                รายงานผลการเรียนรู้คณิตศาสตร์พื้นฐานอาชีพ (หลักสูตร ปวช.)
              </h3>
              <p className="text-xs text-slate-400">
                ผู้เรียน: {user.name} • ระดับชั้น: {user.grade}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5"/>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Key Metrics Overview */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
              <span className="text-[11px] text-slate-500 block">บทเรียนที่ผ่านเกณฑ์</span>
              <span className="text-xl font-bold font-mono text-slate-900">
                {stats.completedTopics} / 7
              </span>
            </div>
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
              <span className="text-[11px] text-amber-800 block">คะแนนเฉลี่ยก่อนเรียน</span>
              <span className="text-xl font-bold font-mono text-amber-900">
                {stats.averagePreScore}%
              </span>
            </div>
            <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl">
              <span className="text-[11px] text-indigo-800 block">คะแนนเฉลี่ยหลังเรียน</span>
              <span className="text-xl font-bold font-mono text-indigo-900">
                {stats.averagePostScore}%
              </span>
            </div>
            <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
              <span className="text-[11px] text-emerald-800 block">พัฒนาการเฉลี่ย</span>
              <span className="text-xl font-bold font-mono text-emerald-600">
                {stats.improvementPercent >= 0 ? `+${stats.improvementPercent}%`: `${stats.improvementPercent}%`}
              </span>
            </div>
          </div>

          {/* Toggle Certificate View Button */}
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => setShowCertificate(!showCertificate)}
              className="px-4 py-2 text-xs font-bold rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Award className="w-4 h-4 text-amber-500"/>
              <span>{showCertificate ? 'ดูตารางสรุปผลคะแนน': 'ดูเกียรติบัตรการเรียนรู้ (Certificate)'}</span>
            </button>
          </div>

          {/* Certificate View */}
          {showCertificate ? (
            <div className="p-8 border-4 border-double border-amber-600/30 rounded-3xl bg-amber-50/20 text-center space-y-4 relative overflow-hidden shadow-inner">
              <div className="text-amber-800 font-display font-bold text-xs uppercase tracking-widest">
                Certificate of Mathematical Achievement
              </div>
              <h2 className="text-2xl font-bold text-slate-900 font-display">
                เกียรติบัตรรับรองผลการเรียนรู้คณิตศาสตร์พื้นฐานอาชีพ
              </h2>
              <p className="text-xs text-slate-600">ขอมอบเกียรติบัตรฉบับนี้เพื่อแสดงว่า</p>
              <div className="text-2xl font-bold text-indigo-900 font-serif border-b-2 border-slate-300 pb-2 inline-block px-8">
                {user.name}
              </div>
              <p className="text-xs text-slate-600 max-w-lg mx-auto leading-relaxed">
                ได้ศึกษาบทเรียนคณิตศาสตร์พื้นฐานอาชีพ หลักสูตร ปวช. ครบถ้วน 7 ด้าน และผ่านการประเมินแบบทดสอบวัดผลสัมฤทธิ์ทางการเรียน
                ด้วยผลคะแนนเฉลี่ยหลังเรียน <span className="font-bold text-indigo-700">{stats.averagePostScore}%</span>
              </p>

              <div className="pt-4 flex justify-between items-end text-xs text-slate-500 border-t border-slate-200 mt-6">
                <div>
                  <div>ระดับชั้น: {user.grade}</div>
                  <div>ออกให้ ณ วันที่: {new Date().toLocaleDateString('th-TH')}</div>
                </div>
                <div className="text-right">
                  <div className="font-bold font-display text-indigo-900">สื่อการเรียนรู้คณิตศาสตร์พื้นฐานอาชีพ (ปวช.)</div>
                  <div className="text-[10px]">เพื่อเสริมสร้างทักษะการคิดคำนวณ</div>
                </div>
              </div>
            </div>
          ) : (
            /* Detailed 7 Modules Breakdown Table */
            <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-100/80 text-slate-700 font-semibold border-b border-slate-200">
                  <tr>
                    <th className="p-3">ลำดับ & บทเรียน</th>
                    <th className="p-3 text-center">ก่อนเรียน (Pre-test)</th>
                    <th className="p-3 text-center">หลังเรียน (Post-test)</th>
                    <th className="p-3 text-center">พัฒนาการ</th>
                    <th className="p-3 text-center">สถานะ</th>
                    <th className="p-3 text-center">เกียรติบัตร</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {TOPICS.map((topic) => {
                    const score = user.testScores?.[topic.id];
                    const pre = score?.preTestScore;
                    const post = score?.postTestScore;
                    const diff = pre !== undefined && post !== undefined ? post - pre : null;
                    const diffPercent = diff !== null ? Math.round((diff / (topic.preTest.length || 15)) * 100) : null;

                    return (
                      <tr key={topic.id} className="hover:bg-slate-50 font-mono-math">
                        <td className="p-3 font-sans">
                          <div className="font-bold text-slate-800">
                            {topic.number} — {topic.title}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono">
                            {topic.subtitle}
                          </div>
                        </td>

                        <td className="p-3 text-center">
                          {pre !== undefined ? (
                            <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded font-bold border border-amber-200">
                              {pre} / {score?.preTestTotal || 15}
                            </span>
                          ) : (
                            <span className="text-slate-400 font-sans text-[11px]">- ยังไม่ทำ -</span>
                          )}
                        </td>

                        <td className="p-3 text-center">
                          {post !== undefined ? (
                            <span className="text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded font-bold border border-indigo-200">
                              {post} / {score?.postTestTotal || 15}
                            </span>
                          ) : (
                            <span className="text-slate-400 font-sans text-[11px]">- ยังไม่ทำ -</span>
                          )}
                        </td>

                        <td className="p-3 text-center">
                          {diffPercent !== null ? (
                            <span
                              className={`font-bold ${
                                diffPercent > 0
                                  ? 'text-emerald-600'
                                  : diffPercent === 0
                                  ? 'text-slate-500'
                                  : 'text-red-500'
                              }`}
                            >
                              {diffPercent > 0 ? `+${diffPercent}%`: `${diffPercent}%`}
                            </span>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>

                        <td className="p-3 text-center font-sans">
                          {score?.completed ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full border border-transparent">
                              <CheckCircle className="w-3 h-3"/> ผ่านเกณฑ์
                            </span>
                          ) : post !== undefined ? (
                            <span className="text-[11px] text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full font-medium">
                              รอปรับปรุง
                            </span>
                          ) : (
                            <span className="text-[11px] text-slate-400">
                              ยังไม่สมบูรณ์
                            </span>
                          )}
                        </td>

                        <td className="p-3 text-center font-sans">
                          {post !== undefined ? (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedTopicForCert(topic);
                                setShowSpecificCert(true);
                              }}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 px-2.5 py-1 rounded-lg border border-amber-300 transition-all cursor-pointer shadow-xs"
                              title={`ดูเกียรติบัตรบทเรียนที่ ${topic.number}`}
                            >
                              <GraduationCap className="w-3.5 h-3.5 text-amber-600"/>
                              <span>ดูเกียรติบัตร</span>
                            </button>
                          ) : (
                            <span className="text-slate-300 font-sans text-[11px]">-</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-xs">
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-2 text-slate-600 hover:text-slate-900 border border-slate-300 rounded-xl hover:bg-white transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4"/>
            <span>พิมพ์รายงาน / บันทึก PDF</span>
          </button>
          <button
            type="button"
            onClick={() => {
              if (showCertificate) {
                setShowCertificate(false);
              } else {
                onClose();
              }
            }}
            className="inline-flex items-center gap-1.5 px-5 py-2 font-bold bg-slate-900 text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4"/>
            <span>ย้อนกลับ</span>
          </button>
        </div>
      </div>

      {/* Individual Topic Certificate Modal */}
      <CertificateModal
        isOpen={showSpecificCert}
        onClose={() => {
          setShowSpecificCert(false);
          setSelectedTopicForCert(null);
        }}
        topic={selectedTopicForCert}
        score={selectedTopicForCert ? user.testScores?.[selectedTopicForCert.id]?.postTestScore : undefined}
        total={selectedTopicForCert ? user.testScores?.[selectedTopicForCert.id]?.postTestTotal || 15 : 15}
      />
    </div>
  );
};

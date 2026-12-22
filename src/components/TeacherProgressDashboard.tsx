import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { User, TopicScore } from '../types';
import { TOPICS } from '../data/topicsData';
import { useAuth } from '../context/AuthContext';
import {
  ArrowLeft,
  Users,
  Search,
  RefreshCw,
  CheckCircle2,
  Clock,
  Lock,
  ChevronDown,
  ChevronUp,
  TrendingUp,
  Award,
  AlertCircle,
  BookOpen
} from 'lucide-react';

interface TeacherProgressDashboardProps {
  onBack: () => void;
}

function computeStudentMetrics(student: User) {
  const scores = student.testScores || {};
  const entries = Object.values(scores) as TopicScore[];

  const preTests = entries.filter((s) => s.preTestScore !== undefined && s.preTestTotal);
  const postTests = entries.filter((s) => s.postTestScore !== undefined && s.postTestTotal);
  const completedCount = TOPICS.filter((t) => {
    const s = scores[t.id];
    if (!s) return false;
    if (s.completed) return true;
    if (s.postTestScore !== undefined && s.postTestTotal) {
      return s.postTestScore / s.postTestTotal >= 0.6;
    }
    return false;
  }).length;

  const avgPre =
    preTests.length > 0
      ? Math.round(
          preTests.reduce((acc, s) => acc + ((s.preTestScore || 0) / (s.preTestTotal || 15)) * 100, 0) /
            preTests.length
        )
      : 0;

  const avgPost =
    postTests.length > 0
      ? Math.round(
          postTests.reduce((acc, s) => acc + ((s.postTestScore || 0) / (s.postTestTotal || 15)) * 100, 0) /
            postTests.length
        )
      : 0;

  const gain = postTests.length > 0 && preTests.length > 0 ? avgPost - avgPre : 0;

  return {
    completedCount,
    preCount: preTests.length,
    postCount: postTests.length,
    avgPre,
    avgPost,
    gain,
    progressPercent: Math.round((completedCount / TOPICS.length) * 100),
  };
}

export const TeacherProgressDashboard: React.FC<TeacherProgressDashboardProps> = ({ onBack }) => {
  const { user } = useAuth();
  const [students, setStudents] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [gradeFilter, setGradeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'in_progress' | 'not_started'>('all');
  const [expandedStudentId, setExpandedStudentId] = useState<string | null>(null);

  const fetchStudentsProgress = useCallback(async () => {
    if (!user || user.role !== 'teacher') return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/teacher/students-progress?teacherId=${encodeURIComponent(user.id)}`);
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.students)) {
        setStudents(data.students);
      } else {
        setErrorMsg(data.error || 'ไม่สามารถโหลดข้อมูลนักเรียนได้');
      }
    } catch {
      setErrorMsg('เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchStudentsProgress();
  }, [fetchStudentsProgress]);

  const enrichedStudents = useMemo(() => {
    return students.map((st) => ({
      student: st,
      metrics: computeStudentMetrics(st),
    }));
  }, [students]);

  const classSummary = useMemo(() => {
    const total = enrichedStudents.length;
    if (total === 0) {
      return {
        totalStudents: 0,
        fullyCompletedStudents: 0,
        avgPreClass: 0,
        avgPostClass: 0,
        avgGainClass: 0,
      };
    }

    const fullyCompletedStudents = enrichedStudents.filter((e) => e.metrics.completedCount === TOPICS.length).length;
    const withPre = enrichedStudents.filter((e) => e.metrics.preCount > 0);
    const withPost = enrichedStudents.filter((e) => e.metrics.postCount > 0);

    const avgPreClass =
      withPre.length > 0
        ? Math.round(withPre.reduce((acc, e) => acc + e.metrics.avgPre, 0) / withPre.length)
        : 0;
    const avgPostClass =
      withPost.length > 0
        ? Math.round(withPost.reduce((acc, e) => acc + e.metrics.avgPost, 0) / withPost.length)
        : 0;
    const avgGainClass = withPost.length > 0 && withPre.length > 0 ? avgPostClass - avgPreClass : 0;

    return {
      totalStudents: total,
      fullyCompletedStudents,
      avgPreClass,
      avgPostClass,
      avgGainClass,
    };
  }, [enrichedStudents]);

  const filteredStudents = useMemo(() => {
    return enrichedStudents.filter(({ student, metrics }) => {
      const q = searchQuery.trim().toLowerCase();
      if (q) {
        const matchName = student.name.toLowerCase().includes(q);
        const matchUser = student.username.toLowerCase().includes(q);
        if (!matchName && !matchUser) return false;
      }

      if (gradeFilter !== 'all') {
        if (!student.grade.includes(gradeFilter)) return false;
      }

      if (statusFilter === 'completed' && metrics.completedCount < TOPICS.length) return false;
      if (
        statusFilter === 'in_progress' &&
        (metrics.completedCount === TOPICS.length || (metrics.preCount === 0 && metrics.postCount === 0))
      ) {
        return false;
      }
      if (statusFilter === 'not_started' && (metrics.preCount > 0 || metrics.postCount > 0)) return false;

      return true;
    });
  }, [enrichedStudents, searchQuery, gradeFilter, statusFilter]);

  return (
    <div className="space-y-5 sm:space-y-6 pb-16">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-slate-200">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <button
              id="btn-dashboard-back"
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 hover:text-indigo-600 transition-colors cursor-pointer shadow-2xs whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>ย้อนกลับ</span>
            </button>

            <button
              type="button"
              onClick={fetchStudentsProgress}
              disabled={isLoading}
              className="sm:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer shadow-2xs whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-indigo-600 ${isLoading ? 'animate-spin' : ''}`} />
              <span>รีเฟรช</span>
            </button>
          </div>

          <h1 className="text-lg sm:text-2xl font-bold font-display text-slate-900">
            ระบบติดตามความคืบหน้าและคะแนนนักเรียน
          </h1>
          <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
            ข้อมูลผู้เรียนทุกคนบนเซิร์ฟเวอร์ · เกณฑ์ปลดล็อคบทเรียนถัดไปคือสอบหลังเรียน ≥ 60%
          </p>
        </div>

        <button
          id="btn-refresh-students"
          type="button"
          onClick={fetchStudentsProgress}
          disabled={isLoading}
          className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer shrink-0 shadow-2xs whitespace-nowrap"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-indigo-600 ${isLoading ? 'animate-spin' : ''}`} />
          <span>รีเฟรชข้อมูลล่าสุด</span>
        </button>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>นักเรียนทั้งหมด</span>
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
            {classSummary.totalStudents} คน
          </div>
          <div className="text-[11px] text-slate-500">บัญชีนักเรียนในระบบเซิร์ฟเวอร์</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>ผ่านครบ 7 บทแล้ว</span>
            <Award className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-700">
            {classSummary.fullyCompletedStudents} / {classSummary.totalStudents}
          </div>
          <div className="text-[11px] text-slate-500">ผ่านเกณฑ์หลังเรียน ≥ 60% ทุกหน่วย</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>คะแนนเฉลี่ยก่อนเรียน</span>
            <BookOpen className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-amber-700">
            {classSummary.avgPreClass}%
          </div>
          <div className="text-[11px] text-slate-500">ค่าเฉลี่ย Pre-test ของผู้ที่เริ่มทำ</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-1">
          <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>เฉลี่ยหลังเรียน · พัฒนาการ</span>
            <TrendingUp className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold font-mono tabular-nums text-indigo-700">
              {classSummary.avgPostClass}%
            </span>
            <span
              className={`text-xs font-bold font-mono tabular-nums ${
                classSummary.avgGainClass >= 0 ? 'text-emerald-600' : 'text-red-600'
              }`}
            >
              ({classSummary.avgGainClass >= 0 ? `+${classSummary.avgGainClass}%` : `${classSummary.avgGainClass}%`})
            </span>
          </div>
          <div className="text-[11px] text-slate-500">เทียบก่อนเรียนกับหลังเรียน</div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ค้นหาชื่อนักเรียน หรือชื่อผู้ใช้ (@username)..."
            className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-3 py-2 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:border-indigo-500"
          >
            <option value="all">ทุกระดับชั้น</option>
            <option value="ปวช. 1">ปวช. 1</option>
            <option value="ปวช. 2">ปวช. 2</option>
            <option value="ปวช. 3">ปวช. 3</option>
          </select>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
            {[
              { id: 'all', label: 'ทั้งหมด' },
              { id: 'completed', label: 'จบครบ 7 บท' },
              { id: 'in_progress', label: 'กำลังเรียน' },
              { id: 'not_started', label: 'ยังไม่เริ่ม' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id as any)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Error State */}
      {errorMsg && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-2xs">
        {isLoading ? (
          <div className="p-10 text-center text-xs text-slate-500">
            กำลังโหลดข้อมูลความคืบหน้าของนักเรียนจากเซิร์ฟเวอร์...
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Users className="w-10 h-10 text-slate-300 mx-auto" />
            <div className="text-sm font-bold text-slate-800">ไม่พบข้อมูลนักเรียนที่ตรงตามเงื่อนไข</div>
            <p className="text-xs text-slate-500">
              ลองล้างตัวกรองการค้นหา หรือให้นักเรียนสมัครสมาชิกและเข้าทำแบบทดสอบในระบบ
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                <tr>
                  <th className="py-3.5 px-4">นักเรียน</th>
                  <th className="py-3.5 px-4">ระดับชั้น</th>
                  <th className="py-3.5 px-4">ความคืบหน้า (7 บท)</th>
                  <th className="py-3.5 px-4 text-right">เฉลี่ยก่อนเรียน</th>
                  <th className="py-3.5 px-4 text-right">เฉลี่ยหลังเรียน</th>
                  <th className="py-3.5 px-4 text-right">พัฒนาการ</th>
                  <th className="py-3.5 px-4 text-center">รายละเอียด</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredStudents.map(({ student, metrics }) => {
                  const isExpanded = expandedStudentId === student.id;
                  return (
                    <React.Fragment key={student.id}>
                      <tr
                        onClick={() => setExpandedStudentId(isExpanded ? null : student.id)}
                        className="hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <span className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center text-base shrink-0">
                              {student.avatar || '🎓'}
                            </span>
                            <div className="min-w-0">
                              <div className="font-bold text-slate-900 truncate">{student.name}</div>
                              <div className="text-[11px] text-slate-500 font-mono">@{student.username}</div>
                            </div>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-slate-600 max-w-[200px] truncate">
                          {student.grade}
                        </td>

                        <td className="py-3.5 px-4 min-w-[160px]">
                          <div className="flex items-center justify-between text-[11px] font-mono tabular-nums mb-1">
                            <span className="font-bold text-slate-800">
                              {metrics.completedCount} / {TOPICS.length} บท
                            </span>
                            <span className="text-slate-500">{metrics.progressPercent}%</span>
                          </div>
                          <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                metrics.completedCount === TOPICS.length
                                  ? 'bg-emerald-500'
                                  : 'bg-indigo-600'
                              }`}
                              style={{ width: `${metrics.progressPercent}%` }}
                            />
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-amber-700 font-semibold">
                          {metrics.preCount > 0 ? `${metrics.avgPre}%` : '—'}
                        </td>

                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-indigo-700 font-bold">
                          {metrics.postCount > 0 ? `${metrics.avgPost}%` : '—'}
                        </td>

                        <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold">
                          {metrics.postCount > 0 && metrics.preCount > 0 ? (
                            <span className={metrics.gain >= 0 ? 'text-emerald-600' : 'text-red-600'}>
                              {metrics.gain >= 0 ? `+${metrics.gain}%` : `${metrics.gain}%`}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 text-center">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setExpandedStudentId(isExpanded ? null : student.id);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                          >
                            <span>{isExpanded ? 'ซ่อนรายบท' : 'ดูรายบท'}</span>
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>
                        </td>
                      </tr>

                      {/* Expanded 7-Unit Breakdown Row */}
                      {isExpanded && (
                        <tr className="bg-slate-50/90">
                          <td colSpan={7} className="p-4 sm:p-5 border-t border-slate-200">
                            <div className="text-xs font-bold text-slate-800 mb-3">
                              ผลการเรียนรายหน่วยของ {student.name} (@{student.username})
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                              {TOPICS.map((topic, idx) => {
                                const sc = student.testScores?.[topic.id];
                                const prevTopic = idx > 0 ? TOPICS[idx - 1] : null;
                                const prevScore = prevTopic ? student.testScores?.[prevTopic.id] : null;
                                const unlocked =
                                  idx === 0 ||
                                  Boolean(prevScore?.completed) ||
                                  Boolean(
                                    prevScore?.postTestScore !== undefined &&
                                      prevScore?.postTestTotal &&
                                      prevScore.postTestScore / prevScore.postTestTotal >= 0.6
                                  );

                                const postPct =
                                  sc?.postTestScore !== undefined && sc?.postTestTotal
                                    ? Math.round((sc.postTestScore / sc.postTestTotal) * 100)
                                    : null;
                                const isPassed = Boolean(sc?.completed) || (postPct !== null && postPct >= 60);

                                return (
                                  <div
                                    key={topic.id}
                                    className="p-3 rounded-xl bg-white border border-slate-200 space-y-1.5"
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="font-mono text-[11px] font-bold text-slate-600">
                                        บทที่ {topic.number}
                                      </span>
                                      {isPassed ? (
                                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                          ผ่านแล้ว
                                        </span>
                                      ) : unlocked ? (
                                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700">
                                          <Clock className="w-3.5 h-3.5 text-amber-500" />
                                          กำลังเรียน
                                        </span>
                                      ) : (
                                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                                          <Lock className="w-3.5 h-3.5 text-slate-400" />
                                          ล็อคอยู่
                                        </span>
                                      )}
                                    </div>

                                    <div className="text-xs font-semibold text-slate-900 truncate">
                                      {topic.title}
                                    </div>

                                    <div className="flex items-center justify-between text-[11px] font-mono tabular-nums pt-1 border-t border-slate-100">
                                      <span className="text-slate-500">
                                        ก่อน:{' '}
                                        <strong className="text-amber-700">
                                          {sc?.preTestScore !== undefined
                                            ? `${sc.preTestScore}/${sc.preTestTotal || 15}`
                                            : '-'}
                                        </strong>
                                      </span>
                                      <span className="text-slate-500">
                                        หลัง:{' '}
                                        <strong className="text-indigo-700">
                                          {sc?.postTestScore !== undefined
                                            ? `${sc.postTestScore}/${sc.postTestTotal || 15} (${postPct}%)`
                                            : '-'}
                                        </strong>
                                      </span>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

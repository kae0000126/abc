import React, { useState, useEffect } from 'react';
import { useAuth, AccountPreview } from '../context/AuthContext';
import { UserRole } from '../types';
import {
  BookOpen,
  CheckCircle,
  ArrowLeft,
  ArrowRight,
  UserCheck,
  Sparkles,
  Lock,
  User as UserIcon,
  X,
  Eye,
  EyeOff,
  KeyRound,
  ShieldAlert,
  GraduationCap,
  Users
} from 'lucide-react';

const STUDENT_AVATARS = ['🎓', '🧑‍🎓', '👩‍🎓', '📐', '🧠', '🚀', '⭐', '🦁'];
const TEACHER_AVATARS = ['👨‍🏫', '👩‍🏫', '🧑‍🏫', '📚', '🏫', '🔬', '🧭', '🖋️'];

const STUDENT_GRADES = [
  'ปวช. 1 (ประกาศนียบัตรวิชาชีพ ชั้นปีที่ 1)',
  'ปวช. 2 (ประกาศนียบัตรวิชาชีพ ชั้นปีที่ 2)',
  'ปวช. 3 (ประกาศนียบัตรวิชาชีพ ชั้นปีที่ 3)',
  'หลักสูตรประกาศนียบัตรวิชาชีพ (ปวช.)'
];

const TEACHER_POSITIONS = [
  'ครูผู้สอนคณิตศาสตร์พื้นฐานอาชีพ',
  'หัวหน้าแผนกวิชาสามัญสัมพันธ์',
  'อาจารย์ที่ปรึกษา ปวช.',
  'ครูผู้ช่วย / อาจารย์ประจำวิชา'
];

interface AuthScreenProps {
  onClose?: () => void;
  onSuccessLogin?: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onClose, onSuccessLogin }) => {
  const {
    login,
    register,
    resetPassword,
    findUserForReset,
    getStoredAccounts,
    demoLogin,
    isAuthenticated
  } = useAuth();

  const [selectedRole, setSelectedRole] = useState<UserRole>('student');
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  // Form states
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [grade, setGrade] = useState(STUDENT_GRADES[0]);
  const [selectedAvatar, setSelectedAvatar] = useState(STUDENT_AVATARS[0]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Forgot password modal states
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [verifiedUser, setVerifiedUser] = useState<AccountPreview | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [storedAccounts, setStoredAccounts] = useState<AccountPreview[]>([]);

  const handleRoleChange = (role: UserRole) => {
    setSelectedRole(role);
    setErrorMessage(null);
    if (role === 'student') {
      setGrade(STUDENT_GRADES[0]);
      setSelectedAvatar(STUDENT_AVATARS[0]);
    } else {
      setGrade(TEACHER_POSITIONS[0]);
      setSelectedAvatar(TEACHER_AVATARS[0]);
    }
  };

  useEffect(() => {
    if (showForgotModal) {
      getStoredAccounts().then((list) => setStoredAccounts(list));
    }
  }, [showForgotModal, getStoredAccounts]);

  const handleOpenForgot = () => {
    setResetIdentifier(username || '');
    setVerifiedUser(null);
    setNewPassword('');
    setConfirmPassword('');
    setModalError(null);
    setShowForgotModal(true);
  };

  const handleSelectAccountForReset = async (accUsername: string) => {
    setResetIdentifier(accUsername);
    const res = await findUserForReset(accUsername);
    if (res.found && res.userPreview) {
      setVerifiedUser(res.userPreview);
      setModalError(null);
    }
  };

  const handleResetSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (!resetIdentifier.trim()) {
      setModalError('กรุณาระบุชื่อผู้ใช้ (Username) หรืออีเมล');
      return;
    }

    const res = await findUserForReset(resetIdentifier.trim());
    if (!res.found || !res.userPreview) {
      setModalError(res.error || 'ไม่พบบัญชีผู้ใช้ที่ตรงกับข้อมูลนี้ในระบบ');
      setVerifiedUser(null);
    } else {
      setVerifiedUser(res.userPreview);
      setModalError(null);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (!verifiedUser) return;
    if (!newPassword) {
      setModalError('กรุณาระบุรหัสผ่านใหม่');
      return;
    }
    if (newPassword.length < 4) {
      setModalError('รหัสผ่านต้องมีความยาวอย่างน้อย 4 ตัวอักษร');
      return;
    }
    if (newPassword !== confirmPassword) {
      setModalError('รหัสผ่านใหม่และการยืนยันรหัสผ่านไม่ตรงกัน');
      return;
    }

    const res = await resetPassword(verifiedUser.username, newPassword);
    if (!res.success) {
      setModalError(res.error || 'ไม่สามารถรีเซ็ตรหัสผ่านได้ กรุณาลองใหม่อีกครั้ง');
    } else {
      setShowForgotModal(false);
      setSelectedRole(verifiedUser.role || 'student');
      setUsername(verifiedUser.username);
      setPassword(newPassword);
      setSuccessMessage(
        `รีเซ็ตรหัสผ่านบัญชี "${verifiedUser.username}" สำเร็จเรียบร้อยแล้ว สามารถกดเข้าสู่ระบบได้ทันที`
      );
      setErrorMessage(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (authMode === 'register') {
      if (!name.trim() || !username.trim() || !password) {
        setErrorMessage('กรุณากรอกข้อมูลให้ครบถ้วนทุกช่อง');
        setSuccessMessage(null);
        return;
      }
      if (password.length < 4) {
        setErrorMessage('รหัสผ่านต้องมีความยาวอย่างน้อย 4 ตัวอักษร');
        setSuccessMessage(null);
        return;
      }

      setIsSubmitting(true);
      const trimmedUser = username.trim();
      const res = await register(name, trimmedUser, '', password, selectedRole, grade, selectedAvatar);
      setIsSubmitting(false);

      if (!res.success) {
        setErrorMessage(res.error || 'เกิดข้อผิดพลาดในการสร้างบัญชี');
        setSuccessMessage(null);
      } else {
        const roleLabel = selectedRole === 'teacher' ? 'ครูผู้สอน' : 'นักเรียน';
        setSuccessMessage(
          `สร้างบัญชี${roleLabel}สำเร็จเรียบร้อยแล้ว กรุณาเข้าสู่ระบบด้วยชื่อผู้ใช้ "${trimmedUser}"`
        );
        setErrorMessage(null);
        setAuthMode('login');
        setUsername(trimmedUser);
        setPassword('');
      }
    } else {
      if (!username.trim() || !password) {
        setErrorMessage('กรุณากรอกชื่อผู้ใช้และรหัสผ่าน');
        return;
      }

      setIsSubmitting(true);
      const res = await login(username, password, selectedRole);
      setIsSubmitting(false);

      if (!res.success) {
        setErrorMessage(res.error || 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง');
        setSuccessMessage(null);
      } else {
        setErrorMessage(null);
        setSuccessMessage(null);
        if (onSuccessLogin) {
          onSuccessLogin();
        } else if (onClose) {
          onClose();
        }
      }
    }
  };

  const handleDemoLogin = async (role: UserRole) => {
    setErrorMessage(null);
    setIsSubmitting(true);
    const res = await demoLogin(role);
    setIsSubmitting(false);
    if (!res.success) {
      setErrorMessage(res.error || 'เข้าใช้งานบัญชีตัวอย่างไม่สำเร็จ');
      return;
    }
    if (onSuccessLogin) {
      onSuccessLogin();
    } else if (onClose) {
      onClose();
    }
  };

  const avatars = selectedRole === 'teacher' ? TEACHER_AVATARS : STUDENT_AVATARS;
  const gradeOptions = selectedRole === 'teacher' ? TEACHER_POSITIONS : STUDENT_GRADES;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-center items-center px-4 py-8">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-lg p-6 sm:p-8 relative">
        {isAuthenticated && onClose && (
          <div className="flex items-center justify-between mb-4">
            <button
              id="btn-auth-back"
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>ย้อนกลับ</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
              title="ปิดหน้าต่าง"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Brand header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-indigo-600 text-white mb-3 shadow-sm">
            <BookOpen className="w-6 h-6" />
          </div>
          <h1 className="text-xl sm:text-2xl font-bold font-display tracking-tight text-slate-900 leading-snug">
            สื่อการเรียนรู้คณิตศาสตร์พื้นฐานอาชีพ
          </h1>
          <p className="text-slate-500 text-xs mt-1">
            หลักสูตร ปวช. 20000-1401 · เลือกประเภทบัญชีเพื่อเข้าสู่ระบบ
          </p>
        </div>

        {/* Role Selector (Student vs Teacher) */}
        <div className="mb-4">
          <div className="text-[11px] font-bold text-slate-600 mb-1.5">
            ประเภทบัญชีผู้ใช้งาน
          </div>
          <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl border border-slate-200 gap-1">
            <button
              id="btn-role-student"
              type="button"
              onClick={() => handleRoleChange('student')}
              className={`py-2.5 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                selectedRole === 'student'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="w-4 h-4" />
              <span>บัญชีนักเรียน</span>
            </button>
            <button
              id="btn-role-teacher"
              type="button"
              onClick={() => handleRoleChange('teacher')}
              className={`py-2.5 px-3 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                selectedRole === 'teacher'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>บัญชีครูผู้สอน</span>
            </button>
          </div>
          <p className="text-[11px] text-slate-500 mt-1.5 leading-snug">
            {selectedRole === 'student'
              ? 'สำหรับผู้เรียน: เรียนตามลำดับบทที่ 1–7 บันทึกคะแนน และปลดล็อคบทถัดไปเมื่อสอบหลังเรียน ≥ 60%'
              : 'สำหรับครูผู้สอน: ดูคะแนนนักเรียนทุกคน อัปโหลด/ลบคลิปสอน และเปิดดูทุกบทได้ไม่ติดล็อค'}
          </p>
        </div>

        {/* Login / Register Mode Tabs */}
        <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-xl mb-5 border border-slate-200 gap-1">
          <button
            id="tab-login"
            type="button"
            onClick={() => {
              setAuthMode('login');
              setErrorMessage(null);
            }}
            className={`py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${
              authMode === 'login'
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            เข้าสู่ระบบ
          </button>
          <button
            id="tab-register"
            type="button"
            onClick={() => {
              setAuthMode('register');
              setErrorMessage(null);
              setSuccessMessage(null);
            }}
            className={`py-2 text-xs sm:text-sm font-semibold rounded-lg transition-all cursor-pointer ${
              authMode === 'register'
                ? 'bg-white text-slate-900 shadow-xs border border-slate-200'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            สร้างบัญชีใหม่
          </button>
        </div>

        {/* Success notification */}
        {successMessage && (
          <div
            id="alert-auth-success"
            className="mb-4 p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-900 text-xs flex items-start gap-2.5"
          >
            <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold">ดำเนินการสำเร็จ</div>
              <div className="mt-0.5 leading-relaxed">{successMessage}</div>
            </div>
          </div>
        )}

        {/* Error notification */}
        {errorMessage && (
          <div
            id="alert-auth-error"
            className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-start gap-2"
          >
            <ShieldAlert className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {authMode === 'register' && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {selectedRole === 'teacher' ? 'ชื่อ-นามสกุลครูผู้สอน' : 'ชื่อ-นามสกุลนักเรียน'}
                </label>
                <div className="relative">
                  <UserCheck className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="input-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={
                      selectedRole === 'teacher' ? 'เช่น อ.วิชัย ใจดี' : 'เช่น สมเกียรติ ตั้งใจเรียน'
                    }
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {selectedRole === 'teacher' ? 'ตำแหน่ง / กลุ่มสาระที่สอน' : 'ระดับชั้นเรียน'}
                </label>
                <select
                  id="select-grade"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
                >
                  {gradeOptions.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  เลือกรูปประจำตัว (Avatar)
                </label>
                <div className="flex gap-1.5 justify-between bg-slate-50 p-2 rounded-xl border border-slate-200">
                  {avatars.map((av) => (
                    <button
                      key={av}
                      type="button"
                      onClick={() => setSelectedAvatar(av)}
                      className={`w-9 h-9 text-lg flex items-center justify-center rounded-lg transition-transform cursor-pointer ${
                        selectedAvatar === av
                          ? 'bg-indigo-600 scale-110 shadow-xs'
                          : 'hover:bg-slate-200'
                      }`}
                    >
                      {av}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              ชื่อผู้ใช้ (Username)
            </label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="input-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder={
                  selectedRole === 'teacher' ? 'เช่น teacher01' : 'เช่น student01'
                }
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
                required
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-slate-700">
                รหัสผ่าน (Password)
              </label>
              {authMode === 'login' && (
                <button
                  id="btn-forgot-password"
                  type="button"
                  onClick={handleOpenForgot}
                  className="text-xs text-indigo-600 hover:text-indigo-700 font-medium cursor-pointer flex items-center gap-1 hover:underline"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>ลืมรหัสผ่าน</span>
                </button>
              )}
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="input-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="ความยาวอย่างน้อย 4 ตัวอักษร"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-10 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
                title={showPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            id="btn-submit-auth"
            type="submit"
            disabled={isSubmitting}
            className={`w-full text-white font-semibold py-3 rounded-xl shadow-sm flex items-center justify-center gap-2 transition-all mt-4 cursor-pointer disabled:opacity-60 ${
              selectedRole === 'teacher'
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            <span>
              {isSubmitting
                ? 'กำลังดำเนินการ...'
                : authMode === 'register'
                ? `ยืนยันสร้างบัญชี${selectedRole === 'teacher' ? 'ครูผู้สอน' : 'นักเรียน'}`
                : `เข้าสู่ระบบ (${selectedRole === 'teacher' ? 'ครูผู้สอน' : 'นักเรียน'})`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Quick Demo Login Options */}
        <div className="mt-6 pt-5 border-t border-slate-200 space-y-2.5">
          <div className="text-center">
            <span className="text-xs text-slate-500">หรือทดลองเข้าใช้งานระบบด่วนตามบทบาท</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              id="btn-demo-login"
              type="button"
              disabled={isSubmitting}
              onClick={() => handleDemoLogin('student')}
              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 font-semibold py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer text-xs whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span>บัญชีตัวอย่าง: นักเรียน</span>
            </button>
            <button
              id="btn-demo-teacher-login"
              type="button"
              disabled={isSubmitting}
              onClick={() => handleDemoLogin('teacher')}
              className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-semibold py-2.5 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer text-xs whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>บัญชีตัวอย่าง: ครูผู้สอน</span>
            </button>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 w-full max-w-md rounded-2xl shadow-2xl p-6 relative">
            <button
              type="button"
              onClick={() => setShowForgotModal(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900">กู้คืนและตั้งรหัสผ่านใหม่</h2>
                <p className="text-xs text-slate-500">ระบุชื่อผู้ใช้เพื่อตั้งรหัสผ่านใหม่ได้ทันที</p>
              </div>
            </div>

            {modalError && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 text-red-500" />
                <span>{modalError}</span>
              </div>
            )}

            {!verifiedUser ? (
              <form onSubmit={handleResetSearch} className="space-y-4">
                {storedAccounts.length > 0 && (
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
                    <span className="text-[11px] text-slate-600 font-semibold block mb-2">
                      บัญชีในระบบ ({storedAccounts.length} บัญชี) — คลิกเพื่อเลือก:
                    </span>
                    <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                      {storedAccounts.map((acc) => (
                        <button
                          key={acc.username}
                          type="button"
                          onClick={() => handleSelectAccountForReset(acc.username)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 rounded-lg text-xs text-slate-700 transition-colors cursor-pointer"
                        >
                          <span>{acc.avatar}</span>
                          <span className="font-medium text-slate-900">{acc.name}</span>
                          <span className="text-[10px] text-slate-500 font-mono">
                            (@{acc.username} · {acc.role === 'teacher' ? 'ครู' : 'นักเรียน'})
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    ชื่อผู้ใช้ (Username) หรืออีเมล
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="input-modal-reset-identifier"
                      type="text"
                      value={resetIdentifier}
                      onChange={(e) => setResetIdentifier(e.target.value)}
                      placeholder="เช่น student01 หรือ teacher01"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
                      required
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="flex-1 py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer inline-flex items-center justify-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>ย้อนกลับ</span>
                  </button>
                  <button
                    id="btn-modal-search-account"
                    type="submit"
                    className="flex-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 px-4 rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5 text-xs sm:text-sm"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>ค้นหาบัญชีผู้ใช้</span>
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleResetSubmit} className="space-y-4">
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-indigo-100 text-2xl flex items-center justify-center">
                    {verifiedUser.avatar || '🎓'}
                  </div>
                  <div className="text-xs flex-1 min-w-0">
                    <div className="font-bold text-slate-900 text-sm truncate">{verifiedUser.name}</div>
                    <div className="text-slate-600 mt-0.5">
                      @{verifiedUser.username} · {verifiedUser.role === 'teacher' ? 'ครูผู้สอน' : 'นักเรียน'}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    รหัสผ่านใหม่ (New Password)
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="input-modal-new-password"
                      type={showNewPassword ? 'text' : 'password'}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="ความยาวอย่างน้อย 4 ตัวอักษร"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-10 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 p-0.5 cursor-pointer"
                    >
                      {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    ยืนยันรหัสผ่านใหม่อีกครั้ง
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="input-modal-confirm-password"
                      type={showNewPassword ? 'text' : 'password'}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="กรอกรหัสผ่านใหม่อีกครั้งให้ตรงกัน"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
                      required
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setVerifiedUser(null)}
                    className="flex-1 py-2.5 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer inline-flex items-center justify-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>ย้อนกลับ</span>
                  </button>
                  <button
                    id="btn-modal-confirm-reset"
                    type="submit"
                    className="flex-2 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>บันทึกรหัสผ่านใหม่</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

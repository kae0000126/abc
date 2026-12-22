import React, { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  public props: Props;
  public state: State = {
    hasError: false,
    error: null,
  };

  constructor(props: Props) {
    super(props);
    this.props = props;
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error in Vocational Math application:', error, errorInfo);
  }

  private handleReset = () => {
    try {
      localStorage.clear();
    } catch {
      // ignore
    }
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md w-full bg-slate-800/90 border border-slate-700 p-8 rounded-2xl shadow-2xl">
            <div className="w-16 h-16 bg-red-500/20 border border-red-500/40 text-red-400 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
              ⚠️
            </div>
            <h1 className="text-xl font-bold text-white mb-2 leading-snug">
              สื่อการเรียนรู้คณิตศาสตร์พื้นฐานอาชีพ (ปวช.)
            </h1>
            <p className="text-slate-300 text-sm mb-6 leading-relaxed">
              ขออภัย เกิดข้อขัดข้องชั่วคราวในการโหลดข้อมูลบนอุปกรณ์หรือเบราว์เซอร์ของคุณ
            </p>
            <button
              onClick={this.handleReset}
              className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-3 rounded-xl transition-colors shadow-lg cursor-pointer"
            >
              รีเฟรชหน้าเว็บเพื่อเข้าใช้งานใหม่
            </button>
            {this.state.error && (
              <details className="mt-4 text-left text-xs text-slate-500 bg-slate-950 p-3 rounded-lg overflow-auto max-h-32">
                <summary className="cursor-pointer text-slate-400">รายละเอียดข้อผิดพลาด</summary>
                <pre className="mt-2 text-red-400">{this.state.error.message}</pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

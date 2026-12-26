import { Component, type ErrorInfo, type ReactNode } from 'react';

interface State {
  hasError: boolean;
  message: string;
}

/**
 * Top-level React Error Boundary so an unexpected runtime or WebGL error
 * never leaves visitors staring at a blank white page.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error?.message || 'Unexpected error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App crashed safely caught by ErrorBoundary:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          style={{
            minHeight: '100svh',
            background: '#0b0a09',
            color: '#ece8df',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 28,
            textAlign: 'center',
            fontFamily: 'Manrope, system-ui, sans-serif',
            gap: 14,
          }}
        >
          <h1 style={{ margin: 0, fontSize: 24 }}>حدث خطأ غير متوقع في الصفحة</h1>
          <p style={{ margin: 0, opacity: 0.7, maxWidth: 420, fontSize: 14 }}>
            يمكنك إعادة تحميل الصفحة أو مسح المسودة المحلية إذا كان السبب بيانات غير صالحة.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              type="button"
              className="pill pill-acid"
              onClick={() => window.location.reload()}
            >
              إعادة تحميل الصفحة
            </button>
            <button
              type="button"
              className="pill"
              onClick={() => {
                try {
                  localStorage.removeItem('hamdy_portfolio_projects_draft_v1');
                  localStorage.removeItem('hamdy_portfolio_cv_draft_v1');
                } catch {
                  // ignore
                }
                window.location.hash = 'home';
                window.location.reload();
              }}
            >
              إصلاح تلقائي وإعادة فتح
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

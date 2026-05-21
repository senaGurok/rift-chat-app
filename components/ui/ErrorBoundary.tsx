// RISK: 🟢 LOW - Production ready
import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import GlassPane from './GlassPane';
import Button from './Button';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

// Using declaration merging to ensure TypeScript recognizes Component properly
interface ErrorBoundary {
  state: State;
  props: Props;
  setState: (state: Partial<State>) => void;
}

class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    error: null
  };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('Uncaught error:', error, errorInfo);
  }

  handleReset = (): void => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  handleReload = (): void => {
    window.location.reload();
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full flex items-center justify-center bg-[#0a0a0c] p-4 relative overflow-hidden">
          {/* Background Glitch Effects */}
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none" />
          <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-red-900/20 rounded-full blur-[120px] pointer-events-none" />

          <GlassPane className="max-w-lg w-full p-8 text-center border-danger/30 shadow-[0_0_50px_rgba(220,38,38,0.2)]" intensity="strong">
            <div className="w-20 h-20 bg-danger/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-danger/20 animate-pulse">
              <AlertTriangle size={40} className="text-danger" />
            </div>

            <h1 className="text-3xl font-black text-white mb-2 tracking-tight">KRİTİK HATA</h1>
            <p className="text-danger-muted font-mono text-xs mb-6 bg-red-950/30 p-2 rounded border border-red-900/50">
              ERR_RIFT_CORE_DUMP: {this.state.error?.message || 'Unknown Exception'}
            </p>

            <p className="text-foreground-secondary mb-8 text-sm leading-relaxed">
              Nöro-bağlantıda beklenmedik bir kopma yaşandı. Protokoller güvenlik moduna geçti.
              Lütfen sistemi yeniden başlatın.
            </p>

            <div className="flex gap-4 justify-center">
              <Button onClick={this.handleReload} leftIcon={<RefreshCw size={18} />}>
                Yeniden Başlat
              </Button>
              <Button variant="secondary" onClick={this.handleReset} leftIcon={<Home size={18} />}>
                Ana Üs
              </Button>
            </div>
          </GlassPane>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
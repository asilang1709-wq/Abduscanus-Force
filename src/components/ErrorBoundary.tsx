import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

function parseFriendlyErrorMessage(rawMessage: string): string {
  try {
    const parsed = JSON.parse(rawMessage) as {
      error?: string;
      operationType?: string;
    };
    if (parsed && typeof parsed.error === 'string') {
      if (
        parsed.error.toLowerCase().includes('permission') ||
        parsed.error.toLowerCase().includes('insufficient')
      ) {
        return 'No tienes permisos suficientes para acceder a este recurso en la nube o tu sesión ha caducado.';
      }
      return 'Se ha producido un error de sincronización con tus datos en la nube.';
    }
  } catch {
    // Raw message is not structured JSON
  }
  return 'Ha ocurrido un error inesperado en la aplicación. Puedes recargar para continuar de forma segura.';
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: parseFriendlyErrorMessage(error.message),
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('ErrorBoundary caught error:', error, info);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[100dvh] bg-[#080B12] text-white flex items-center justify-center px-4 py-10">
          <div
            role="alert"
            className="w-full max-w-md rounded-2xl bg-[#111827] border border-red-500/35 p-6 sm:p-8 text-center space-y-5"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/15 text-red-400">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-[#55B6FF]">
                ABDUSCANUS FORCE
              </p>
              <h1 className="mt-2 font-display text-xl font-bold text-white">
                Error inesperado
              </h1>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                {this.state.message}
              </p>
            </div>
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-[#287BFF] hover:bg-[#1e6ae6] text-white text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#55B6FF]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Recargar aplicación</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

import { Component } from "react";

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, info: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error("App render error:", error, info);
    this.setState({ error, info });
  }

  render() {
    if (this.state.hasError) {
      const msg = this.state.error?.message || String(this.state.error || "Unknown error");
      const stack = this.state.info?.componentStack || this.state.error?.stack || "";
      return (
        <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-navy text-center px-6 overflow-auto py-10">
          <div className="font-serif text-3xl text-gold mb-3">Something went wrong</div>
          <p className="text-white/60 max-w-md mb-6">
            We hit an unexpected error. Please reload the page — your data is safe.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-8 py-3 rounded-full bg-gold text-navy font-semibold hover:bg-gold-bright transition-colors mb-6"
            data-testid="error-reload-btn"
          >
            Reload
          </button>
          <details className="max-w-2xl w-full text-left" open>
            <summary className="text-gold/80 cursor-pointer mb-2" data-testid="error-details-summary">
              Technical details
            </summary>
            <pre
              data-testid="error-message"
              className="text-xs text-red-300 whitespace-pre-wrap break-words bg-black/30 border border-red-400/20 rounded-lg p-4 max-h-72 overflow-auto"
            >
              {msg}
              {"\n"}
              {stack}
            </pre>
          </details>
        </div>
      );
    }
    return this.props.children;
  }
}

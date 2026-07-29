import { Component } from "react";

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error("App render error:", error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-navy text-center px-6">
          <div className="font-serif text-3xl text-gold mb-3">Something went wrong</div>
          <p className="text-white/60 max-w-md mb-8">
            We hit an unexpected error. Please reload the page — your data is safe.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-8 py-3 rounded-full bg-gold text-navy font-semibold hover:bg-gold-bright transition-colors"
            data-testid="error-reload-btn"
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

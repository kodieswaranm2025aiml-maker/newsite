import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('UI crashed:', error, info);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-ink-50 p-6 text-center">
        <div className="text-6xl">🍳</div>
        <h1 className="font-display text-3xl font-bold">Something burnt in the kitchen</h1>
        <p className="max-w-md text-ink-500">An unexpected error happened. Reloading the page usually fixes it.</p>
        <button className="btn-primary" onClick={() => window.location.assign('/')}>
          Back to home
        </button>
      </div>
    );
  }
}

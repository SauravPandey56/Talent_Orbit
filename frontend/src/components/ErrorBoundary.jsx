import React from "react";

export default class ErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("App error:", error, info?.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="page grid min-h-screen content-center justify-items-start gap-2 py-16">
        <h1 className="text-title">This page stopped working</h1>
        <p className="max-w-md text-ink-2">Reloading usually fixes it. If it happens again, tell us what you were doing through the contact form on the home page.</p>
        <button type="button" className="btn btn-primary mt-4" onClick={() => window.location.reload()}>Reload page</button>
      </main>
    );
  }
}

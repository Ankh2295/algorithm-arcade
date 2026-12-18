import { Component, StrictMode, type ErrorInfo, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Algorithm Arcade could not render.', error, info.componentStack);
  }

  render() {
    if (this.state.failed) {
      return (
        <main className="error-screen">
          <h1>Something interrupted the experiment.</h1>
          <p>Reload to start fresh. Your saved daily results will stay on this device.</p>
          <button className="button primary" onClick={() => window.location.reload()}>
            Reload arcade
          </button>
        </main>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>,
);

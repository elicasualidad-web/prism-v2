import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('[Prism ErrorBoundary]', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          background: '#F6F3ED',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'monospace',
          gap: '16px',
          padding: '32px',
        }}>
          <div style={{ fontSize: '11px', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#8C8882' }}>
            Prism
          </div>
          <div style={{ fontSize: '14px', color: '#2D2A26', maxWidth: '600px', textAlign: 'center' }}>
            Something went wrong. Please refresh to continue.
          </div>
          {this.state.error && (
            <div style={{ fontSize: '11px', color: '#8C8882', maxWidth: '600px', wordBreak: 'break-word', textAlign: 'center', marginTop: '8px' }}>
              Error: {this.state.error.toString()}
            </div>
          )}
          <button
            onClick={() => window.location.reload()}
            style={{
              marginTop: '8px',
              padding: '8px 20px',
              border: '1px solid #2D2A26',
              background: 'transparent',
              color: '#2D2A26',
              fontSize: '12px',
              cursor: 'pointer',
              borderRadius: '8px',
            }}
          >
            Refresh
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

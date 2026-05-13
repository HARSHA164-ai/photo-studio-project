import React from 'react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // log full error for debugging
    console.error('Captured error in ErrorBoundary:', error, errorInfo);
    this.setState({ error, errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#050505] text-white">
          <div className="max-w-2xl text-center">
            <h2 className="text-2xl font-bold mb-3">Something went wrong</h2>
            <p className="text-gray-300 mb-4">The application encountered an error. Details are logged to the console for debugging.</p>
            <details className="text-left text-xs text-gray-400 whitespace-pre-wrap bg-black/40 p-3 rounded">
              {this.state.error && String(this.state.error)}
              {this.state.errorInfo && '\n\n' + (this.state.errorInfo.componentStack || '')}
            </details>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

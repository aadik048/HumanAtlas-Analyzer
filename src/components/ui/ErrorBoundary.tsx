import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import { logEvent } from '../../utils/logger'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  message: string
}

/**
 * Catches render errors from the 3D scene or interface and offers a recovery
 * path instead of a blank page. The error details are logged for development.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' }

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return {
      hasError: true,
      message: error instanceof Error ? error.message : 'Unknown rendering error',
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    logEvent('error.boundary', {
      severity: 'error',
      message: error.message,
      componentStack: info.componentStack ?? '',
    })
    // Keep a copy in the console for debugging.
    console.error('[ATLAS] Render error caught by boundary:', error, info.componentStack)
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, message: '' })
  }

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children

    return (
      <div className="crash-screen" role="alert">
        <div className="crash-card glass-panel">
          <div className="crash-card__icon">
            <AlertTriangle size={22} />
          </div>
          <div className="eyebrow eyebrow--tight">Recoverable error</div>
          <h1>Something interrupted the atlas</h1>
          <p>
            The 3D view or interface hit an unexpected error. You can try to restore the view, or
            reload the page. Saved chats in this browser are not affected.
          </p>
          <pre className="crash-card__detail mono">{this.state.message}</pre>
          <div className="crash-card__actions">
            <button type="button" className="btn-primary" onClick={this.handleReset}>
              <RefreshCw size={14} />
              Try again
            </button>
            <button type="button" className="btn-secondary" onClick={() => window.location.reload()}>
              Reload page
            </button>
          </div>
          <p className="crash-card__hint">
            If this repeats on a phone or older computer, switch Quality to Medium or Low in the top
            bar, or enable WebGL 2 in the browser.
          </p>
        </div>
      </div>
    )
  }
}

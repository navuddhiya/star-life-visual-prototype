/**
 * The last thing standing if the room fails to draw.
 *
 * Styled from `index.css` rather than `shell.css`, because the thing that
 * imports `shell.css` is exactly what may have just crashed. It was the only
 * live file left using Tailwind, and rewriting it is what let the whole
 * styling system come out.
 *
 * It says what to do — a reload is the honest advice for a local-first app —
 * and it shows the stack, because the person reading this is the person
 * building it.
 */

import { AlertTriangle, RotateCcw } from "lucide-react";
import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="sl-crash">
        <div className="sl-crash-inner">
          <AlertTriangle size={40} color="#d9a54e" aria-hidden="true" />
          <h2>The room did not open</h2>
          <p>
            Nothing you have done is lost — everything is saved on this device, not in the page.
            Reloading usually fixes it.
          </p>
          <pre>{this.state.error?.stack}</pre>
          <button type="button" onClick={() => window.location.reload()}>
            <RotateCcw size={15} aria-hidden="true" />
            Reload
          </button>
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;

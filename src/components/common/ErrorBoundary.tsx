import React, { type ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

/**
 * React Error Boundary Component
 * Catches render errors from child components and displays fallback UI
 * Prevents entire app from crashing due to component errors
 */
export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  static getDerivedStateFromError(_error: Error): Partial<ErrorBoundaryState> {
    // Update state so that the next render will show the fallback UI
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    // Log error details for debugging
    console.error("Error caught by boundary:", error);
    console.error("Error info:", errorInfo);

    // Update state with full error details
    this.setState({
      error,
      errorInfo,
    });

    // TODO: Send error to external service (e.g., Sentry) when configured
    // logErrorToService(error, errorInfo);
  }

  handleReset = (): void => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "100vh",
            backgroundColor: "var(--color-bg-primary)",
            color: "var(--color-text-primary)",
            fontFamily: "var(--font-family-sans)",
            padding: "var(--spacing-md)",
          }}
        >
          <div
            style={{
              textAlign: "center",
              maxWidth: "600px",
              padding: "var(--spacing-lg)",
              backgroundColor: "var(--color-bg-secondary)",
              borderRadius: "var(--radius-lg)",
              border: "1px solid var(--color-border-default)",
              boxShadow: "var(--shadow-lg)",
            }}
          >
            <h1
              style={{
                fontSize: "var(--font-size-3xl)",
                marginBottom: "var(--spacing-md)",
                color: "var(--color-danger)",
              }}
            >
              ⚠️ Oops! Something went wrong
            </h1>

            <p
              style={{
                fontSize: "var(--font-size-base)",
                marginBottom: "var(--spacing-md)",
                lineHeight: "var(--line-height-relaxed)",
                color: "var(--color-text-secondary)",
              }}
            >
              An unexpected error occurred and the application encountered a
              problem. Our team has been notified of this issue.
            </p>

            {/* Show error details in development mode */}
            {process.env.NODE_ENV === "development" && this.state.error && (
              <details
                style={{
                  marginTop: "var(--spacing-lg)",
                  padding: "var(--spacing-md)",
                  backgroundColor: "var(--color-bg-primary)",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--color-border-default)",
                  textAlign: "left",
                  marginBottom: "var(--spacing-md)",
                }}
              >
                <summary
                  style={{
                    cursor: "pointer",
                    color: "var(--color-primary)",
                    fontWeight: "var(--font-weight-semibold)",
                    marginBottom: "var(--spacing-sm)",
                  }}
                >
                  Error Details (Development Only)
                </summary>
                <pre
                  style={{
                    overflow: "auto",
                    fontSize: "var(--font-size-xs)",
                    color: "var(--color-danger)",
                    whiteSpace: "pre-wrap",
                    wordBreak: "break-word",
                  }}
                >
                  {this.state.error.toString()}
                  {this.state.errorInfo?.componentStack}
                </pre>
              </details>
            )}

            <div
              style={{
                display: "flex",
                gap: "var(--spacing-md)",
                justifyContent: "center",
                flexWrap: "wrap",
              }}
            >
              <button
                onClick={this.handleReset}
                style={{
                  padding: "var(--spacing-sm) var(--spacing-lg)",
                  backgroundColor: "var(--color-primary)",
                  color: "white",
                  border: "none",
                  borderRadius: "var(--radius-md)",
                  fontSize: "var(--font-size-sm)",
                  fontWeight: "var(--font-weight-semibold)",
                  cursor: "pointer",
                  transition: "background-color var(--transition-normal)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                    "var(--color-primary-hover)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLButtonElement).style.backgroundColor =
                    "var(--color-primary)";
                }}
              >
                Try Again
              </button>

              <a
                href="/"
                style={{
                  padding: "var(--spacing-sm) var(--spacing-lg)",
                  backgroundColor: "var(--color-border-default)",
                  color: "var(--color-text-primary)",
                  border: "none",
                  borderRadius: "var(--radius-md)",
                  fontSize: "var(--font-size-sm)",
                  fontWeight: "var(--font-weight-semibold)",
                  cursor: "pointer",
                  textDecoration: "none",
                  display: "inline-block",
                  transition: "background-color var(--transition-normal)",
                }}
                onMouseEnter={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.backgroundColor =
                    "var(--color-border-light)";
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLAnchorElement).style.backgroundColor =
                    "var(--color-border-default)";
                }}
              >
                Go Home
              </a>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

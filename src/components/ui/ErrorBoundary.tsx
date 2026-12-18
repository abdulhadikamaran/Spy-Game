import React from "react";

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error("Unhandled app error:", error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="design-app" dir="rtl">
        <main
          className="private-screen"
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "16px",
            padding: "32px 24px",
            textAlign: "center",
          }}
        >
          <h1>هەڵەیەک ڕوویدا</h1>
          <p className="eyebrow">
            تکایە پەڕەکە نوێ بکەرەوە بۆ ئەوەی بەردەوام بیت.
          </p>
          <button
            className="primary-action"
            type="button"
            onClick={() => window.location.reload()}
          >
            <span>نوێکردنەوە</span>
          </button>
        </main>
      </div>
    );
  }
}

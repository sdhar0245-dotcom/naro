import React from "react";
import type { FirestoreErrorInfo } from "../firebase";

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
  parsedInfo: FirestoreErrorInfo | null;
}

function tryParseFirestoreError(message: string): FirestoreErrorInfo | null {
  try {
    const parsed = JSON.parse(message) as Partial<FirestoreErrorInfo>;
    if (parsed && typeof parsed.error === "string" && typeof parsed.operationType === "string") {
      return parsed as FirestoreErrorInfo;
    }
  } catch {
    // Not a structured Firestore error JSON string
  }
  return null;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: "",
      parsedInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || "An unexpected application error occurred.",
      parsedInfo: tryParseFirestoreError(error.message),
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error("Application ErrorBoundary caught:", error, info);
  }

  private handleReset = (): void => {
    this.setState({ hasError: false, errorMessage: "", parsedInfo: null });
  };

  render(): React.ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const { parsedInfo, errorMessage } = this.state;
    const isQuota = errorMessage.toLowerCase().includes("quota exceeded");
    const isPermission =
      errorMessage.toLowerCase().includes("permission") ||
      Boolean(parsedInfo?.error.toLowerCase().includes("permission"));

    return (
      <div className="min-h-screen bg-[#0c1322] text-[#dce2f7] flex items-center justify-center p-4">
        <div className="w-full max-w-lg rounded-2xl bg-[#141b2b] border border-[#424754]/40 p-6 shadow-2xl flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#93000a]/30 text-[#ffb4ab] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[24px]">gpp_maybe</span>
            </div>
            <div>
              <h1 className="font-display text-lg font-bold text-[#dce2f7]">
                {isQuota
                  ? "Firestore Daily Quota Reached"
                  : isPermission
                    ? "Access Permission Guard Triggered"
                    : "Workspace Runtime Interrupted"}
              </h1>
              <p className="text-xs text-[#8c909f]">
                NexaFlow Security &amp; Telemetry Recovery
              </p>
            </div>
          </div>

          <p className="text-sm text-[#c2c6d6] leading-relaxed">
            {isQuota
              ? "Your project has reached its free daily Firestore read limit. Quota resets automatically tomorrow, or you can upgrade your Firebase plan."
              : isPermission
                ? "The requested Firestore operation was blocked by security rules. Verify you are signed in with a verified account and try again."
                : "An unexpected error occurred while synchronizing workspace state."}
          </p>

          {parsedInfo && (
            <div className="rounded-xl bg-[#070e1d] border border-[#424754]/30 p-3.5 font-mono text-xs text-[#c2c6d6] space-y-1">
              <div className="flex justify-between gap-2">
                <span className="text-[#8c909f]">Operation</span>
                <span className="text-[#adc6ff] uppercase">{parsedInfo.operationType}</span>
              </div>
              {parsedInfo.path && (
                <div className="flex justify-between gap-2">
                  <span className="text-[#8c909f]">Document Path</span>
                  <span className="text-[#4edea3] truncate">{parsedInfo.path}</span>
                </div>
              )}
              <div className="pt-1 border-t border-[#424754]/20 text-[#ffb4ab] break-words">
                {parsedInfo.error}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={this.handleReset}
              className="px-4 py-2 rounded-xl bg-[#4d8eff] hover:bg-[#adc6ff] text-[#001a42] font-display text-sm font-semibold transition-colors whitespace-nowrap"
            >
              Return to Workspace
            </button>
          </div>
        </div>
      </div>
    );
  }
}

import React, { useEffect, useRef, useState } from "react";
import { useNexaFlow } from "../context/NexaFlowContext";
import { TRACE_SPANS } from "../data/mockData";

type SeverityFilter = "all" | "error" | "warn" | "info" | "success";
type TimeWindow = "Last 1h" | "24h" | "7d" | "Custom";

export function ExecutionTelemetryScreen() {
  const { telemetryLogs, slaRetryState, triggerSlaRetry, setActiveScreen, pushToast } = useNexaFlow();

  const [searchQuery, setSearchQuery] = useState("");
  const [timeWindow, setTimeWindow] = useState<TimeWindow>("Last 1h");
  const [isStreaming, setIsStreaming] = useState(true);
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>("all");
  const [alertMuted, setAlertMuted] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const flamegraphRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filteredLogs = telemetryLogs.filter((log) => {
    const matchesSeverity = severityFilter === "all" || log.severity === severityFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      log.source.toLowerCase().includes(q) ||
      log.message.toLowerCase().includes(q) ||
      log.severity.toLowerCase().includes(q);
    return matchesSeverity && matchesQuery;
  });

  const errorCount = telemetryLogs.filter((l) => l.severity === "error").length;
  const warnCount = telemetryLogs.filter((l) => l.severity === "warn").length;

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      window: timeWindow,
      logs: filteredLogs,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nexaflow-telemetry-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast("Telemetry Exported", `Downloaded ${filteredLogs.length} OpenTelemetry log events.`, "success");
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Top Back Bar */}
      <div className="flex items-center justify-between pb-1 border-b border-[#2e3545]/60 text-xs">
        <button
          type="button"
          onClick={() => setActiveScreen("dashboard")}
          className="inline-flex items-center gap-1.5 text-[#c2c6d6] hover:text-[#adc6ff] transition-colors py-1"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          <span>Back to Overview</span>
        </button>
        <span className="font-mono text-[#c2c6d6]">Telemetry / Runtime</span>
      </div>

      {/* Screen Context Header & Live Feed Ribbon */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-[#adc6ff] font-mono font-semibold">
            <span className="material-symbols-outlined text-[18px]">monitor_heart</span>
            <span>Runtime Diagnostics</span>
          </div>
          <span className="font-mono text-[#4edea3] font-medium">SOC2 Type II Scoped</span>
        </div>

        <div>
          <h1 className="font-display text-2xl font-semibold text-[#dce2f7] tracking-tight">Execution Telemetry</h1>
          <p className="text-xs sm:text-sm text-[#c2c6d6]">
            Real-time agent runtime traces, SLA latencies &amp; error diagnostics
          </p>
        </div>

        {/* Live Telemetry Health Strip */}
        <div className="p-3.5 rounded-xl bg-[#141b2b] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border border-[#424754]/20">
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className={`w-2 h-2 rounded-full ${isStreaming ? "bg-[#4edea3] animate-pulse" : "bg-[#8c909f]"}`} />
            <span className="font-semibold text-[#dce2f7]">
              {isStreaming ? "Live Stream Active" : "Stream Paused"}
            </span>
            <span className="text-[#4edea3] tabular-nums">· 2.8k events/sec</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:w-80">
            <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#191f2f] text-xs">
              <span className="text-[#c2c6d6]">P99 Latency</span>
              <span className="font-mono text-[#adc6ff] font-semibold tabular-nums">420ms</span>
            </div>
            <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-[#191f2f] text-xs">
              <span className="text-[#c2c6d6]">Error Rate</span>
              <span className="font-mono text-[#4edea3] font-semibold tabular-nums">0.14%</span>
            </div>
          </div>
        </div>

        {/* Search, Time Window, Live/Pause */}
        <div className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1 flex items-center">
            <span className="material-symbols-outlined absolute left-3 text-[#8c909f] text-[18px]">search</span>
            <input
              ref={searchInputRef}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter Agent ID, Trace #, or ERR_CODE..."
              className="w-full bg-[#141b2b] text-[#dce2f7] text-xs sm:text-sm pl-9 pr-14 py-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#adc6ff] placeholder:text-[#8c909f]"
            />
            <span className="absolute right-2.5 font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#2e3545] text-[#c2c6d6]">
              ⌘K
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
              {(["Last 1h", "24h", "7d", "Custom"] as const).map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setTimeWindow(w)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    timeWindow === w
                      ? "bg-[#adc6ff] text-[#002e6a]"
                      : "bg-[#232a3a] text-[#c2c6d6] hover:text-[#dce2f7]"
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIsStreaming((s) => !s)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#232a3a] hover:bg-[#2e3545] text-[#dce2f7] text-xs font-medium shrink-0 transition-colors"
            >
              <span className={`material-symbols-outlined text-[16px] ${isStreaming ? "text-[#4edea3]" : "text-[#8c909f]"}`}>
                {isStreaming ? "pause" : "play_arrow"}
              </span>
              <span>{isStreaming ? "Live" : "Paused"}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Metric Summary Grid */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-3.5 rounded-xl bg-[#141b2b] flex flex-col justify-between border border-[#424754]/20">
          <div className="flex items-center justify-between text-xs text-[#c2c6d6]">
            <span>Invocations</span>
            <span className="material-symbols-outlined text-[#adc6ff] text-[18px]">bolt</span>
          </div>
          <div className="my-1.5">
            <div className="font-display text-lg font-semibold text-[#dce2f7] tabular-nums">14,820</div>
            <div className="flex items-center gap-1 text-xs font-mono text-[#4edea3] tabular-nums">
              <span className="material-symbols-outlined text-[14px]">trending_up</span>
              <span>+12.4%</span>
            </div>
          </div>
          <svg className="w-full h-4 text-[#adc6ff]" fill="none" viewBox="0 0 100 20">
            <path d="M0 16 L20 14 L40 17 L60 8 L80 10 L100 2" stroke="currentColor" strokeLinecap="round" strokeWidth="2" />
          </svg>
        </div>

        <div className="p-3.5 rounded-xl bg-[#141b2b] flex flex-col justify-between border border-[#424754]/20">
          <div className="flex items-center justify-between text-xs text-[#c2c6d6]">
            <span>Success SLA</span>
            <span className="material-symbols-outlined text-[#4edea3] text-[18px]">verified</span>
          </div>
          <div className="my-1.5">
            <div className="font-display text-lg font-semibold text-[#4edea3] tabular-nums">99.86%</div>
            <span className="text-[11px] text-[#4edea3]">Zero Policy Violations</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-[#2e3545] overflow-hidden">
            <div className="h-full bg-[#4edea3] rounded-full" style={{ width: "99.86%" }} />
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[#141b2b] flex flex-col justify-between border border-[#424754]/20">
          <div className="flex items-center justify-between text-xs text-[#c2c6d6]">
            <span>Token Cost</span>
            <span className="material-symbols-outlined text-[#c0c1ff] text-[18px]">toll</span>
          </div>
          <div className="my-1.5">
            <div className="font-display text-lg font-semibold text-[#dce2f7] font-mono tabular-nums">$0.0018</div>
            <span className="font-mono text-[11px] text-[#c2c6d6]">per execution run</span>
          </div>
          <span className="text-[11px] text-[#c0c1ff]">94.2% Efficiency</span>
        </div>

        <div className="p-3.5 rounded-xl bg-[#141b2b] flex flex-col justify-between border border-[#424754]/20">
          <div className="flex items-center justify-between text-xs text-[#c2c6d6]">
            <span>Incidents</span>
            <span
              className={`material-symbols-outlined text-[18px] ${
                slaRetryState === "resolved" ? "text-[#4edea3]" : "text-[#ffb4ab]"
              }`}
            >
              {slaRetryState === "resolved" ? "task_alt" : "crisis_alert"}
            </span>
          </div>
          <div className="my-1.5">
            <div
              className={`font-display text-lg font-semibold tabular-nums ${
                slaRetryState === "resolved" ? "text-[#4edea3]" : "text-[#ffb4ab]"
              }`}
            >
              {slaRetryState === "resolved" ? "0 Flagged" : "2 Flagged"}
            </div>
            <span className="text-[11px] text-[#c2c6d6]">
              {slaRetryState === "resolved" ? "All retries recovered" : "1 Retried · 1 Escalated"}
            </span>
          </div>
          <span className="font-mono text-[11px] text-[#8c909f] tabular-nums">MTTR: 1m 45s</span>
        </div>
      </section>

      {/* Main Split: SLA Incident + Flamegraph + Live Event Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Active SLA Violation + Distributed Trace Waterfall */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          {!alertMuted && (
            <section className="p-4 rounded-2xl bg-[#191f2f] flex flex-col gap-3 border border-[#424754]/25">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex items-center justify-center w-8 h-8 rounded-lg ${
                      slaRetryState === "resolved"
                        ? "bg-[#00a572]/30 text-[#4edea3]"
                        : "bg-[#93000a] text-[#ffdad6]"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {slaRetryState === "resolved" ? "check_circle" : "report"}
                    </span>
                  </span>
                  <div>
                    <div
                      className={`font-mono text-[11px] font-semibold ${
                        slaRetryState === "resolved" ? "text-[#4edea3]" : "text-[#ffb4ab]"
                      }`}
                    >
                      {slaRetryState === "resolved" ? "Incident Resolved" : "Active SLA Violation"}
                    </div>
                    <div className="font-display text-sm font-bold text-[#dce2f7]">ERR_TIMEOUT_OAUTH_SYNC</div>
                  </div>
                </div>
                <span
                  className={`font-mono text-xs font-bold ${
                    slaRetryState === "resolved" ? "text-[#4edea3]" : "text-[#ffb4ab]"
                  }`}
                >
                  {slaRetryState === "resolved" ? "HTTP 200" : "HTTP 504"}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-[#070e1d] flex flex-col gap-1.5 font-mono text-xs">
                <div className="flex items-center justify-between text-[#c2c6d6]">
                  <span>Agent</span>
                  <span className="text-[#dce2f7] font-medium">OneDrive Excel Fetcher #02</span>
                </div>
                <div className="flex items-center justify-between text-[#c2c6d6]">
                  <span>Trace ID</span>
                  <span className="text-[#adc6ff] font-medium">#8842 · 14:38:12 UTC</span>
                </div>
                <div className="pt-1 text-[#c2c6d6]">
                  <span className={slaRetryState === "resolved" ? "text-[#4edea3]" : "text-[#ffb4ab]"}>
                    {slaRetryState === "resolved" ? "Resolution: " : "Cause: "}
                  </span>
                  <span className="text-[#dce2f7]">
                    {slaRetryState === "resolved"
                      ? "OAuth token refreshed and 142 roster rows synced in 210ms."
                      : "SharePoint Graph API rate limit hit. Auto-retry #2 scheduled with exponential backoff in 45s."}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={triggerSlaRetry}
                  disabled={slaRetryState !== "active"}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#adc6ff] hover:bg-[#d8e2ff] text-[#002e6a] font-display text-xs font-semibold transition-colors disabled:opacity-60 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[16px]">replay</span>
                  <span>
                    {slaRetryState === "retrying"
                      ? "Retrying..."
                      : slaRetryState === "resolved"
                        ? "Resolved"
                        : "Force Retry Now"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => flamegraphRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#232a3a] hover:bg-[#323949] text-[#dce2f7] font-display text-xs font-semibold transition-colors whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[16px]">account_tree</span>
                  <span>View Flamegraph</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAlertMuted(true);
                    pushToast("Alert Muted", "Muted ERR_TIMEOUT_OAUTH_SYNC notifications for 1 hour.", "info");
                  }}
                  className="flex items-center gap-1 px-3 py-2 rounded-lg bg-[#232a3a] hover:bg-[#323949] text-[#c2c6d6] text-xs font-medium whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[16px]">notifications_off</span>
                  <span>1h</span>
                </button>
              </div>
            </section>
          )}

          {/* Distributed Trace Waterfall / Flamegraph */}
          <section ref={flamegraphRef} className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#adc6ff] text-[18px]">timeline</span>
                <span className="font-display text-sm font-semibold text-[#dce2f7]">Distributed Trace Waterfall</span>
              </div>
              <span className="font-mono text-[#4edea3] tabular-nums">2,140ms Total</span>
            </div>

            <div className="p-4 rounded-2xl bg-[#141b2b] flex flex-col gap-3 border border-[#424754]/20">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-display text-sm font-semibold text-[#dce2f7] truncate">
                    HR Attendance &amp; Absentee Pipeline
                  </div>
                  <div className="font-mono text-xs text-[#c2c6d6]">Trace Run #8839 · LangGraph Multi-Agent</div>
                </div>
                <span className="font-mono text-xs text-[#4edea3] shrink-0">1 Soft Warning</span>
              </div>

              <div className="flex flex-col gap-2.5">
                {TRACE_SPANS.map((span) => (
                  <div key={span.step} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between font-mono text-xs">
                      <span className="text-[#dce2f7] truncate">{span.step}</span>
                      <span className={`${span.metricColor} tabular-nums shrink-0`}>{span.label}</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#2e3545] overflow-hidden">
                      <div className={`h-full rounded-full ${span.barColor}`} style={{ width: `${span.widthPct}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-1 flex items-center justify-between font-mono text-[11px] text-[#8c909f]">
                <span>Sampling: 100% (Non-lossy)</span>
                <span className="text-[#adc6ff] font-medium">Span ID: sp_8839_a09f2</span>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Live Event Stream & Export */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          <section className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#adc6ff] text-[18px]">terminal</span>
                <h2 className="font-display text-sm font-semibold text-[#dce2f7]">Live Event Stream</h2>
              </div>
              <span className="font-mono text-xs text-[#c2c6d6] tabular-nums">{filteredLogs.length} logs shown</span>
            </div>

            {/* Severity Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {[
                { id: "all" as const, label: "All" },
                { id: "error" as const, label: `Errors (${errorCount})` },
                { id: "warn" as const, label: `Warnings (${warnCount})` },
                { id: "info" as const, label: "Info" },
                { id: "success" as const, label: "Success" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSeverityFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                    severityFilter === tab.id
                      ? "bg-[#2e3545] text-[#dce2f7]"
                      : "bg-[#141b2b] text-[#c2c6d6] hover:text-[#dce2f7]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-2">
              {filteredLogs.length === 0 ? (
                <div className="p-6 rounded-xl bg-[#141b2b] text-center text-xs text-[#c2c6d6]">
                  No log events match the active filter.
                </div>
              ) : (
                filteredLogs.map((log) => {
                  const sevClass =
                    log.severity === "error"
                      ? "text-[#ffb4ab]"
                      : log.severity === "warn"
                        ? "text-amber-300"
                        : log.severity === "success"
                          ? "text-[#4edea3]"
                          : "text-[#adc6ff]";

                  return (
                    <div
                      key={log.id}
                      className="p-3 rounded-xl bg-[#141b2b] flex flex-col gap-1 border border-[#424754]/20"
                    >
                      <div className="flex items-center justify-between font-mono text-xs">
                        <div className="flex items-center gap-2">
                          <span className={`font-bold uppercase ${sevClass}`}>{log.severity}</span>
                          <span className="text-[#dce2f7] font-medium">{log.source}</span>
                        </div>
                        <span className="text-[#8c909f] tabular-nums">{log.timestamp}</span>
                      </div>
                      <p className="font-mono text-xs text-[#c2c6d6] leading-relaxed">{log.message}</p>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* Integrations & Telemetry Export */}
          <section className="p-4 rounded-2xl bg-[#191f2f] flex flex-col gap-3 border border-[#424754]/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#adc6ff] text-[20px]">hub</span>
                <span className="font-display text-sm font-semibold text-[#dce2f7]">
                  Integrations &amp; Telemetry Export
                </span>
              </div>
              <span className="font-mono text-xs text-[#4edea3]">OTEL v1.28</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleExportJson}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#232a3a] hover:bg-[#323949] text-[#dce2f7] text-xs font-medium transition-colors"
              >
                <span className="material-symbols-outlined text-[16px] text-[#adc6ff]">download</span>
                <span>Export JSON</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  pushToast("Webhook Verified", "Datadog / Sentry OpenTelemetry sink responded HTTP 200.", "success")
                }
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#232a3a] hover:bg-[#323949] text-[#dce2f7] text-xs font-medium transition-colors"
              >
                <span className="material-symbols-outlined text-[16px] text-[#c0c1ff]">webhook</span>
                <span>Datadog / Sentry</span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

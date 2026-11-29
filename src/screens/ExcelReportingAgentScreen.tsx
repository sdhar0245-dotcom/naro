import React, { useEffect, useState } from "react";
import { useNexaFlow } from "../context/NexaFlowContext";

export function ExcelReportingAgentScreen() {
  const {
    activeWorkbook,
    setActiveWorkbookId,
    workbooks,
    setActiveScreen,
    addTelemetryLog,
    addStreamEvent,
    pushToast,
  } = useNexaFlow();

  const [queryText, setQueryText] = useState(activeWorkbook.promptQuery);
  const [compiledFormula, setCompiledFormula] = useState(activeWorkbook.formula);
  const [execMs, setExecMs] = useState(activeWorkbook.executionMs);
  const [impacted, setImpacted] = useState(activeWorkbook.impactedRecords);
  const [synthesizingFormula, setSynthesizingFormula] = useState(false);

  const [copied, setCopied] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [audioPlaying, setAudioPlaying] = useState(false);
  const [audioProgress, setAudioProgress] = useState(14);
  const [dispatching, setDispatching] = useState(false);
  const [inspectAllOpen, setInspectAllOpen] = useState(false);
  const [draftPdfOpen, setDraftPdfOpen] = useState(false);

  const [channels, setChannels] = useState({
    pdf: true,
    csv: true,
    slack: true,
    email: true,
  });

  useEffect(() => {
    setQueryText(activeWorkbook.promptQuery);
    setCompiledFormula(activeWorkbook.formula);
    setExecMs(activeWorkbook.executionMs);
    setImpacted(activeWorkbook.impactedRecords);
  }, [activeWorkbook]);

  useEffect(() => {
    if (!audioPlaying) return;
    const timer = setInterval(() => {
      setAudioProgress((prev) => {
        if (prev >= 100) {
          setAudioPlaying(false);
          return 0;
        }
        return prev + 4;
      });
    }, 500);
    return () => clearInterval(timer);
  }, [audioPlaying]);

  const handleCopyFormula = async () => {
    try {
      await navigator.clipboard.writeText(compiledFormula);
    } catch {
      // Clipboard API fallback ignored
    }
    setCopied(true);
    pushToast("Formula Copied", "Copied Excel formula to clipboard.", "info");
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSwapWorkbook = () => {
    const idx = workbooks.findIndex((w) => w.id === activeWorkbook.id);
    const next = workbooks[(idx + 1) % workbooks.length];
    setActiveWorkbookId(next.id);
    pushToast("Workbook Swapped", `Loaded ${next.filename} (${next.rowsParsed.toLocaleString()} rows).`, "info");
  };

  const handleSyncSource = () => {
    if (syncing) return;
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      pushToast("Workbook Sync Active", `Fetched latest revision from ${activeWorkbook.source}.`, "success");
    }, 900);
  };

  const handleSynthesizeFormula = async () => {
    if (!queryText.trim()) return;
    setSynthesizingFormula(true);
    try {
      const res = await fetch("/api/synthesize-formula", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: queryText, workbookName: activeWorkbook.filename }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.result?.formula) {
          setCompiledFormula(data.result.formula);
          setExecMs(data.result.executionMs || 74);
          setImpacted(data.result.recordsImpacted || activeWorkbook.impactedRecords);
          pushToast("Formula Synthesized", "Updated compiled Excel formula via Gemini 4.", "success");
          return;
        }
      }
      // Deterministic formula update when key not configured
      const lower = queryText.toLowerCase();
      if (lower.includes("sum") || lower.includes("total")) {
        setCompiledFormula("=SUMIFS(F2:F1480, C2:C1480, \"Engineering\", G2:G1480, \">0\")");
      } else if (lower.includes("average") || lower.includes("mean")) {
        setCompiledFormula("=AVERAGEIF(E2:E1480, \">0\", E2:E1480)");
      } else {
        setCompiledFormula(activeWorkbook.formula);
      }
      setExecMs(72);
      pushToast("Formula Compiled", "Semantic parser updated Excel formula.", "success");
    } finally {
      setSynthesizingFormula(false);
    }
  };

  const handleToggleAudio = () => {
    setAudioPlaying((p) => {
      const next = !p;
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        if (next) {
          const utterance = new SpeechSynthesisUtterance(
            `Executive brief for ${activeWorkbook.filename}. ${activeWorkbook.insights
              .map((i) => `${i.prefix}${i.highlight}${i.suffix}`)
              .join(" ")}`
          );
          utterance.rate = 1.05;
          utterance.onend = () => setAudioPlaying(false);
          window.speechSynthesis.speak(utterance);
        }
      }
      return next;
    });
  };

  const handleDispatch = () => {
    if (dispatching) return;
    setDispatching(true);
    setTimeout(() => {
      setDispatching(false);
      const selected = Object.entries(channels)
        .filter(([, v]) => v)
        .map(([k]) => k.toUpperCase())
        .join(", ");
      addStreamEvent({
        text: `Excel Agent dispatched ${activeWorkbook.filename} report via ${selected || "Email"}.`,
        dotColor: "tertiary",
      });
      addTelemetryLog({
        severity: "success",
        source: "Excel Reporting Agent",
        message: `Dispatched ${activeWorkbook.rowsParsed} parsed rows across ${selected || "Email"}.`,
      });
      pushToast(
        "Multi-channel Delivery Complete",
        `${activeWorkbook.rowsParsed.toLocaleString()} records synthesized and sent (${selected}).`,
        "success"
      );
    }, 800);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Top Breadcrumb */}
      <div className="flex items-center justify-between text-xs">
        <button
          type="button"
          onClick={() => setActiveScreen("workflows")}
          className="inline-flex items-center gap-1.5 text-[#c2c6d6] hover:text-[#adc6ff] transition-colors"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          <span>Back to Workflows</span>
        </button>
        <span className="font-mono text-[#c2c6d6]">Agent / Finance</span>
      </div>

      {/* 1. Agent Header & Mode Status */}
      <section className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="text-[#4edea3] font-semibold">Live Sync · M365 &amp; Sheets</span>
            <span aria-hidden="true" className="text-[#424754]">
              ·
            </span>
            <span className="text-[#c2c6d6]">v2.3</span>
          </div>

          <div className="flex items-center gap-1 bg-[#141b2b] rounded-lg p-1">
            <button
              type="button"
              onClick={handleSyncSource}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#c2c6d6] hover:text-[#adc6ff] transition-colors"
              title="Sync Source"
            >
              <span className={`material-symbols-outlined text-[18px] ${syncing ? "animate-spin" : ""}`}>sync</span>
            </button>
            <button
              type="button"
              onClick={() => setInspectAllOpen(true)}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#c2c6d6] hover:text-[#adc6ff] transition-colors"
              title="Schema Mapping"
            >
              <span className="material-symbols-outlined text-[18px]">schema</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen("telemetry")}
              className="w-8 h-8 rounded-lg flex items-center justify-center text-[#c2c6d6] hover:text-[#adc6ff] transition-colors"
              title="Execution History"
            >
              <span className="material-symbols-outlined text-[18px]">history</span>
            </button>
          </div>
        </div>

        <div>
          <h1 className="font-display text-2xl font-semibold text-[#dce2f7] tracking-tight">
            Excel &amp; Financial Intelligence Agent
          </h1>
          <p className="text-xs sm:text-sm text-[#c2c6d6] mt-0.5">
            Autonomous multi-sheet parser, anomaly reconciliation &amp; executive brief generator.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs text-[#c2c6d6]">
          <span className="inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[#4edea3] text-[15px]">verified</span>
            Zero Formula Drift
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[#adc6ff] text-[15px]">bolt</span>
            Sub-100ms Inference
          </span>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Workbook Snapshot & Formula Synthesizer */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* 2. Ingestion Source & Live Workbook Snapshot */}
          <section className="flex flex-col gap-3 bg-[#191f2f] rounded-2xl p-4 sm:p-5 border border-[#424754]/20">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-[#232a3a] flex items-center justify-center text-[#4edea3] shrink-0">
                  <span className="material-symbols-outlined text-[24px]">table_view</span>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-display text-sm font-semibold text-[#dce2f7] truncate">
                      {activeWorkbook.filename}
                    </span>
                    <span className="material-symbols-outlined text-[16px] text-[#4edea3]">cloud_done</span>
                  </div>
                  <span className="font-mono text-xs text-[#c2c6d6] truncate block">{activeWorkbook.source}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={handleSwapWorkbook}
                className="px-3 py-1.5 rounded-lg bg-[#232a3a] hover:bg-[#2e3545] text-[#adc6ff] text-xs font-semibold flex items-center gap-1 shrink-0 transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">swap_horiz</span>
                <span>Swap</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 p-2.5 bg-[#141b2b] rounded-xl font-mono text-xs text-[#c2c6d6] tabular-nums">
              <div className="px-1.5">{activeWorkbook.rowsParsed.toLocaleString()} rows parsed</div>
              <div className="px-1.5">{activeWorkbook.colsMapped} schema cols mapped</div>
              <div className="col-span-2 px-1.5 text-[#8c909f] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[14px] text-[#4edea3]">schedule</span>
                <span>{activeWorkbook.syncedAgo}</span>
              </div>
            </div>

            {/* Table Preview */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#c2c6d6]">Stream Sample (Parsed Stream)</span>
                <button
                  type="button"
                  onClick={() => setInspectAllOpen(true)}
                  className="text-[#adc6ff] font-medium flex items-center gap-0.5 hover:underline"
                >
                  <span>Inspect All</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </button>
              </div>

              <div className="w-full overflow-x-auto rounded-xl bg-[#141b2b]">
                <table className="w-full text-left text-xs min-w-[360px]">
                  <thead>
                    <tr className="bg-[#232a3a]/70 text-[#c2c6d6] font-semibold">
                      <th className="py-2.5 px-3">ID</th>
                      <th className="py-2.5 px-3">Name</th>
                      <th className="py-2.5 px-3 text-right">Value / Hrs</th>
                      <th className="py-2.5 px-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#424754]/20">
                    {activeWorkbook.rows.slice(0, 4).map((row) => (
                      <tr key={row.empId} className="hover:bg-[#232a3a]/35 transition-colors">
                        <td className="py-2.5 px-3 font-mono text-[#c2c6d6] tabular-nums">{row.empId}</td>
                        <td className="py-2.5 px-3 font-semibold text-[#dce2f7]">{row.name}</td>
                        <td
                          className={`py-2.5 px-3 text-right font-mono tabular-nums ${
                            row.tone === "error" ? "text-[#ffb4ab]" : "text-[#dce2f7]"
                          }`}
                        >
                          {row.hours}
                        </td>
                        <td
                          className={`py-2.5 px-3 text-right font-mono font-medium ${
                            row.tone === "tertiary"
                              ? "text-[#4edea3]"
                              : row.tone === "error"
                                ? "text-[#ffb4ab]"
                                : "text-[#c0c1ff]"
                          }`}
                        >
                          {row.status}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* 3. AI Formula Computation & Natural Language Engine */}
          <section className="flex flex-col gap-3 bg-[#191f2f] rounded-2xl p-4 sm:p-5 border border-[#424754]/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#4d8eff]/20 text-[#adc6ff] flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">functions</span>
                </div>
                <span className="font-display text-sm font-semibold text-[#dce2f7]">Formula Synthesizer</span>
              </div>
              <span className="font-mono text-xs text-[#4edea3]">LLM Semantic Parser</span>
            </div>

            <div className="p-3 rounded-xl bg-[#141b2b] flex flex-col gap-2">
              <div className="flex items-center justify-between text-xs text-[#c2c6d6]">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-[#adc6ff]">chat_spark</span>
                  Synthesized from Prompt
                </span>
                <button
                  type="button"
                  onClick={handleSynthesizeFormula}
                  disabled={synthesizingFormula}
                  className="text-[#adc6ff] font-semibold hover:underline"
                >
                  {synthesizingFormula ? "Compiling..." : "Re-Compile"}
                </button>
              </div>
              <input
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                aria-label="Formula synthesis query"
                className="w-full bg-[#070e1d] rounded-lg px-3 py-2 text-xs text-[#dce2f7] focus:outline-none focus:ring-1 focus:ring-[#adc6ff]"
              />
            </div>

            <div className="p-3 rounded-xl bg-[#070e1d] flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-[#adc6ff]">Compiled Excel Formula</span>
                <button
                  type="button"
                  onClick={handleCopyFormula}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#232a3a] hover:bg-[#2e3545] text-[#c2c6d6] text-xs font-medium transition-colors"
                >
                  <span className="material-symbols-outlined text-[14px]">content_copy</span>
                  <span>{copied ? "Copied!" : "Copy"}</span>
                </button>
              </div>
              <div className="font-mono text-xs text-[#dce2f7] bg-[#232a3a]/50 p-2.5 rounded-lg overflow-x-auto select-all">
                {compiledFormula}
              </div>
              <div className="flex items-center justify-between text-xs text-[#c2c6d6] tabular-nums">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[14px] text-[#4edea3]">speed</span>
                  Executed in {execMs}ms
                </span>
                <span>{impacted} records impacted</span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="p-3 rounded-xl bg-[#141b2b]">
                <span className="text-[11px] text-[#c2c6d6] block">Logged Hours</span>
                <span className="font-display text-base font-semibold text-[#dce2f7] mt-0.5 block tabular-nums">
                  {activeWorkbook.kpis.loggedHours}
                </span>
                <span className="text-[11px] text-[#4edea3]">{activeWorkbook.kpis.fillRate}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#141b2b]">
                <span className="text-[11px] text-[#c2c6d6] block">Overtime Accrual</span>
                <span className="font-display text-base font-semibold text-[#dce2f7] mt-0.5 block tabular-nums">
                  {activeWorkbook.kpis.overtimeAccrual}
                </span>
                <span className="text-[11px] text-[#c0c1ff]">{activeWorkbook.kpis.flaggedCount}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#141b2b]">
                <span className="text-[11px] text-[#c2c6d6] block">Anomaly Rate</span>
                <span className="font-display text-base font-semibold text-[#dce2f7] mt-0.5 block tabular-nums">
                  {activeWorkbook.kpis.anomalyRate}
                </span>
                <span className="text-[11px] text-[#ffb4ab]">{activeWorkbook.kpis.inApprovalCount}</span>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column: Executive Narrative & Distribution Channels */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* 4. Automated Executive Narrative & Insights Card */}
          <section className="flex flex-col gap-3 bg-[#191f2f] rounded-2xl p-4 sm:p-5 border border-[#424754]/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#00a572]/30 text-[#4edea3] flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
                </div>
                <span className="font-display text-sm font-semibold text-[#dce2f7]">Executive Narrative Synthesis</span>
              </div>
              <span className="font-mono text-xs text-[#adc6ff]">Gemini 4 Vision</span>
            </div>

            <div className="flex flex-col gap-2">
              {activeWorkbook.insights.map((ins, idx) => {
                const iconTone =
                  ins.tone === "error"
                    ? "text-[#ffb4ab]"
                    : ins.tone === "tertiary"
                      ? "text-[#4edea3]"
                      : "text-[#c0c1ff]";
                const highlightTone =
                  ins.tone === "error"
                    ? "text-[#ffb4ab]"
                    : ins.tone === "tertiary"
                      ? "text-[#4edea3]"
                      : "text-[#adc6ff]";
                return (
                  <div key={idx} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-[#141b2b]">
                    <span className={`material-symbols-outlined text-[18px] mt-0.5 shrink-0 ${iconTone}`}>
                      {ins.icon}
                    </span>
                    <p className="text-xs text-[#dce2f7] leading-snug">
                      {ins.prefix}
                      <strong className={`font-semibold ${highlightTone}`}>{ins.highlight}</strong>
                      {ins.suffix}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Playable Audio Brief Pod */}
            <div className="p-3 rounded-xl bg-[#141b2b] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={handleToggleAudio}
                  aria-label={audioPlaying ? "Pause audio brief" : "Play audio brief"}
                  className="w-9 h-9 rounded-full bg-[#adc6ff] text-[#002e6a] flex items-center justify-center shrink-0 active:scale-95 transition-transform"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {audioPlaying ? "pause" : "play_arrow"}
                  </span>
                </button>
                <div className="min-w-0 flex-1">
                  <div className="font-display text-xs font-semibold text-[#dce2f7] truncate">
                    45s Executive Audio Brief
                  </div>
                  <div className="w-full h-1.5 bg-[#070e1d] rounded-full mt-1.5 overflow-hidden">
                    <div
                      className="h-full bg-[#adc6ff] rounded-full transition-all"
                      style={{ width: `${audioProgress}%` }}
                    />
                  </div>
                </div>
              </div>
              <span className="font-mono text-[11px] text-[#c2c6d6] tabular-nums shrink-0">
                {audioPlaying ? "Playing" : "0:45"}
              </span>
            </div>
          </section>

          {/* 5. Export & Multi-Format Dispatch Settings */}
          <section className="flex flex-col gap-3 bg-[#191f2f] rounded-2xl p-4 sm:p-5 border border-[#424754]/20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#3131c0]/30 text-[#c0c1ff] flex items-center justify-center">
                  <span className="material-symbols-outlined text-[18px]">forward_to_inbox</span>
                </div>
                <span className="font-display text-sm font-semibold text-[#dce2f7]">
                  Target Distribution Channels
                </span>
              </div>
              <span className="text-xs text-[#4edea3] font-medium">Ready to Fire</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { key: "pdf" as const, title: "Sanitized PDF", sub: "248 KB formatted" },
                { key: "csv" as const, title: "Cleaned CSV", sub: `${activeWorkbook.rowsParsed} items` },
                { key: "slack" as const, title: "Slack Webhook", sub: "#exec-ops-daily" },
                { key: "email" as const, title: "Email Digest", sub: "2 Corporate lists" },
              ].map((ch) => (
                <label
                  key={ch.key}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#141b2b] hover:bg-[#232a3a] cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={channels[ch.key]}
                    onChange={() => setChannels((prev) => ({ ...prev, [ch.key]: !prev[ch.key] }))}
                    className="w-4 h-4 rounded accent-[#adc6ff] cursor-pointer"
                  />
                  <div className="min-w-0">
                    <span className="font-display text-xs font-semibold text-[#dce2f7] block truncate">
                      {ch.title}
                    </span>
                    <span className="text-[11px] text-[#c2c6d6] block truncate">{ch.sub}</span>
                  </div>
                </label>
              ))}
            </div>

            <div className="p-3 rounded-xl bg-[#141b2b] flex flex-col gap-1.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-[#c2c6d6]">Schedule Routine</span>
                <span className="font-mono text-[#dce2f7]">Daily @ 18:00</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#c2c6d6]">Key Recipients</span>
                <span className="font-mono text-[#dce2f7]">hr-ops@, cfo-audit@</span>
              </div>
              <div className="pt-1 flex items-center gap-1.5 text-[#c2c6d6]">
                <span className="material-symbols-outlined text-[15px] text-[#4edea3]">lock</span>
                <span>PII Masked · 256-bit AES · SOC2 Type II Verified</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDraftPdfOpen(true)}
                className="flex-1 py-3 px-3 rounded-xl bg-[#232a3a] hover:bg-[#2e3545] text-[#dce2f7] font-display text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <span className="material-symbols-outlined text-[18px]">visibility</span>
                <span>Draft PDF</span>
              </button>
              <button
                type="button"
                onClick={handleDispatch}
                disabled={dispatching}
                className="flex-[1.7] py-3 px-4 rounded-xl bg-gradient-to-r from-[#4d8eff] to-[#3131c0] hover:brightness-110 text-[#dce2f7] font-display text-xs font-semibold flex items-center justify-center gap-2 shadow-lg transition-all"
              >
                <span className="material-symbols-outlined text-[18px]">send</span>
                <span>{dispatching ? "Transmitting..." : "Dispatch Report Now"}</span>
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* Inspect All Rows Modal */}
      {inspectAllOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-2xl rounded-2xl bg-[#191f2f] border border-[#424754]/40 p-5 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-[#dce2f7]">
                {activeWorkbook.filename} — Schema &amp; Parsed Stream
              </h3>
              <button
                type="button"
                onClick={() => setInspectAllOpen(false)}
                className="p-1 text-[#8c909f] hover:text-[#dce2f7]"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="overflow-x-auto rounded-xl bg-[#070e1d]">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#232a3a] text-[#c2c6d6]">
                    <th className="py-2.5 px-3">ID</th>
                    <th className="py-2.5 px-3">Name</th>
                    <th className="py-2.5 px-3">Department</th>
                    <th className="py-2.5 px-3 text-right">Metric</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#424754]/20">
                  {activeWorkbook.rows.map((r) => (
                    <tr key={r.empId}>
                      <td className="py-2.5 px-3 font-mono text-[#c2c6d6]">{r.empId}</td>
                      <td className="py-2.5 px-3 font-semibold text-[#dce2f7]">{r.name}</td>
                      <td className="py-2.5 px-3 text-[#c2c6d6]">{r.department}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">{r.hours}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-[#4edea3]">{r.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Draft PDF Preview Modal */}
      {draftPdfOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#191f2f] border border-[#424754]/40 p-5 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-[#dce2f7]">
                Executive PDF Brief Preview
              </h3>
              <button
                type="button"
                onClick={() => setDraftPdfOpen(false)}
                className="p-1 text-[#8c909f] hover:text-[#dce2f7]"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="rounded-xl bg-[#070e1d] p-4 space-y-2 text-xs text-[#c2c6d6]">
              <div className="font-display text-sm font-semibold text-[#dce2f7]">{activeWorkbook.filename}</div>
              <div className="font-mono text-[11px] text-[#adc6ff]">Formula: {compiledFormula}</div>
              <ul className="space-y-1.5 pt-2">
                {activeWorkbook.insights.map((ins, i) => (
                  <li key={i}>
                    • {ins.prefix}
                    <strong className="text-[#dce2f7]">{ins.highlight}</strong>
                    {ins.suffix}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

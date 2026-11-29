import React, { useState } from "react";
import { useNexaFlow } from "../context/NexaFlowContext";

export function AIAgentBuilderScreen() {
  const {
    workflow,
    synthesizeFromPrompt,
    isSynthesizing,
    setActiveScreen,
    addTelemetryLog,
    addStreamEvent,
    pushToast,
  } = useNexaFlow();

  const [viewMode, setViewMode] = useState<"prompt" | "graph">("prompt");
  const [promptInput, setPromptInput] = useState(
    "Every day at 6:00 PM, read my employee attendance Excel file from OneDrive, calculate employee working hours, identify absentees with anomaly flags, generate an attendance summary PDF, and prepare an email draft for HR operations requiring human approval before dispatch."
  );
  const [voiceActive, setVoiceActive] = useState(false);
  const [simRunning, setSimRunning] = useState(false);
  const [simVisible, setSimVisible] = useState(false);
  const [deploying, setDeploying] = useState(false);
  const [deployed, setDeployed] = useState(false);

  const [guardrails, setGuardrails] = useState([
    {
      id: "readonly",
      icon: "cloud_done",
      iconTone: "text-[#4edea3]",
      title: "Read-Only Cloud Access",
      desc: "Blocks write or delete on OneDrive folders.",
      enabled: true,
      locked: false,
    },
    {
      id: "noshell",
      icon: "code_blocks",
      iconTone: "text-[#c0c1ff]",
      title: "Disallow Arbitrary Shell Code",
      desc: "Agent constrained to verified container image.",
      enabled: true,
      locked: true,
    },
    {
      id: "human",
      icon: "gavel",
      iconTone: "text-amber-400",
      title: "Strict Human Outbound Approval",
      desc: "Mandatory manual signature on outbound emails.",
      enabled: true,
      locked: false,
    },
    {
      id: "pii",
      icon: "shield_person",
      iconTone: "text-[#4edea3]",
      title: "PII Masking & Anonymization",
      desc: "Redacts SSN, phone, and home address in logs.",
      enabled: true,
      locked: false,
    },
  ]);

  const handleSynthesize = async () => {
    if (!promptInput.trim()) {
      pushToast("Directive Empty", "Please enter an agent directive before synthesizing.", "warning");
      return;
    }
    await synthesizeFromPrompt(promptInput);
  };

  const handleVoiceNote = () => {
    setVoiceActive(true);
    setTimeout(() => {
      setVoiceActive(false);
      setPromptInput(
        "Every Friday at 4:00 PM, scan incoming vendor invoice PDFs, reconcile totals against SAP PO ceilings, flag variances over 2%, and pause for CFO approval."
      );
      pushToast("Voice Directive Transcribed", "Loaded financial reconciliation prompt.", "info");
    }, 1000);
  };

  const handleDrySimulation = () => {
    if (simRunning) return;
    setSimRunning(true);
    setTimeout(() => {
      setSimRunning(false);
      setSimVisible(true);
      addTelemetryLog({
        severity: "success",
        source: "Pre-Flight Sandbox",
        message: "10 synthetic test profiles executed on agent blueprint in 840ms with 0 errors.",
      });
      pushToast("Simulation Completed", "10 synthetic test profiles passed in 840ms.", "success");
    }, 850);
  };

  const handleDeployAgent = () => {
    if (deploying) return;
    setDeploying(true);
    setTimeout(() => {
      setDeploying(false);
      setDeployed(true);
      addStreamEvent({
        text: `Provisioned fleet worker for "${workflow.title}" with SOC2 sandbox enforcement.`,
        dotColor: "tertiary",
      });
      pushToast("Agent Active in Fleet", `"${workflow.title}" is provisioned and listening.`, "success");
    }, 1000);
  };

  return (
    <div className="flex flex-col gap-5 relative">
      {/* Top Breadcrumb Bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setActiveScreen("workflows")}
          className="inline-flex items-center gap-1.5 text-[#c2c6d6] hover:text-[#dce2f7] transition-colors py-1 px-2 -ml-2 rounded-lg hover:bg-[#191f2f] text-sm font-medium"
        >
          <span className="material-symbols-outlined text-[18px] text-[#adc6ff]">arrow_back</span>
          <span>Back to Workflows</span>
        </button>
        <span className="font-mono text-xs text-[#c2c6d6]">Builder View</span>
      </div>

      {/* Agent Identity Header */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-mono">
            <span className="text-[#c0c1ff] font-semibold">Agent Architect</span>
            <span aria-hidden="true" className="text-[#424754]">
              ·
            </span>
            <span className="text-[#c2c6d6]">{workflow.version} (Draft)</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#c2c6d6] font-medium">
            <span className="material-symbols-outlined text-[16px] text-[#4edea3]">shield_lock</span>
            <span>SOC2 Sandbox</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#141b2b] p-3.5 rounded-xl border border-[#424754]/20">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#4d8eff]/20 flex items-center justify-center text-[#adc6ff] shrink-0">
              <span className="material-symbols-outlined text-[22px]">smart_toy</span>
            </div>
            <div className="min-w-0">
              <h1 className="font-display text-base font-semibold text-[#dce2f7] truncate">{workflow.title}</h1>
              <span className="text-xs text-[#c2c6d6] truncate block">
                Autonomous Worker · Trigger: {workflow.scheduleTag}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveScreen("workflows")}
            className="self-start sm:self-center px-3 py-2 rounded-lg bg-[#232a3a] hover:bg-[#2e3545] text-[#dce2f7] text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[16px]">tune</span>
            <span>Open Visual Canvas</span>
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-2 p-1 bg-[#070e1d] rounded-xl gap-1 max-w-md">
          <button
            type="button"
            onClick={() => setViewMode("prompt")}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg font-display text-xs font-semibold transition-all ${
              viewMode === "prompt" ? "bg-[#191f2f] text-[#dce2f7] shadow-sm" : "text-[#c2c6d6] hover:text-[#dce2f7]"
            }`}
          >
            <span className="material-symbols-outlined text-[18px] text-[#adc6ff]">auto_fix_high</span>
            <span>Natural Language</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("graph")}
            className={`flex items-center justify-center gap-1.5 py-2 rounded-lg font-display text-xs font-semibold transition-all ${
              viewMode === "graph" ? "bg-[#191f2f] text-[#dce2f7] shadow-sm" : "text-[#c2c6d6] hover:text-[#dce2f7]"
            }`}
          >
            <span className="material-symbols-outlined text-[18px] text-[#4edea3]">account_tree</span>
            <span>Node Flow</span>
          </button>
        </div>
      </section>

      {/* Main Two-Column Grid on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Directive Studio & Guardrails */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          {viewMode === "prompt" && (
            <section className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[#adc6ff] text-[18px]">psychology</span>
                  <h2 className="font-display text-sm font-semibold text-[#dce2f7]">Directive Specification</h2>
                </div>
                <span className="font-mono text-xs text-[#c2c6d6]">Gemini 4 Active</span>
              </div>

              <div className="bg-[#141b2b] rounded-2xl p-4 flex flex-col gap-3 border border-[#424754]/25 shadow-lg">
                <div className="flex items-center justify-between text-xs text-[#c2c6d6]">
                  <span>High-intent prompt instruction</span>
                  <span className="text-[#4edea3] font-mono">English · Multi-tool</span>
                </div>
                <textarea
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  rows={4}
                  placeholder="Describe what tasks this agent should automate, what data it ingests, and where humans should sign off..."
                  className="w-full bg-[#070e1d] text-[#dce2f7] text-xs sm:text-sm p-3 rounded-xl resize-none focus:outline-none focus:ring-1 focus:ring-[#adc6ff] placeholder:text-[#8c909f]"
                />

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleVoiceNote}
                    className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#232a3a] hover:bg-[#2e3545] text-[#dce2f7] text-xs font-medium transition-colors whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[16px] text-[#ffb4ab]">
                      {voiceActive ? "graphic_eq" : "mic"}
                    </span>
                    <span>{voiceActive ? "Listening..." : "Voice Note"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSynthesize}
                    disabled={isSynthesizing}
                    className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#4d8eff] to-[#3131c0] text-[#dce2f7] font-display text-xs font-semibold shadow-[0_0_16px_rgba(77,142,255,0.3)] hover:brightness-110 active:scale-[0.98] transition-all whitespace-nowrap disabled:opacity-70"
                  >
                    <span className="material-symbols-outlined text-[18px]">
                      {isSynthesizing ? "progress_activity" : "auto_awesome"}
                    </span>
                    <span>{isSynthesizing ? "Synthesizing..." : "Synthesize Flow"}</span>
                  </button>
                </div>

                {/* Starter Enterprise Presets */}
                <div className="flex flex-col gap-1.5 pt-1">
                  <span className="text-xs text-[#c2c6d6]">Recommended Enterprise Presets:</span>
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                    {[
                      {
                        label: "Invoice PDF to SAP",
                        prompt: "Invoice PDF to SAP ERP reconciliation with CFO approval threshold over $10,000",
                      },
                      {
                        label: "Ticket Auto-Triage",
                        prompt: "Customer Ticket Auto-Triage & Sentiment Route with Jira escalation",
                      },
                      {
                        label: "Sales Forecast",
                        prompt: "Weekly Salesforce Forecast to Exec Slack with variance digest",
                      },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setPromptInput(preset.prompt)}
                        className="whitespace-nowrap px-3 py-1.5 rounded-lg bg-[#191f2f] hover:bg-[#232a3a] text-[#c2c6d6] hover:text-[#dce2f7] text-xs font-medium transition-colors"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Deterministic Reliability Spark & Metrics */}
          <section className="bg-[#141b2b] rounded-2xl p-4 flex flex-col gap-3 border border-[#424754]/20">
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-semibold text-[#dce2f7]">Deterministic Reliability Model</span>
              <span className="font-mono text-xs text-[#4edea3] tabular-nums">99.82% Confidence</span>
            </div>
            <div className="flex items-center gap-4">
              <svg
                className="w-28 h-8 text-[#adc6ff] overflow-visible shrink-0"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="2"
                viewBox="0 0 100 24"
              >
                <path d="M0 18 Q 15 16, 25 10 T 50 14 T 75 6 T 100 8" />
                <circle cx="100" cy="8" r="3" className="fill-[#4edea3] stroke-[#141b2b]" strokeWidth="2" />
              </svg>
              <div className="flex flex-col min-w-0">
                <span className="text-xs font-semibold text-[#dce2f7]">Zero Data Leak Guarantee</span>
                <span className="text-xs text-[#c2c6d6]">Isolated runtime within SOC2 boundaries.</span>
              </div>
            </div>
          </section>

          {/* Tool Permissions & Sandboxing Guardrails */}
          <section className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#c0c1ff] text-[18px]">verified_user</span>
                <h2 className="font-display text-sm font-semibold text-[#dce2f7]">Agent Permissions &amp; Sandbox</h2>
              </div>
              <span className="text-xs text-[#4edea3] flex items-center gap-1 font-medium">
                <span className="material-symbols-outlined text-[14px]">check_circle</span>
                Enforced
              </span>
            </div>

            <div className="bg-[#141b2b] rounded-2xl p-3 flex flex-col gap-2 border border-[#424754]/20">
              {guardrails.map((g) => (
                <div key={g.id} className="flex items-center justify-between p-2 rounded-xl hover:bg-[#191f2f] gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`material-symbols-outlined text-[20px] shrink-0 ${g.iconTone}`}>{g.icon}</span>
                    <div className="flex flex-col min-w-0">
                      <span className="font-display text-xs font-semibold text-[#dce2f7] truncate">{g.title}</span>
                      <span className="text-xs text-[#c2c6d6] truncate">{g.desc}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={g.enabled}
                    disabled={g.locked}
                    onClick={() => {
                      if (g.locked) return;
                      setGuardrails((prev) =>
                        prev.map((item) => (item.id === g.id ? { ...item, enabled: !item.enabled } : item))
                      );
                    }}
                    className={`w-11 h-6 rounded-full relative p-0.5 shrink-0 flex items-center transition-colors ${
                      g.enabled ? "bg-[#4d8eff]" : "bg-[#2e3545]"
                    } ${g.locked ? "opacity-80 cursor-not-allowed" : "cursor-pointer"}`}
                  >
                    <div
                      className={`w-5 h-5 bg-white rounded-full shadow-sm flex items-center justify-center transition-transform ${
                        g.enabled ? "translate-x-5" : "translate-x-0"
                      }`}
                    >
                      {g.locked && <span className="material-symbols-outlined text-[12px] text-[#4d8eff]">lock</span>}
                    </div>
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Execution Blueprint + Pre-Flight Simulation */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          <section className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[#4edea3] text-[18px]">lan</span>
                  <h2 className="font-display text-sm font-semibold text-[#dce2f7]">Execution Blueprint</h2>
                </div>
                <span className="font-mono text-[11px] text-[#4edea3] tabular-nums">
                  Synthesized in 1.2s · {workflow.nodes.length} Nodes · 1 Human Gate
                </span>
              </div>
              <span className="font-mono text-xs text-[#4edea3]">Deterministic</span>
            </div>

            <div className="flex flex-col gap-2 relative">
              <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-gradient-to-b from-[#adc6ff] via-[#c0c1ff] to-[#4edea3] opacity-35 z-0" />

              {workflow.nodes.map((node) => {
                const isGate = node.category === "human-gate";
                return (
                  <div
                    key={node.id}
                    className={`relative z-10 flex flex-col gap-2 p-3.5 rounded-xl transition-colors ${
                      isGate
                        ? "bg-[#232a3a] shadow-[0_4px_20px_rgba(245,158,11,0.12)] border border-amber-500/25"
                        : "bg-[#141b2b] hover:bg-[#191f2f] border border-[#424754]/20"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          isGate
                            ? "bg-amber-500/20 text-amber-400"
                            : node.category === "trigger"
                              ? "bg-[#4d8eff] text-[#001a42]"
                              : "bg-[#232a3a] text-[#adc6ff]"
                        }`}
                      >
                        <span className="material-symbols-outlined text-[18px]">{node.icon}</span>
                      </div>
                      <div className="flex flex-col min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`font-mono text-[11px] font-semibold ${
                              isGate ? "text-amber-400" : "text-[#adc6ff]"
                            }`}
                          >
                            Step {node.stepNumber} · {node.categoryLabel}
                          </span>
                          <span className="font-mono text-[11px] text-[#c2c6d6] shrink-0">{node.engineTag}</span>
                        </div>
                        <h3 className="font-display text-sm font-semibold text-[#dce2f7] truncate mt-0.5">
                          {node.title}
                        </h3>
                        <p className="text-xs text-[#c2c6d6] mt-0.5 leading-snug">{node.subtitle}</p>
                      </div>
                    </div>

                    {isGate && (
                      <div className="bg-[#141b2b]/80 rounded-lg px-2.5 py-1.5 flex items-center justify-between text-[11px]">
                        <span className="text-[#c2c6d6] flex items-center gap-1">
                          <span className="material-symbols-outlined text-[14px] text-amber-400">lock_clock</span>
                          Timeout: 120 mins → Escalate
                        </span>
                        <span className="font-mono text-[#adc6ff]">Target: @sarah_hr_lead</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Pre-Flight Simulation & Deployment Dock */}
          <section className="bg-[#141b2b] rounded-2xl p-4 flex flex-col gap-3 border border-[#424754]/25">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[#adc6ff] text-[18px]">bug_report</span>
                <span className="font-display text-sm font-semibold text-[#dce2f7]">Pre-Flight Simulation</span>
              </div>
              <span className="font-mono text-xs text-[#c2c6d6]">10 Synthetic Test Profiles</span>
            </div>

            <button
              type="button"
              onClick={handleDrySimulation}
              disabled={simRunning}
              className="w-full py-2.5 px-4 rounded-xl bg-[#232a3a] hover:bg-[#2e3545] text-[#dce2f7] font-display text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <span className="material-symbols-outlined text-[18px] text-[#4edea3]">
                {simRunning ? "refresh" : simVisible ? "check_circle" : "play_arrow"}
              </span>
              <span>
                {simRunning
                  ? "Running Synthetics..."
                  : simVisible
                    ? "Simulation Completed — Run Again"
                    : "Run Dry Simulation (Sandbox Test)"}
              </span>
            </button>

            {simVisible && (
              <div className="bg-[#070e1d] p-3 rounded-xl flex flex-col gap-1 font-mono text-[11px] text-[#c2c6d6]">
                <div className="flex items-center justify-between text-[#4edea3]">
                  <span>Simulation Success: 0 Errors</span>
                  <span className="tabular-nums">Elapsed: 840ms</span>
                </div>
                <div className="text-[#dce2f7] truncate">&gt; [18:00:01] Ingested 10 rows from mock_roster.xlsx</div>
                <div className="text-[#dce2f7] truncate">&gt; [18:00:02] Anomaly detected: ID #4092 (unlogged exit)</div>
                <div className="text-amber-400 truncate">
                  &gt; [18:00:02] Gate triggered: Approval requested from @sarah_hr_lead
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={handleDeployAgent}
              disabled={deploying}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#4d8eff] to-[#3131c0] hover:brightness-110 text-[#dce2f7] font-display text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(77,142,255,0.35)] transition-all"
            >
              <span className="material-symbols-outlined text-[20px]">
                {deployed ? "verified" : "rocket_launch"}
              </span>
              <span>
                {deploying ? "Provisioning Fleet Worker..." : deployed ? "Agent Active in Fleet" : "Deploy Agent to Fleet"}
              </span>
            </button>

            <div className="flex items-center justify-between text-[#c2c6d6] text-xs px-1 tabular-nums">
              <span>
                Est. Latency: <strong className="text-[#dce2f7]">2.4s</strong>
              </span>
              <span>
                Est. Cost: <strong className="text-[#4edea3] font-mono">$0.002 / run</strong>
              </span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

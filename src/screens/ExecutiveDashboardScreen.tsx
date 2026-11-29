import React, { useState } from "react";
import { useNexaFlow } from "../context/NexaFlowContext";

export function ExecutiveDashboardScreen() {
  const {
    currentWorkspace,
    cycleWorkspace,
    approvals,
    resolveApproval,
    fleet,
    streamEvents,
    synthesizeFromPrompt,
    isSynthesizing,
    setActiveScreen,
    pushToast,
  } = useNexaFlow();

  const [promptInput, setPromptInput] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [listening, setListening] = useState(false);

  const handleBuild = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!promptInput.trim()) {
      pushToast("Prompt Needed", "Describe a business task to synthesize an autonomous agent.", "warning");
      return;
    }
    const text = promptInput.trim();
    setPromptInput("");
    await synthesizeFromPrompt(text, "workflows");
  };

  const handleVoiceToggle = () => {
    setListening((prev) => {
      const next = !prev;
      if (next) {
        setTimeout(() => {
          setPromptInput("Extract PO PDFs & match SAP entries with CFO threshold approval");
          setListening(false);
          pushToast("Voice Captured", "Transcribed prompt into Auto-Architect.", "info");
        }, 1200);
      }
      return next;
    });
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Executive Greeting & Organization Context */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={cycleWorkspace}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#232a3a] hover:bg-[#2e3545] text-[#c2c6d6] font-mono text-xs transition-colors"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-[#4edea3]" />
            <span>{currentWorkspace.name}</span>
            <span className="material-symbols-outlined text-[16px]">unfold_more</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              aria-label="View notifications"
              className="w-9 h-9 rounded-full bg-[#191f2f] hover:bg-[#232a3a] flex items-center justify-center text-[#dce2f7] transition-colors relative"
            >
              <span className="material-symbols-outlined text-[20px]">notifications</span>
              {approvals.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-amber-400" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl bg-[#232a3a] border border-[#424754]/40 shadow-2xl p-3 z-40">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-display text-xs font-semibold text-[#dce2f7]">
                    Pending Alerts ({approvals.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      setActiveScreen("approvals");
                    }}
                    className="text-xs text-[#adc6ff] hover:underline"
                  >
                    Open Queue
                  </button>
                </div>
                <div className="flex flex-col gap-2">
                  {approvals.length === 0 ? (
                    <p className="text-xs text-[#8c909f]">All human gates cleared.</p>
                  ) : (
                    approvals.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          setActiveScreen("approvals");
                        }}
                        className="text-left p-2 rounded-lg bg-[#141b2b] hover:bg-[#191f2f] transition-colors"
                      >
                        <div className="text-xs font-semibold text-[#dce2f7] truncate">{a.title}</div>
                        <div className="font-mono text-[11px] text-amber-300">{a.urgencyLabel}</div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 mt-1">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#dce2f7] tracking-tight">
              Welcome, Sarah
            </h1>
            <p className="text-xs text-[#c2c6d6] flex items-center gap-1.5 mt-0.5 tabular-nums">
              <span className="material-symbols-outlined text-[15px] text-[#4edea3]">verified</span>
              <span>{currentWorkspace.agentsOperational}</span>
              <span aria-hidden="true">·</span>
              <span>{currentWorkspace.uptime}</span>
            </p>
          </div>
          <div className="flex items-center gap-2 pt-1 sm:pt-0">
            <button
              type="button"
              onClick={() => setActiveScreen("excel-agent")}
              className="px-3 py-1.5 rounded-lg bg-[#191f2f] hover:bg-[#232a3a] text-xs font-medium text-[#4edea3] flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">table_view</span>
              <span>Excel Agent</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen("telemetry")}
              className="px-3 py-1.5 rounded-lg bg-[#191f2f] hover:bg-[#232a3a] text-xs font-medium text-[#adc6ff] flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">monitor_heart</span>
              <span>Telemetry</span>
            </button>
          </div>
        </div>
      </section>

      {/* Natural Language Prompt Synthesis Card */}
      <section className="relative overflow-hidden rounded-2xl bg-[#191f2f] p-4 sm:p-5 shadow-md border border-[#424754]/20">
        <div className="absolute -right-8 -top-8 w-28 h-28 bg-[#adc6ff]/10 rounded-full blur-2xl pointer-events-none" />
        <div className="flex flex-col gap-3 relative z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="material-symbols-outlined material-symbols-filled text-[18px] text-[#adc6ff]">
                auto_awesome
              </span>
              <span className="font-display text-sm font-semibold text-[#dce2f7]">Auto-Architect</span>
            </div>
            <span className="font-mono text-xs text-[#4edea3]">Gemini 4 Engine</span>
          </div>

          <form onSubmit={handleBuild} className="relative flex items-center">
            <input
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="Describe a business task to automate..."
              className="w-full h-12 bg-[#070e1d] text-[#dce2f7] placeholder:text-[#8c909f] rounded-xl pl-3.5 pr-28 text-sm focus:outline-none focus:ring-1 focus:ring-[#adc6ff] shadow-inner"
            />
            <div className="absolute right-1.5 flex items-center gap-1">
              <button
                type="button"
                onClick={handleVoiceToggle}
                title="Voice Dictation"
                className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                  listening ? "bg-[#93000a]/50 text-[#ffb4ab]" : "text-[#c2c6d6] hover:text-[#dce2f7]"
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">{listening ? "graphic_eq" : "mic"}</span>
              </button>
              <button
                type="submit"
                disabled={isSynthesizing}
                className="h-8 px-3 rounded-lg bg-gradient-to-r from-[#4d8eff] to-[#005ac2] text-[#001a42] font-display text-xs font-semibold flex items-center gap-1 shadow-sm active:scale-95 transition-all disabled:opacity-70 whitespace-nowrap"
              >
                <span>{isSynthesizing ? "Building" : "Build"}</span>
                <span className="material-symbols-outlined text-[14px]">
                  {isSynthesizing ? "progress_activity" : "arrow_forward"}
                </span>
              </button>
            </div>
          </form>

          {/* Quick Suggested Prompt Chips */}
          <div className="flex items-center gap-2 overflow-x-auto pb-0.5 no-scrollbar">
            {[
              { label: "Extract Invoice PDFs", prompt: "Extract PO PDFs & match SAP entries" },
              { label: "Daily Attendance Audit", prompt: "Run Daily HR Attendance anomaly audit" },
              { label: "Revenue Digest", prompt: "Generate Weekly Enterprise Revenue digest" },
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => setPromptInput(chip.prompt)}
                className="shrink-0 px-3 py-1.5 rounded-lg bg-[#232a3a] hover:bg-[#2e3545] text-[#c2c6d6] hover:text-[#dce2f7] text-xs font-medium transition-colors whitespace-nowrap"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* High-Density Executive KPI Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl bg-[#191f2f] p-3.5 sm:p-4 flex flex-col justify-between border border-[#424754]/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#c2c6d6]">Active Agents</span>
            <span className="w-7 h-7 rounded-lg bg-[#232a3a] flex items-center justify-center text-[#adc6ff]">
              <span className="material-symbols-outlined text-[16px]">smart_toy</span>
            </span>
          </div>
          <div className="mt-2.5">
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-2xl font-semibold text-[#dce2f7] tabular-nums">
                {10 + fleet.length - 2}
              </span>
              <span className="text-xs text-[#4edea3] flex items-center tabular-nums">
                <span className="material-symbols-outlined text-[14px]">arrow_drop_up</span>+2 wk
              </span>
            </div>
            <p className="font-mono text-[11px] text-[#8c909f] mt-0.5 tabular-nums">85.7% fleet busy</p>
          </div>
        </div>

        <div className="rounded-xl bg-[#191f2f] p-3.5 sm:p-4 flex flex-col justify-between border border-[#424754]/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#c2c6d6]">Hours Saved</span>
            <span className="w-7 h-7 rounded-lg bg-[#232a3a] flex items-center justify-center text-[#4edea3]">
              <span className="material-symbols-outlined text-[16px]">savings</span>
            </span>
          </div>
          <div className="mt-2.5">
            <div className="flex items-baseline gap-1">
              <span className="font-display text-2xl font-semibold text-[#dce2f7] tabular-nums">
                148.5<span className="text-sm font-normal text-[#c2c6d6]">h</span>
              </span>
            </div>
            <p className="font-mono text-[11px] text-[#4edea3] mt-0.5 tabular-nums">~$4.2k value</p>
          </div>
        </div>

        <div className="rounded-xl bg-[#191f2f] p-3.5 sm:p-4 flex flex-col justify-between border border-[#424754]/20">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#c2c6d6]">Tasks Executed</span>
            <span className="w-7 h-7 rounded-lg bg-[#232a3a] flex items-center justify-center text-[#c0c1ff]">
              <span className="material-symbols-outlined text-[16px]">data_thresholding</span>
            </span>
          </div>
          <div className="mt-2.5">
            <span className="font-display text-2xl font-semibold text-[#dce2f7] tabular-nums">1,420</span>
            <div className="font-mono text-[11px] text-[#4edea3] mt-0.5 tabular-nums">99.8% precision</div>
          </div>
        </div>

        <div className="rounded-xl bg-[#191f2f] p-3.5 sm:p-4 flex flex-col justify-between border border-amber-500/25 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-amber-200">Pending Actions</span>
            <span className="w-7 h-7 rounded-lg bg-amber-950/60 flex items-center justify-center text-amber-400">
              <span className="material-symbols-outlined text-[16px]">pending_actions</span>
            </span>
          </div>
          <div className="mt-2.5">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-2xl font-semibold text-amber-300 tabular-nums">
                {approvals.length}
              </span>
              <span className="text-[11px] font-semibold text-amber-400">
                {approvals.length > 0 ? "Action Req." : "Cleared"}
              </span>
            </div>
            <p className="font-mono text-[11px] text-amber-200/70 mt-0.5">
              {approvals.length > 0 ? "High human priority" : "Zero open gates"}
            </p>
          </div>
        </div>
      </section>

      {/* Main Split: Awaiting Human Approval + Active Agent Fleet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Awaiting Human Approval */}
        <section className="lg:col-span-6 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-[#dce2f7]">Awaiting Human Approval</h2>
            <button
              type="button"
              onClick={() => setActiveScreen("approvals")}
              className="text-xs text-[#adc6ff] hover:underline font-medium"
            >
              View All ({approvals.length})
            </button>
          </div>

          <div className="flex flex-col gap-2.5">
            {approvals.length === 0 ? (
              <div className="rounded-xl bg-[#191f2f] p-6 text-center border border-[#424754]/20">
                <span className="material-symbols-outlined text-[28px] text-[#4edea3] mb-1">verified_user</span>
                <div className="font-display text-sm font-semibold text-[#dce2f7]">All Approval Gates Cleared</div>
                <p className="text-xs text-[#c2c6d6] mt-1">
                  Every pending human checkpoint has been cryptographically signed.
                </p>
              </div>
            ) : (
              approvals.slice(0, 2).map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-xl bg-[#232a3a] p-3.5 flex flex-col gap-2.5 border border-[#424754]/25"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-[#2e3545] flex items-center justify-center text-[#adc6ff] shrink-0">
                        <span className="material-symbols-outlined text-[18px]">
                          {idx === 0 ? "co_present" : "receipt_long"}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-display text-sm font-semibold text-[#dce2f7] truncate">{item.title}</h3>
                        <p className="font-mono text-[11px] text-[#8c909f] truncate">{item.scheduleMeta}</p>
                      </div>
                    </div>
                    <span className="font-mono text-[11px] text-amber-300 shrink-0">{item.badgeText}</span>
                  </div>

                  <p className="text-xs text-[#c2c6d6] line-clamp-2">{item.summary}</p>

                  {idx === 0 ? (
                    <div className="flex items-center gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => resolveApproval(item.id, true)}
                        className="flex-1 h-9 rounded-lg bg-[#00a572] hover:bg-[#4edea3] text-[#002113] font-display text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
                      >
                        <span className="material-symbols-outlined text-[16px]">check</span>
                        <span>Approve &amp; Dispatch</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => resolveApproval(item.id, false)}
                        className="h-9 px-3.5 rounded-lg bg-[#2e3545] hover:bg-[#323949] text-[#c2c6d6] text-xs font-medium transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between text-xs text-[#c2c6d6]">
                      <span>Requires CFO sign-off threshold</span>
                      <button
                        type="button"
                        onClick={() => setActiveScreen("approvals")}
                        className="text-[#adc6ff] font-display font-semibold flex items-center gap-0.5 hover:underline"
                      >
                        <span>Review</span>
                        <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </section>

        {/* Active Agent Fleet */}
        <section className="lg:col-span-6 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-[#dce2f7]">Active Agent Fleet</h2>
            <span className="font-mono text-xs text-[#8c909f]">Sorted by Last Activity</span>
          </div>

          <div className="flex flex-col gap-2">
            {fleet.map((agent) => (
              <button
                key={agent.id}
                type="button"
                onClick={() => setActiveScreen("workflows")}
                className="w-full text-left rounded-xl bg-[#191f2f] hover:bg-[#232a3a] p-3 flex flex-col gap-2 transition-colors border border-[#424754]/20"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-[#232a3a] flex items-center justify-center text-[#adc6ff] shrink-0">
                      <span className="material-symbols-outlined text-[17px]">{agent.icon}</span>
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-display text-sm font-semibold text-[#dce2f7] truncate">{agent.name}</h4>
                      <p className="font-mono text-[11px] text-[#c2c6d6] truncate">{agent.subtitle}</p>
                    </div>
                  </div>
                  {agent.badgeText ? (
                    <span className="font-mono text-[11px] text-[#c2c6d6] shrink-0">{agent.badgeText}</span>
                  ) : (
                    <span className="material-symbols-outlined text-[18px] text-[#4edea3] shrink-0">check_circle</span>
                  )}
                </div>
                {typeof agent.progress === "number" && (
                  <div className="w-full bg-[#070e1d] h-1.5 rounded-full overflow-hidden">
                    <div className="bg-[#adc6ff] h-full rounded-full" style={{ width: `${agent.progress}%` }} />
                  </div>
                )}
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Live Execution Stream & Security Footer */}
      <section className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[16px] text-[#adc6ff]">bolt</span>
            <h2 className="font-display text-sm font-semibold text-[#dce2f7]">Live Autonomous Stream</h2>
          </div>
          <button
            type="button"
            onClick={() => setActiveScreen("telemetry")}
            className="text-xs text-[#adc6ff] hover:underline font-medium"
          >
            Full Audit
          </button>
        </div>

        <div className="rounded-xl bg-[#191f2f] p-3.5 flex flex-col gap-2.5 border border-[#424754]/20">
          {streamEvents.slice(0, 4).map((ev) => (
            <div key={ev.id} className="flex items-start gap-2.5 text-xs">
              <span className="font-mono text-[11px] text-[#8c909f] pt-0.5 tabular-nums shrink-0">{ev.time}</span>
              <span className="text-[#c2c6d6] leading-snug">{ev.text}</span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setActiveScreen("approvals")}
          className="rounded-xl bg-[#141b2b] hover:bg-[#191f2f] p-3 flex items-center justify-between border border-[#424754]/20 transition-colors text-left"
        >
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined material-symbols-filled text-[20px] text-[#4edea3]">
              security
            </span>
            <div>
              <p className="font-display text-xs font-semibold text-[#dce2f7]">SOC2 Type II Protected &amp; Encrypted</p>
              <p className="font-mono text-[11px] text-[#8c909f]">Autonomous Agent Policy Guardrails active</p>
            </div>
          </div>
          <span className="material-symbols-outlined text-[16px] text-[#8c909f]">chevron_right</span>
        </button>
      </section>
    </div>
  );
}

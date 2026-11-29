import React, { useRef, useState } from "react";
import { useNexaFlow } from "../context/NexaFlowContext";
import { ASSETS } from "../data/mockData";
import { ResilientImage } from "../components/ResilientImage";

export function PublicLandingScreen() {
  const { setActiveScreen, synthesizeFromPrompt, isSynthesizing, pushToast, authUser } = useNexaFlow();
  const [workEmail, setWorkEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [recipeModalOpen, setRecipeModalOpen] = useState(false);
  const [simPrompt, setSimPrompt] = useState(
    "Every day at 6 PM, read employee attendance Excel, calculate overtime & absentees, generate audit report, and draft HR email for approval."
  );
  const emailInputRef = useRef<HTMLInputElement>(null);

  const handleStartTrial = () => {
    emailInputRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => emailInputRef.current?.focus(), 350);
  };

  const handleLeadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workEmail.trim() || !workEmail.includes("@")) {
      pushToast("Valid Email Required", "Please enter a valid work email address.", "warning");
      return;
    }
    setSubmitted(true);
    pushToast("Magic Link Dispatched", `Workspace invite sent to ${workEmail}.`, "success");
  };

  const handleSynthesizeDemo = async () => {
    await synthesizeFromPrompt(simPrompt, "workflows");
  };

  return (
    <div className="flex flex-col gap-6 lg:gap-8 relative">
      {/* 1. Hero + Instant Workflow Synthesis Split on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch relative">
        {/* Left Hero Column */}
        <section className="lg:col-span-6 flex flex-col justify-between gap-5 relative overflow-hidden rounded-2xl p-1 lg:p-2">
          <div className="absolute -top-12 -left-16 w-56 h-56 bg-[#4d8eff]/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-20 -right-20 w-64 h-64 bg-[#4edea3]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col gap-4 relative z-10">
            <div className="text-xs font-medium text-[#4edea3] tracking-wide">
              Next-Gen Autonomous Operations · SOC2 Type II Ready
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#dce2f7] tracking-tight leading-[1.15] [text-wrap:balance]">
              Automate Complex Business Workflows in{" "}
              <span className="bg-gradient-to-r from-[#adc6ff] via-[#4d8eff] to-[#4edea3] bg-clip-text text-transparent">
                Plain English
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[#c2c6d6] leading-relaxed max-w-xl">
              Turn natural language prompts into production-grade multi-agent automations with enterprise security and
              human-in-the-loop approvals. Zero code required.
            </p>

            {/* Hero Call-to-Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={handleStartTrial}
                className="flex-1 flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-gradient-to-r from-[#4d8eff] to-[#3131c0] text-[#dce2f7] font-display text-sm font-semibold shadow-[0_8px_24px_rgba(77,142,255,0.3)] hover:brightness-110 active:scale-[0.98] transition-all whitespace-nowrap"
              >
                <span>Start Free Trial</span>
                <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
              </button>
              <button
                type="button"
                onClick={() => setDemoModalOpen(true)}
                className="flex-1 flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-[#232a3a] hover:bg-[#2e3545] text-[#dce2f7] font-display text-sm font-semibold transition-colors whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[20px] text-[#adc6ff]">play_circle</span>
                <span>Watch 2-Min Demo</span>
              </button>
            </div>
          </div>

          {/* Social Proof Snippet */}
          <div className="flex flex-wrap items-center gap-3 pt-3 relative z-10">
            <div className="flex -space-x-2 overflow-hidden items-center">
              <ResilientImage
                src={ASSETS.socialAvatar1}
                alt="Enterprise operations director"
                className="inline-block h-8 w-8 rounded-full object-cover ring-2 ring-[#0c1322]"
                fallbackText="ED"
              />
              <ResilientImage
                src={ASSETS.socialAvatar2}
                alt="Startup founder"
                className="inline-block h-8 w-8 rounded-full object-cover ring-2 ring-[#0c1322]"
                fallbackText="SF"
              />
              <ResilientImage
                src={ASSETS.socialAvatar3}
                alt="Senior software engineer"
                className="inline-block h-8 w-8 rounded-full object-cover ring-2 ring-[#0c1322]"
                fallbackText="SE"
              />
              <div className="flex items-center justify-center h-8 w-8 rounded-full bg-[#3131c0] text-[#b0b2ff] text-[11px] font-semibold ring-2 ring-[#0c1322] tabular-nums">
                +450
              </div>
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-1.5">
                <div className="flex text-amber-400">
                  <span className="material-symbols-outlined material-symbols-filled text-[16px]">star</span>
                  <span className="material-symbols-outlined material-symbols-filled text-[16px]">star</span>
                  <span className="material-symbols-outlined material-symbols-filled text-[16px]">star</span>
                  <span className="material-symbols-outlined material-symbols-filled text-[16px]">star</span>
                  <span className="material-symbols-outlined material-symbols-filled text-[16px]">star_half</span>
                </div>
                <span className="text-xs font-semibold text-[#dce2f7] tabular-nums">4.9/5</span>
              </div>
              <span className="text-[11px] text-[#c2c6d6] truncate">
                Trusted by fast-growing enterprises &amp; HR teams
              </span>
            </div>
          </div>
        </section>

        {/* Right Column: Interactive Natural Language Workflow Synthesis Demo Card */}
        <section className="lg:col-span-6 flex flex-col w-full rounded-2xl bg-[#191f2f] p-4 sm:p-5 shadow-xl gap-4 border border-[#424754]/25">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#4d8eff]/20 flex items-center justify-center text-[#adc6ff] shrink-0">
                <span className="material-symbols-outlined text-[18px]">psychology</span>
              </div>
              <span className="font-display text-sm font-semibold text-[#dce2f7] truncate">
                Instant Workflow Synthesis
              </span>
            </div>
            <button
              type="button"
              onClick={handleSynthesizeDemo}
              disabled={isSynthesizing}
              className="px-3 py-1.5 rounded-lg bg-[#00a572]/25 hover:bg-[#00a572]/40 text-[#4edea3] font-mono text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[14px]">
                {isSynthesizing ? "progress_activity" : "bolt"}
              </span>
              <span>{isSynthesizing ? "Synthesizing..." : "Open in Builder"}</span>
            </button>
          </div>

          {/* Natural Language Input */}
          <div className="flex flex-col gap-1.5 p-3 rounded-xl bg-[#070e1d]">
            <div className="flex items-center justify-between text-[#c2c6d6] text-[11px]">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px] text-[#adc6ff]">auto_awesome</span>
                Natural Language Prompt
              </span>
              <span className="font-mono text-[#8c909f]">Synthesized</span>
            </div>
            <textarea
              value={simPrompt}
              onChange={(e) => setSimPrompt(e.target.value)}
              rows={2}
              aria-label="Natural language workflow prompt"
              className="w-full bg-transparent font-mono text-xs text-[#adc6ff] leading-snug resize-none focus:outline-none"
            />
          </div>

          {/* Generated Workflow Graph Sequence */}
          <div className="flex flex-col gap-1.5">
            {[
              {
                icon: "schedule",
                iconTone: "text-[#adc6ff] bg-[#070e1d]",
                title: "Trigger: Daily CRON",
                meta: "0 18 * * *",
                metaTone: "text-[#4edea3]",
                desc: "Runs daily at 18:00 UTC+5:30",
              },
              {
                icon: "table_chart",
                iconTone: "text-[#4edea3] bg-[#070e1d]",
                title: "Excel Parser & Sanitizer",
                meta: "OpenPyXL Engine",
                metaTone: "text-[#c2c6d6]",
                desc: "Ingests .xlsx rosters, strips PII anomalies",
              },
              {
                icon: "smart_toy",
                iconTone: "text-[#adc6ff] bg-[#070e1d]",
                title: "AI Absentee Analytics",
                meta: "NexaCore",
                metaTone: "text-[#adc6ff]",
                desc: "Computes overtime, shift gaps & trends",
              },
              {
                icon: "verified_user",
                iconTone: "text-amber-400 bg-amber-500/20",
                title: "Human Approval Gate",
                meta: "Intervention",
                metaTone: "text-amber-400",
                desc: "Waits for 1-tap review from HR Operations",
              },
              {
                icon: "mail",
                iconTone: "text-[#c0c1ff] bg-[#070e1d]",
                title: "Executive Dispatch & PDF",
                meta: "SMTP / SES",
                metaTone: "text-[#4edea3]",
                desc: "Attaches signed audit summary sheet",
              },
            ].map((node, idx) => (
              <React.Fragment key={node.title}>
                <button
                  type="button"
                  onClick={() => setActiveScreen("workflows")}
                  className="w-full text-left flex items-start gap-3 p-2.5 rounded-xl bg-[#232a3a] hover:bg-[#2e3545] transition-colors"
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${node.iconTone}`}
                  >
                    <span className="material-symbols-outlined text-[18px]">{node.icon}</span>
                  </div>
                  <div className="flex flex-col min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-sm font-semibold text-[#dce2f7] truncate">{node.title}</span>
                      <span className={`font-mono text-[11px] shrink-0 ${node.metaTone}`}>{node.meta}</span>
                    </div>
                    <span className="text-xs text-[#c2c6d6] truncate">{node.desc}</span>
                  </div>
                </button>
                {idx < 4 && <div className="w-0.5 h-2 bg-[#424754]/50 ml-6 self-start" />}
              </React.Fragment>
            ))}
          </div>

          <div className="flex items-center justify-between pt-1 px-1 text-[#c2c6d6] font-mono text-xs">
            <div className="flex items-center gap-1.5 text-[#4edea3]">
              <span className="material-symbols-outlined text-[16px]">bolt</span>
              <span>Generated in 1.4s</span>
            </div>
            <span>0 Lines of Code</span>
          </div>
        </section>
      </div>

      {/* 2. Key Capabilities Matrix */}
      <section className="flex flex-col gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-xs font-semibold text-[#adc6ff]">Autonomous Core</span>
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#dce2f7]">
            Enterprise Engine Capabilities
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => setActiveScreen("agent-builder")}
            className="text-left flex flex-col p-4 rounded-2xl bg-[#141b2b] hover:bg-[#191f2f] border border-[#424754]/20 transition-colors gap-2"
          >
            <div className="w-10 h-10 rounded-xl bg-[#4d8eff]/20 flex items-center justify-center text-[#adc6ff] mb-1">
              <span className="material-symbols-outlined text-[22px]">smart_toy</span>
            </div>
            <span className="font-display text-base font-semibold text-[#dce2f7]">AI Agent Builder</span>
            <p className="text-xs sm:text-sm text-[#c2c6d6] leading-relaxed flex-1">
              Natural language agent generation with strict token sandboxing and granular permission guards.
            </p>
            <div className="mt-2 inline-flex items-center gap-1 text-[#adc6ff] text-xs font-semibold">
              <span>Explore Agents</span>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveScreen("approvals")}
            className="text-left flex flex-col p-4 rounded-2xl bg-[#141b2b] hover:bg-[#191f2f] border border-[#424754]/20 transition-colors gap-2"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400 mb-1">
              <span className="material-symbols-outlined text-[22px]">verified_user</span>
            </div>
            <span className="font-display text-base font-semibold text-[#dce2f7]">Human-in-the-Loop Safety</span>
            <p className="text-xs sm:text-sm text-[#c2c6d6] leading-relaxed flex-1">
              Zero unauthorized live actions. 1-tap mobile reviews for salary adjustments, invoices, and records.
            </p>
            <div className="mt-2 inline-flex items-center gap-1 text-amber-400 text-xs font-semibold">
              <span>Safe Guards</span>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setRecipeModalOpen(true)}
            className="text-left flex flex-col p-4 rounded-2xl bg-[#141b2b] hover:bg-[#191f2f] border border-[#424754]/20 transition-colors gap-2"
          >
            <div className="w-10 h-10 rounded-xl bg-[#00a572]/30 flex items-center justify-center text-[#4edea3] mb-1">
              <span className="material-symbols-outlined text-[22px]">hub</span>
            </div>
            <span className="font-display text-base font-semibold text-[#dce2f7]">60+ Prebuilt Recipes</span>
            <p className="text-xs sm:text-sm text-[#c2c6d6] leading-relaxed flex-1">
              Plug-and-play recipes for payroll reconciliation, ticketing triage, lead enrichment, and vendor billing.
            </p>
            <div className="mt-2 inline-flex items-center gap-1 text-[#4edea3] text-xs font-semibold">
              <span>Browse Library</span>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setActiveScreen("telemetry")}
            className="text-left flex flex-col p-4 rounded-2xl bg-[#141b2b] hover:bg-[#191f2f] border border-[#424754]/20 transition-colors gap-2"
          >
            <div className="w-10 h-10 rounded-xl bg-[#3131c0]/30 flex items-center justify-center text-[#c0c1ff] mb-1">
              <span className="material-symbols-outlined text-[22px]">healing</span>
            </div>
            <span className="font-display text-base font-semibold text-[#dce2f7]">Self-Healing Engine</span>
            <p className="text-xs sm:text-sm text-[#c2c6d6] leading-relaxed flex-1">
              Automatic retry backoffs, API schema reconciliation, and immutable tamper-proof audit trails.
            </p>
            <div className="mt-2 inline-flex items-center gap-1 text-[#c0c1ff] text-xs font-semibold">
              <span>Reliability SLA</span>
              <span className="material-symbols-outlined text-[14px]">chevron_right</span>
            </div>
          </button>
        </div>
      </section>

      {/* 3. Visual Feature Inset + ROI Stats Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 flex flex-col w-full rounded-2xl overflow-hidden bg-[#191f2f] shadow-lg border border-[#424754]/20">
          <div className="relative w-full h-48 lg:h-56 bg-[#070e1d]">
            <ResilientImage
              src={ASSETS.commandHeroVisual}
              alt="NexaFlow AI business intelligence operations command dashboard"
              className="w-full h-full object-cover"
              fallbackIcon="monitoring"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#191f2f] via-[#191f2f]/40 to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#070e1d]/85 backdrop-blur-md">
                <span className="material-symbols-outlined text-[14px] text-[#4edea3]">security</span>
                <span className="font-mono text-xs text-[#dce2f7]">SOC2 Type II &amp; ISO 27001 Ready</span>
              </div>
            </div>
          </div>
          <div className="p-4 flex flex-col gap-1.5 flex-1 justify-between">
            <div>
              <span className="font-display text-sm font-semibold text-[#dce2f7]">
                Real-Time Autonomous Oversight
              </span>
              <p className="text-xs sm:text-sm text-[#c2c6d6] mt-1 leading-relaxed">
                Monitor active agents, review human intervention queues, and revoke credentials in single-tap immediacy.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveScreen("dashboard")}
              className="self-start mt-2 text-xs font-semibold text-[#adc6ff] hover:underline flex items-center gap-1"
            >
              <span>Open Command Center</span>
              <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </button>
          </div>
        </div>

        {/* 4. Quick Social Proof & ROI Stats Grid */}
        <section className="lg:col-span-7 flex flex-col justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-xs font-semibold text-[#4edea3]">Tangible Impact</span>
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#dce2f7]">
              Engineered for Rapid ROI
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3 flex-1">
            <div className="flex flex-col justify-between p-4 rounded-2xl bg-[#191f2f] border border-[#424754]/20">
              <div className="flex items-center justify-between mb-1">
                <span className="font-display text-2xl sm:text-3xl font-bold text-[#adc6ff] tabular-nums">85%</span>
                <span className="material-symbols-outlined text-[20px] text-[#adc6ff]">hourglass_bottom</span>
              </div>
              <div>
                <span className="font-display text-sm font-semibold text-[#dce2f7] block">Manual Hours Saved</span>
                <span className="text-xs text-[#c2c6d6]">Eliminates repetitive data-entry chores</span>
              </div>
            </div>

            <div className="flex flex-col justify-between p-4 rounded-2xl bg-[#191f2f] border border-[#424754]/20">
              <div className="flex items-center justify-between mb-1">
                <span className="font-display text-2xl sm:text-3xl font-bold text-[#4edea3] tabular-nums">99.9%</span>
                <span className="material-symbols-outlined text-[20px] text-[#4edea3]">task_alt</span>
              </div>
              <div>
                <span className="font-display text-sm font-semibold text-[#dce2f7] block">Execution Accuracy</span>
                <span className="text-xs text-[#c2c6d6]">Deterministic schema enforcement</span>
              </div>
            </div>

            <div className="flex flex-col justify-between p-4 rounded-2xl bg-[#191f2f] border border-[#424754]/20">
              <div className="flex items-center justify-between mb-1">
                <span className="font-display text-2xl sm:text-3xl font-bold text-[#c0c1ff] tabular-nums">$0</span>
                <span className="material-symbols-outlined text-[20px] text-[#c0c1ff]">code_off</span>
              </div>
              <div>
                <span className="font-display text-sm font-semibold text-[#dce2f7] block">Zero-Code Setup</span>
                <span className="text-xs text-[#c2c6d6]">No dev backlog dependency</span>
              </div>
            </div>

            <div className="flex flex-col justify-between p-4 rounded-2xl bg-[#191f2f] border border-[#424754]/20">
              <div className="flex items-center justify-between mb-1">
                <span className="font-display text-2xl sm:text-3xl font-bold text-[#adc6ff] tabular-nums">&lt; 5m</span>
                <span className="material-symbols-outlined text-[20px] text-[#adc6ff]">rocket_launch</span>
              </div>
              <div>
                <span className="font-display text-sm font-semibold text-[#dce2f7] block">Time to 1st Agent</span>
                <span className="text-xs text-[#c2c6d6]">From idea to live automated flow</span>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 5. Bottom Call-to-Action Card */}
      <section className="flex flex-col lg:flex-row lg:items-center lg:justify-between w-full p-5 sm:p-6 rounded-2xl bg-[#232a3a] shadow-2xl relative overflow-hidden gap-6 border border-[#424754]/25">
        <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-[#4d8eff]/20 rounded-full blur-2xl pointer-events-none" />
        <div className="flex flex-col gap-2 relative z-10 lg:max-w-lg">
          <div className="flex items-center gap-1.5 text-[#4edea3] text-xs font-semibold">
            <span className="material-symbols-outlined text-[16px]">bolt</span>
            <span>Immediate Activation</span>
          </div>
          <h3 className="font-display text-xl sm:text-2xl font-bold text-[#dce2f7]">
            Ready to Put Your Business on Autopilot?
          </h3>
          <p className="text-xs sm:text-sm text-[#c2c6d6]">
            Build your first agent in under 5 minutes. No credit card required. Free tier includes 1,000 monthly
            executions.
          </p>
        </div>

        <form onSubmit={handleLeadSubmit} className="flex flex-col gap-2.5 relative z-10 w-full lg:max-w-md">
          <div className="flex flex-col w-full">
            <label className="text-xs text-[#c2c6d6] mb-1" htmlFor="workEmail">
              Work Email Address
            </label>
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute left-3 text-[#8c909f] text-[20px]">mail</span>
              <input
                ref={emailInputRef}
                id="workEmail"
                name="email"
                type="email"
                required
                disabled={submitted}
                value={workEmail}
                onChange={(e) => setWorkEmail(e.target.value)}
                placeholder="alex@company.com"
                className="w-full min-h-[48px] pl-10 pr-4 rounded-xl bg-[#070e1d] text-[#dce2f7] text-sm placeholder:text-[#8c909f] focus:outline-none focus:ring-2 focus:ring-[#adc6ff] shadow-inner disabled:opacity-70"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitted}
            className="w-full flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-xl bg-gradient-to-r from-[#4d8eff] to-[#3131c0] text-[#dce2f7] font-display text-sm font-semibold shadow-[0_8px_24px_rgba(77,142,255,0.3)] hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-75"
          >
            <span>{submitted ? "Workspace Ready" : "Get Started Free"}</span>
            <span className="material-symbols-outlined text-[20px]">
              {submitted ? "check_circle" : "arrow_forward"}
            </span>
          </button>

          {submitted && (
            <div className="flex items-center gap-2 p-2.5 rounded-lg bg-[#00a572]/30 text-[#4edea3] text-xs">
              <span className="material-symbols-outlined text-[18px]">check_circle</span>
              <span>Magic link dispatched! Check your inbox or jump directly into the dashboard.</span>
            </div>
          )}

          <div className="flex items-center justify-center gap-1.5 pt-1 text-xs text-[#c2c6d6]">
            <span>Already using NexaFlow?</span>
            <button
              type="button"
              onClick={() => setActiveScreen(authUser ? "dashboard" : "login")}
              className="text-[#adc6ff] font-semibold hover:underline"
            >
              {authUser ? "Open Command Center" : "Sign In with Google"}
            </button>
          </div>
        </form>
      </section>

      {/* 2-Min Demo Interactive Walkthrough Modal */}
      {demoModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#191f2f] border border-[#424754]/40 p-5 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#adc6ff]">play_circle</span>
                <h3 className="font-display text-base font-semibold text-[#dce2f7]">
                  NexaFlow AI — 2-Min Interactive Walkthrough
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDemoModalOpen(false)}
                className="p-1.5 rounded-lg text-[#8c909f] hover:text-[#dce2f7] hover:bg-[#232a3a]"
                aria-label="Close modal"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="rounded-xl bg-[#070e1d] p-4 flex flex-col gap-3">
              {[
                {
                  step: "01. Plain-English Prompt",
                  detail: "Describe an operational workflow in natural language — no YAML or Python boilerplate.",
                  screen: "agent-builder" as const,
                  cta: "Open Agent Builder",
                },
                {
                  step: "02. Deterministic Node Graph",
                  detail: "Inspect CRON triggers, Excel parsers, LLM classifiers, and branching SLA logic visually.",
                  screen: "workflows" as const,
                  cta: "Inspect Graph",
                },
                {
                  step: "03. 1-Tap Human Approval Gate",
                  detail: "Every sensitive invoice batch or outbound HR email pauses for cryptographic human sign-off.",
                  screen: "approvals" as const,
                  cta: "View Approval Queue",
                },
              ].map((item) => (
                <div key={item.step} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#141b2b]">
                  <div className="min-w-0">
                    <div className="font-display text-sm font-semibold text-[#dce2f7]">{item.step}</div>
                    <p className="text-xs text-[#c2c6d6] mt-0.5">{item.detail}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDemoModalOpen(false);
                      setActiveScreen(item.screen);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#232a3a] hover:bg-[#2e3545] text-[#adc6ff] text-xs font-semibold whitespace-nowrap shrink-0"
                  >
                    {item.cta}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Prebuilt Recipes Library Modal */}
      {recipeModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#191f2f] border border-[#424754]/40 p-5 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#4edea3]">hub</span>
                <h3 className="font-display text-base font-semibold text-[#dce2f7]">Enterprise Recipe Library</h3>
              </div>
              <button
                type="button"
                onClick={() => setRecipeModalOpen(false)}
                className="p-1.5 rounded-lg text-[#8c909f] hover:text-[#dce2f7] hover:bg-[#232a3a]"
                aria-label="Close modal"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="flex flex-col gap-2.5">
              {[
                {
                  title: "Invoice PDF to SAP ERP Reconciliation",
                  prompt: "Extract PO PDFs & match SAP entries with CFO sign-off over $10,000",
                  tag: "Finance",
                },
                {
                  title: "HR Daily Attendance & Overtime Audit",
                  prompt: "Run Daily HR Attendance anomaly audit on OneDrive Excel rosters at 6 PM",
                  tag: "HR Ops",
                },
                {
                  title: "Customer Support Sentiment & Refund Triage",
                  prompt: "Customer Ticket Auto-Triage & Sentiment Route with Slack escalation",
                  tag: "Support",
                },
                {
                  title: "Weekly Salesforce Revenue Forecast Brief",
                  prompt: "Weekly Salesforce Forecast to Exec Slack with variance summary PDF",
                  tag: "RevOps",
                },
              ].map((recipe) => (
                <button
                  key={recipe.title}
                  type="button"
                  onClick={async () => {
                    setRecipeModalOpen(false);
                    await synthesizeFromPrompt(recipe.prompt, "workflows");
                  }}
                  className="text-left p-3.5 rounded-xl bg-[#141b2b] hover:bg-[#232a3a] transition-colors flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-semibold text-[#dce2f7] truncate">
                        {recipe.title}
                      </span>
                      <span className="text-[11px] font-mono text-[#4edea3] shrink-0">· {recipe.tag}</span>
                    </div>
                    <p className="text-xs text-[#c2c6d6] mt-0.5 truncate">{recipe.prompt}</p>
                  </div>
                  <span className="material-symbols-outlined text-[18px] text-[#adc6ff] shrink-0">arrow_forward</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

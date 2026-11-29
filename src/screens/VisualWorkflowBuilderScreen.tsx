import React, { useState } from "react";
import { useNexaFlow } from "../context/NexaFlowContext";
import type { NodeCategory, WorkflowNode } from "../types/nexaflow";

type FilterCat = "all" | "trigger" | "logic" | "human-gate" | "sink";
type InspectorTab = "parameters" | "schema" | "error";

export function VisualWorkflowBuilderScreen() {
  const {
    workflow,
    selectedNodeId,
    setSelectedNodeId,
    updateNodeConfig,
    addWorkflowNode,
    addTelemetryLog,
    addStreamEvent,
    setActiveScreen,
    pushToast,
  } = useNexaFlow();

  const [mode, setMode] = useState<"canvas" | "telemetry">("canvas");
  const [filterCat, setFilterCat] = useState<FilterCat>("all");
  const [zoomPct, setZoomPct] = useState<number>(100);
  const [snapGrid, setSnapGrid] = useState<boolean>(true);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("parameters");
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [dryRunning, setDryRunning] = useState(false);
  const [deploying, setDeploying] = useState(false);

  const [newNodeTitle, setNewNodeTitle] = useState("");
  const [newNodeCategory, setNewNodeCategory] = useState<NodeCategory>("reasoning");
  const [newNodeEngine, setNewNodeEngine] = useState("Gemini 4");

  const selectedNode =
    workflow.nodes.find((n) => n.id === selectedNodeId) ||
    workflow.nodes.find((n) => n.category === "reasoning") ||
    workflow.nodes[0];

  const hoursThreshold = selectedNode?.config?.hoursThreshold ?? 8.5;
  const escalationWindow = selectedNode?.config?.escalationWindow ?? "48h before SLA Escalation";
  const rules = selectedNode?.config?.rules ?? [];

  const filteredNodes = workflow.nodes.filter((n) => {
    if (filterCat === "all") return true;
    if (filterCat === "trigger") return n.category === "trigger";
    if (filterCat === "logic") return n.category === "ingest" || n.category === "reasoning";
    if (filterCat === "human-gate") return n.category === "human-gate";
    if (filterCat === "sink") return n.category === "sink";
    return true;
  });

  const handleDryRun = () => {
    if (dryRunning) return;
    setDryRunning(true);
    setTimeout(() => {
      setDryRunning(false);
      addTelemetryLog({
        severity: "success",
        source: "Dry-Run Sandbox",
        message: `Synthetic pass complete on "${workflow.title}" (${workflow.nodes.length} nodes verified in 340ms).`,
      });
      pushToast("Dry-Run Passed (340ms)", "All pipeline nodes passed schema & sandbox checks.", "success");
    }, 900);
  };

  const handleDeploy = () => {
    if (deploying) return;
    setDeploying(true);
    setTimeout(() => {
      setDeploying(false);
      addStreamEvent({
        text: `Deployed armed blueprint "${workflow.title}" (${workflow.version}) to production fleet.`,
        dotColor: "tertiary",
      });
      pushToast("Blueprint Armed & Deployed", `"${workflow.title}" is now live in production.`, "success");
    }, 900);
  };

  const handleSaveInspector = () => {
    pushToast("Node Configuration Saved", `Updated parameters for ${selectedNode?.title || "Step"}.`, "success");
  };

  const handleAddNodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNodeTitle.trim()) return;
    const labelMap: Record<NodeCategory, string> = {
      trigger: "TRIGGER",
      ingest: "DATA INGEST",
      reasoning: "AI REASONING",
      "human-gate": "HUMAN GATE",
      sink: "ACTION SINK",
    };
    const iconMap: Record<NodeCategory, string> = {
      trigger: "schedule",
      ingest: "cloud_sync",
      reasoning: "psychology",
      "human-gate": "person_alert",
      sink: "send_and_archive",
    };
    const accentMap: Record<NodeCategory, WorkflowNode["accentColor"]> = {
      trigger: "tertiary",
      ingest: "secondary",
      reasoning: "primary",
      "human-gate": "error",
      sink: "tertiary",
    };

    addWorkflowNode({
      category: newNodeCategory,
      categoryLabel: labelMap[newNodeCategory],
      engineTag: newNodeEngine.trim() || "NexaCore",
      title: newNodeTitle.trim(),
      subtitle: `Configured ${labelMap[newNodeCategory].toLowerCase()} step in ${workflow.title}`,
      statusLabel: "Ready",
      icon: iconMap[newNodeCategory],
      accentColor: accentMap[newNodeCategory],
      metaLeftLabel: "Runtime",
      metaLeftValue: newNodeEngine.trim() || "NexaCore",
      metaRightLabel: "Sandbox",
      metaRightValue: "SOC2 Isolated",
    });

    setNewNodeTitle("");
    setAddModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Top Workflow Context & Control Header */}
      <section className="rounded-2xl bg-[#070e1d]/90 p-4 sm:p-5 border border-[#424754]/25 flex flex-col gap-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0 text-xs">
            <span className="font-semibold text-[#4edea3] whitespace-nowrap">{workflow.status}</span>
            <span aria-hidden="true" className="text-[#424754]">
              ·
            </span>
            <span className="font-mono text-[#c2c6d6] truncate">
              {workflow.version} · {workflow.scheduleTag}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setHistoryOpen((h) => !h)}
              className="w-8 h-8 rounded-lg bg-[#232a3a] text-[#dce2f7] hover:bg-[#323949] flex items-center justify-center transition-colors"
              title="Version History"
            >
              <span className="material-symbols-outlined text-[18px]">history</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen("agent-builder")}
              className="w-8 h-8 rounded-lg bg-[#232a3a] text-[#dce2f7] hover:bg-[#323949] flex items-center justify-center transition-colors"
              title="Edit Directive in Agent Builder"
            >
              <span className="material-symbols-outlined text-[18px]">tune</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="min-w-0">
            <h1 className="font-display text-lg sm:text-xl font-semibold text-[#dce2f7] tracking-tight truncate">
              {workflow.title}
            </h1>
            <p className="text-xs sm:text-sm text-[#c2c6d6] truncate">{workflow.description}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDryRun}
              disabled={dryRunning}
              className="min-h-[38px] px-3.5 rounded-lg bg-[#232a3a] hover:bg-[#323949] text-[#dce2f7] font-display text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px] text-[#adc6ff]">
                {dryRunning ? "progress_activity" : "play_arrow"}
              </span>
              <span>{dryRunning ? "Simulating..." : "Dry Run"}</span>
            </button>
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="min-h-[38px] px-3.5 rounded-lg bg-[#4d8eff] hover:bg-[#adc6ff] text-[#001a42] font-display text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">add_circle</span>
              <span>Add Node</span>
            </button>
          </div>
        </div>

        {historyOpen && (
          <div className="rounded-xl bg-[#141b2b] p-3 border border-[#424754]/30 flex flex-col gap-1.5 text-xs">
            <div className="font-display font-semibold text-[#dce2f7]">Recent Blueprint Revisions</div>
            <div className="flex items-center justify-between text-[#c2c6d6] font-mono">
              <span>{workflow.version} · Armed by @sarah_lead (Current)</span>
              <span className="text-[#4edea3]">Active</span>
            </div>
            <div className="flex items-center justify-between text-[#8c909f] font-mono">
              <span>v2.0 · Added Biometric Human Gate #04</span>
              <span>2d ago</span>
            </div>
          </div>
        )}

        {/* Mode Selector */}
        <div className="grid grid-cols-2 p-1 rounded-xl bg-[#141b2b] max-w-md">
          <button
            type="button"
            onClick={() => setMode("canvas")}
            className={`py-1.5 px-3 rounded-lg font-display text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
              mode === "canvas" ? "bg-[#232a3a] text-[#dce2f7] shadow-sm" : "text-[#c2c6d6] hover:text-[#dce2f7]"
            }`}
          >
            <span className="material-symbols-outlined text-[16px] text-[#adc6ff]">account_tree</span>
            <span>Graph Canvas</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("telemetry")}
            className={`py-1.5 px-3 rounded-lg font-display text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
              mode === "telemetry" ? "bg-[#232a3a] text-[#dce2f7] shadow-sm" : "text-[#c2c6d6] hover:text-[#dce2f7]"
            }`}
          >
            <span className="material-symbols-outlined text-[16px] text-[#4edea3]">monitoring</span>
            <span>Telemetry (2.4k/s)</span>
          </button>
        </div>
      </section>

      {/* Mini HUD & Node Category Filter Ribbon */}
      <section className="px-3 py-2.5 rounded-xl bg-[#141b2b] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 border border-[#424754]/20">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setZoomPct((z) => (z === 100 ? 90 : 100))}
            className="font-mono text-xs px-2.5 py-1 rounded-lg bg-[#191f2f] text-[#adc6ff] font-medium tabular-nums"
          >
            Zoom {zoomPct}%
          </button>
          <button
            type="button"
            onClick={() => {
              setZoomPct(100);
              setFilterCat("all");
            }}
            className="p-1.5 rounded-lg hover:bg-[#191f2f] text-[#c2c6d6] hover:text-[#dce2f7]"
            title="Recenter & Reset Filters"
          >
            <span className="material-symbols-outlined text-[16px]">filter_center_focus</span>
          </button>
          <button
            type="button"
            onClick={() => setSnapGrid((g) => !g)}
            className={`p-1.5 rounded-lg transition-colors ${
              snapGrid ? "bg-[#191f2f] text-[#4edea3]" : "text-[#c2c6d6] hover:bg-[#191f2f]"
            }`}
            title="Toggle Grid Guides"
          >
            <span className="material-symbols-outlined text-[16px]">grid_4x4</span>
          </button>
          <span className="text-xs text-[#8c909f] tabular-nums">{workflow.nodes.length} Steps Configured</span>
        </div>

        {/* Interactive Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: "all" as const, label: `All (${workflow.nodes.length})` },
            { id: "trigger" as const, label: "Triggers" },
            { id: "logic" as const, label: "Logic & Ingest" },
            { id: "human-gate" as const, label: "Human Gates" },
            { id: "sink" as const, label: "Sinks" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterCat(tab.id)}
              className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                filterCat === tab.id
                  ? "bg-[#adc6ff] text-[#002e6a]"
                  : "bg-[#232a3a] text-[#c2c6d6] hover:text-[#dce2f7]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {mode === "telemetry" ? (
        <section className="rounded-2xl bg-[#191f2f] p-5 border border-[#424754]/25 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-semibold text-[#dce2f7]">
                Pipeline Node Performance Breakdown
              </h2>
              <p className="text-xs text-[#c2c6d6]">Live P95 latency &amp; token consumption per node</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveScreen("telemetry")}
              className="px-3 py-1.5 rounded-lg bg-[#232a3a] hover:bg-[#2e3545] text-xs font-semibold text-[#adc6ff]"
            >
              Open Full Telemetry
            </button>
          </div>
          <div className="flex flex-col gap-3">
            {workflow.nodes.map((node, i) => {
              const widths = [6, 24, 68, 16, 10];
              const lats = ["12ms · 0 tok", "340ms · 142 rows", "1,480ms · 1,240 tok", "220ms · Push", "88ms · AES"];
              return (
                <div key={node.id} className="flex flex-col gap-1">
                  <div className="flex items-center justify-between font-mono text-xs">
                    <span className="text-[#dce2f7] truncate">
                      {node.stepNumber} {node.title}
                    </span>
                    <span className="text-[#adc6ff] tabular-nums shrink-0">{lats[i % lats.length]}</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#070e1d] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#4d8eff]"
                      style={{ width: `${widths[i % widths.length]}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : (
        /* Main Graph Canvas + Side-by-Side Node Inspector on Desktop */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Interactive Visual Workflow Canvas */}
          <section
            className="lg:col-span-7 relative rounded-2xl bg-[#070e1d]/60 p-4 sm:p-5 border border-[#424754]/20 flex flex-col items-center"
            style={{ transform: zoomPct !== 100 ? `scale(${zoomPct / 100})` : undefined, transformOrigin: "top center" }}
          >
            {snapGrid && (
              <div className="absolute inset-0 pointer-events-none opacity-15 bg-[radial-gradient(#8c909f_1px,transparent_1px)] [background-size:16px_16px] rounded-2xl" />
            )}

            <div className="w-full flex flex-col items-center relative z-10">
              {filteredNodes.map((node, idx) => {
                const isSelected = selectedNode?.id === node.id;
                const accentBadge =
                  node.accentColor === "tertiary"
                    ? "text-[#4edea3] bg-[#00a572]/20"
                    : node.accentColor === "secondary"
                      ? "text-[#c0c1ff] bg-[#3131c0]/30"
                      : node.accentColor === "error"
                        ? "text-[#ffb4ab] bg-[#93000a]/30"
                        : "text-[#adc6ff] bg-[#4d8eff]/20";

                return (
                  <React.Fragment key={node.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedNodeId(node.id)}
                      className={`w-full text-left rounded-xl p-4 transition-all relative overflow-hidden ${
                        isSelected
                          ? "bg-[#232a3a] ring-2 ring-[#adc6ff]/80 shadow-xl"
                          : "bg-[#191f2f] hover:bg-[#232a3a]/80 border border-[#424754]/20 shadow-md"
                      }`}
                    >
                      {isSelected && (
                        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#adc6ff] via-[#4edea3] to-[#adc6ff]" />
                      )}

                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${accentBadge}`}
                          >
                            <span className="material-symbols-outlined text-[20px]">{node.icon}</span>
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 font-mono text-[11px]">
                              <span className="text-[#adc6ff] font-semibold">{node.categoryLabel}</span>
                              <span className="text-[#8c909f]">{node.stepNumber}</span>
                              <span className="text-[#4edea3]">· {node.engineTag}</span>
                            </div>
                            <h2 className="font-display text-sm font-semibold text-[#dce2f7] truncate mt-0.5">
                              {node.title}
                            </h2>
                          </div>
                        </div>

                        <span className="font-mono text-[11px] text-[#c2c6d6] shrink-0">
                          {isSelected ? "Inspecting" : node.statusLabel}
                        </span>
                      </div>

                      <p className="text-xs text-[#c2c6d6] mt-2 leading-relaxed">{node.subtitle}</p>

                      {(node.metaLeftValue || node.metaRightValue) && (
                        <div className="mt-3 grid grid-cols-2 gap-2">
                          <div className="bg-[#141b2b] p-2 rounded-lg">
                            <span className="text-[11px] text-[#8c909f] block">{node.metaLeftLabel}</span>
                            <span className="font-mono text-xs text-[#dce2f7] truncate block">
                              {node.metaLeftValue}
                            </span>
                          </div>
                          <div className="bg-[#141b2b] p-2 rounded-lg">
                            <span className="text-[11px] text-[#8c909f] block">{node.metaRightLabel}</span>
                            <span className="font-mono text-xs text-[#4edea3] truncate block">
                              {node.metaRightValue}
                            </span>
                          </div>
                        </div>
                      )}
                    </button>

                    {/* Branching or Linear Connector */}
                    {idx < filteredNodes.length - 1 &&
                      (node.category === "reasoning" ? (
                        <div className="w-full flex justify-between px-8 sm:px-12 my-1">
                          <div className="flex flex-col items-center">
                            <div className="w-0.5 h-4 bg-[#ffb4ab]" />
                            <span className="font-mono text-[10px] text-[#ffb4ab] bg-[#070e1d] px-1.5 py-0.5 rounded">
                              True (Requires Review)
                            </span>
                            <div className="w-0.5 h-3 bg-[#ffb4ab]" />
                          </div>
                          <div className="flex flex-col items-center opacity-50">
                            <div className="w-0.5 h-4 bg-[#8c909f]" />
                            <span className="font-mono text-[10px] text-[#8c909f] bg-[#070e1d] px-1.5 py-0.5 rounded">
                              False (Bypassed)
                            </span>
                            <div className="w-0.5 h-3 bg-[#8c909f]" />
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center my-1">
                          <div className="w-0.5 h-4 bg-[#4edea3]/60" />
                          {node.payloadLabel && (
                            <span className="font-mono text-[10px] text-[#4edea3] bg-[#070e1d] px-1.5 py-0.5 rounded">
                              {node.payloadLabel}
                            </span>
                          )}
                          <div className="w-0.5 h-3 bg-[#adc6ff]/50" />
                        </div>
                      ))}
                  </React.Fragment>
                );
              })}
            </div>
          </section>

          {/* Node Inspector Panel */}
          <section className="lg:col-span-5 rounded-2xl bg-[#232a3a] shadow-2xl overflow-hidden border border-[#424754]/30 lg:sticky lg:top-20">
            <div className="p-4 bg-[#2e3545] flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="font-mono text-[11px] text-[#adc6ff] block">
                  STEP {selectedNode?.stepNumber || "#03"} CONFIGURATION
                </span>
                <h3 className="font-display text-base font-semibold text-[#dce2f7] truncate">
                  {selectedNode?.title || "Node Inspector"}
                </h3>
              </div>
              <button
                type="button"
                onClick={handleSaveInspector}
                className="px-3.5 py-1.5 rounded-lg bg-[#adc6ff] hover:bg-[#d8e2ff] text-[#002e6a] font-display text-xs font-semibold transition-colors flex items-center gap-1 shrink-0"
              >
                <span className="material-symbols-outlined text-[16px]">check</span>
                <span>Save</span>
              </button>
            </div>

            {/* Inspector Tabs */}
            <div className="flex items-center bg-[#141b2b] px-4 pt-2 gap-4 overflow-x-auto">
              {[
                { id: "parameters" as const, label: "Parameters" },
                { id: "schema" as const, label: "Data Schema" },
                { id: "error" as const, label: "Error Policy" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setInspectorTab(t.id)}
                  className={`pb-2.5 px-1 font-display text-xs font-semibold whitespace-nowrap border-b-2 transition-colors ${
                    inspectorTab === t.id
                      ? "border-[#adc6ff] text-[#adc6ff]"
                      : "border-transparent text-[#c2c6d6] hover:text-[#dce2f7]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="p-4 flex flex-col gap-4">
              {inspectorTab === "parameters" && (
                <>
                  {/* Working Hours Threshold Slider */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                      <label className="font-display text-xs font-semibold text-[#dce2f7]" htmlFor="hoursSlider">
                        Working Hours Threshold
                      </label>
                      <span className="font-mono text-xs text-[#adc6ff] font-semibold tabular-nums">
                        {hoursThreshold.toFixed(1)} hrs / day
                      </span>
                    </div>
                    <input
                      id="hoursSlider"
                      type="range"
                      min={6.0}
                      max={12.0}
                      step={0.5}
                      value={hoursThreshold}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        if (!selectedNode) return;
                        updateNodeConfig(selectedNode.id, (n) => ({
                          ...n,
                          config: {
                            ...n.config,
                            hoursThreshold: val,
                          },
                        }));
                      }}
                      className="w-full h-2 bg-[#070e1d] rounded-lg appearance-none cursor-pointer accent-[#adc6ff]"
                    />
                    <div className="flex justify-between text-[11px] text-[#8c909f] tabular-nums">
                      <span>6.0h (Part-time)</span>
                      <span>8.5h (Standard)</span>
                      <span>12.0h (Max)</span>
                    </div>
                  </div>

                  {/* Absence Escalation Window */}
                  <div className="flex flex-col gap-1">
                    <label className="font-display text-xs font-semibold text-[#dce2f7]" htmlFor="slaWindowInput">
                      Absence Escalation Window
                    </label>
                    <div className="flex items-center bg-[#070e1d] rounded-xl px-3 py-2 text-[#dce2f7]">
                      <span className="material-symbols-outlined text-[#8c909f] text-[18px] mr-2">alarm</span>
                      <input
                        id="slaWindowInput"
                        type="text"
                        value={escalationWindow}
                        onChange={(e) => {
                          if (!selectedNode) return;
                          updateNodeConfig(selectedNode.id, (n) => ({
                            ...n,
                            config: {
                              ...n.config,
                              escalationWindow: e.target.value,
                            },
                          }));
                        }}
                        className="bg-transparent text-xs text-[#dce2f7] w-full focus:outline-none"
                      />
                      <span className="font-mono text-[11px] text-[#adc6ff] shrink-0">Hourly</span>
                    </div>
                  </div>

                  {/* Flagging Rules Toggles */}
                  {rules.length > 0 && (
                    <div className="flex flex-col gap-2">
                      <span className="font-display text-xs font-semibold text-[#dce2f7]">
                        Anomaly Classification Criteria
                      </span>
                      {rules.map((rule) => (
                        <div
                          key={rule.id}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-[#070e1d] gap-2"
                        >
                          <div className="flex flex-col min-w-0">
                            <span className="font-display text-xs font-semibold text-[#dce2f7]">{rule.label}</span>
                            <span className="text-[11px] text-[#c2c6d6] truncate">{rule.description}</span>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={rule.enabled}
                            onClick={() => {
                              if (!selectedNode) return;
                              updateNodeConfig(selectedNode.id, (n) => ({
                                ...n,
                                config: {
                                  ...n.config,
                                  rules: (n.config?.rules || []).map((r) =>
                                    r.id === rule.id ? { ...r, enabled: !r.enabled } : r
                                  ),
                                },
                              }));
                            }}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors duration-200 ${
                              rule.enabled ? "bg-[#4d8eff]" : "bg-[#2e3545]"
                            }`}
                          >
                            <span
                              className={`inline-block h-5 w-5 transform rounded-full transition duration-200 mt-0.5 ${
                                rule.enabled
                                  ? "translate-x-5.5 bg-[#00285d]"
                                  : "translate-x-0.5 bg-[#8c909f]"
                              }`}
                            />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}

              {inspectorTab === "schema" && (
                <div className="flex flex-col gap-2">
                  <span className="font-display text-xs font-semibold text-[#dce2f7]">Output Key Mappings</span>
                  <div className="bg-[#070e1d] rounded-xl p-3 font-mono text-xs flex flex-col gap-2">
                    {(
                      selectedNode?.config?.outputSchema || [
                        { key: "anomalies_detected", type: "boolean", color: "tertiary" },
                        { key: "flagged_employee_ids", type: "array[uuid]", color: "primary" },
                        { key: "sanitized_pdf_payload", type: "bytes (b64)", color: "secondary" },
                      ]
                    ).map((item) => (
                      <div key={item.key} className="flex items-center justify-between">
                        <span
                          className={
                            item.color === "tertiary"
                              ? "text-[#4edea3]"
                              : item.color === "secondary"
                                ? "text-[#c0c1ff]"
                                : "text-[#adc6ff]"
                          }
                        >
                          {item.key}
                        </span>
                        <span className="text-[#8c909f]">{item.type}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {inspectorTab === "error" && (
                <div className="flex flex-col gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-[#070e1d] flex items-center justify-between">
                    <span className="text-[#c2c6d6]">Retry Policy</span>
                    <span className="font-mono text-[#4edea3]">3x Exponential Backoff (45s)</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#070e1d] flex items-center justify-between">
                    <span className="text-[#c2c6d6]">Fallback Route</span>
                    <span className="font-mono text-amber-300">Escalate to Human Gate #04</span>
                  </div>
                  <div className="p-3 rounded-xl bg-[#070e1d] flex items-center justify-between">
                    <span className="text-[#c2c6d6]">Dead-Letter Sink</span>
                    <span className="font-mono text-[#adc6ff]">SOC2 Immutable Vault</span>
                  </div>
                </div>
              )}

              {/* Isolation Security Guardrail */}
              <div className="p-3 rounded-xl bg-[#070e1d] flex items-start gap-2.5">
                <span className="material-symbols-outlined text-[#4edea3] text-[18px] mt-0.5 shrink-0">lock</span>
                <div className="flex flex-col min-w-0">
                  <span className="font-display text-xs font-semibold text-[#dce2f7]">
                    SOC2 Memory Isolation Active
                  </span>
                  <span className="text-[11px] text-[#c2c6d6]">
                    Strict No-Write DB policy enforced. Execution state is discarded immediately after handoff.
                  </span>
                </div>
              </div>

              {/* Deployment & Execution Actions */}
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleDryRun}
                  disabled={dryRunning}
                  className="flex-1 min-h-[44px] px-3 rounded-xl bg-[#191f2f] hover:bg-[#2e3545] text-[#dce2f7] font-display text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[18px] text-[#4edea3]">science</span>
                  <span>{dryRunning ? "Testing..." : "Dry-Run Synthetic"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDeploy}
                  disabled={deploying}
                  className="flex-[1.3] min-h-[44px] px-4 rounded-xl bg-[#4d8eff] hover:bg-[#adc6ff] text-[#001a42] font-display text-xs font-semibold flex items-center justify-center gap-1.5 shadow-[0_0_20px_rgba(77,142,255,0.35)] transition-colors whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[18px]">bolt</span>
                  <span>{deploying ? "Arming..." : "Deploy Blueprint"}</span>
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* Add Node Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAddNodeSubmit}
            className="w-full max-w-md rounded-2xl bg-[#191f2f] border border-[#424754]/40 p-5 shadow-2xl flex flex-col gap-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-semibold text-[#dce2f7]">Append Workflow Node</h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="p-1 text-[#8c909f] hover:text-[#dce2f7]"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-medium text-[#c2c6d6]" htmlFor="nodeTitleInput">
                Node Name
              </label>
              <input
                id="nodeTitleInput"
                required
                value={newNodeTitle}
                onChange={(e) => setNewNodeTitle(e.target.value)}
                placeholder="e.g., Slack Ops Notification Sink"
                className="h-10 px-3 rounded-xl bg-[#070e1d] text-sm text-[#dce2f7] focus:outline-none focus:ring-1 focus:ring-[#adc6ff]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-[#c2c6d6]" htmlFor="nodeCatSelect">
                  Category
                </label>
                <select
                  id="nodeCatSelect"
                  value={newNodeCategory}
                  onChange={(e) => setNewNodeCategory(e.target.value as NodeCategory)}
                  className="h-10 px-3 rounded-xl bg-[#070e1d] text-sm text-[#dce2f7] focus:outline-none"
                >
                  <option value="trigger">Trigger</option>
                  <option value="ingest">Data Ingest</option>
                  <option value="reasoning">AI Reasoning</option>
                  <option value="human-gate">Human Gate</option>
                  <option value="sink">Action Sink</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-medium text-[#c2c6d6]" htmlFor="nodeEngineInput">
                  Runtime / Connector
                </label>
                <input
                  id="nodeEngineInput"
                  value={newNodeEngine}
                  onChange={(e) => setNewNodeEngine(e.target.value)}
                  className="h-10 px-3 rounded-xl bg-[#070e1d] text-sm text-[#dce2f7] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-[#232a3a] text-xs font-medium text-[#c2c6d6]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#4d8eff] text-[#001a42] font-display text-xs font-semibold"
              >
                Add to Canvas
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

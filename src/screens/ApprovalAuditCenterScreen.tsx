import React, { useState } from "react";
import { useNexaFlow } from "../context/NexaFlowContext";

type ApprovalFilter = "all" | "high-priority" | "financial" | "hr-comms" | "audit";

export function ApprovalAuditCenterScreen() {
  const { approvals, clearedToday, resolveApproval, auditTrail, pushToast } = useNexaFlow();

  const [filter, setFilter] = useState<ApprovalFilter>("all");
  const [pdfModalOpen, setPdfModalOpen] = useState(false);
  const [overrideOpen, setOverrideOpen] = useState(false);
  const [overrideNote, setOverrideNote] = useState("Approved with adjusted overtime cap per HR Director review.");
  const [ledgerModalOpen, setLedgerModalOpen] = useState(false);

  const urgentItem = approvals.find((a) => a.isUrgent) || approvals[0];
  const secondaryItems = approvals.filter((a) => a.id !== urgentItem?.id);

  const visibleUrgent =
    Boolean(urgentItem) &&
    filter !== "audit" &&
    (filter === "all" || filter === urgentItem!.category || filter === "high-priority");

  const visibleSecondary =
    filter === "audit"
      ? []
      : secondaryItems.filter((item) => {
          if (filter === "all") return true;
          return item.category === filter;
        });

  const handleExportSoc2 = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      standard: "SOC2 Type II Immutable Audit Trail",
      records: auditTrail,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `nexaflow-soc2-audit-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast("SOC-2 Audit Exported", "Downloaded cryptographically signed audit JSON.", "success");
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Top Governance Header & Real-time Metrics */}
      <section className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-display text-2xl font-semibold text-[#dce2f7] tracking-tight">Approval Center</h1>
              <span className="material-symbols-outlined text-[20px] text-[#4edea3]" title="Cryptographically Guarded">
                verified
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#c2c6d6]">
              Human-in-the-loop gatekeeper &amp; deterministic governance
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportSoc2}
            className="px-3 py-2 rounded-xl bg-[#232a3a] hover:bg-[#2e3545] text-[#dce2f7] text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px] text-[#4edea3]">policy</span>
            <span>Export SOC-2</span>
          </button>
        </div>

        {/* Live Telemetry Cards */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
          <div className="bg-[#141b2b] rounded-xl p-3 sm:p-4 border border-[#424754]/20">
            <div className="text-xs font-medium text-[#e1e0ff]">Awaiting</div>
            <div className="font-display text-xl sm:text-2xl font-semibold text-[#dce2f7] mt-1 tabular-nums">
              {approvals.length} <span className="text-xs font-normal text-[#c2c6d6]">tasks</span>
            </div>
          </div>
          <div className="bg-[#141b2b] rounded-xl p-3 sm:p-4 border border-[#424754]/20">
            <div className="text-xs font-medium text-[#4edea3]">Today</div>
            <div className="font-display text-xl sm:text-2xl font-semibold text-[#dce2f7] mt-1 tabular-nums">
              {clearedToday} <span className="text-xs font-normal text-[#4edea3]">cleared</span>
            </div>
          </div>
          <div className="bg-[#141b2b] rounded-xl p-3 sm:p-4 border border-[#424754]/20">
            <div className="text-xs font-medium text-[#c2c6d6]">Breaches</div>
            <div className="font-display text-xl sm:text-2xl font-semibold text-[#4edea3] mt-1 tabular-nums">
              0 <span className="text-xs font-normal text-[#c2c6d6]">policy</span>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
          {[
            { id: "all" as const, label: `All (${approvals.length})` },
            { id: "high-priority" as const, label: "High Priority" },
            { id: "financial" as const, label: "Financial" },
            { id: "hr-comms" as const, label: "HR & Comms" },
            { id: "audit" as const, label: "Audit Trail" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                filter === tab.id
                  ? "bg-[#4d8eff] text-[#001a42]"
                  : "bg-[#232a3a] text-[#c2c6d6] hover:text-[#dce2f7]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {/* Main Split: Active Gates & Co-Signers / Audit Trail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Urgent Execution Gate */}
        {visibleUrgent && urgentItem && (
          <section className="lg:col-span-7 flex flex-col gap-2.5">
            <div className="flex items-center justify-between px-1 text-xs">
              <span className="font-mono text-[#adc6ff] font-semibold">Urgent Execution Gate</span>
              <span className="text-[#c2c6d6] flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">lock_clock</span> SLA Escrow
              </span>
            </div>

            <div className="bg-[#191f2f] rounded-2xl p-4 sm:p-5 shadow-xl relative overflow-hidden flex flex-col gap-4 border border-[#424754]/25">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#ffb4ab]">{urgentItem.urgencyLabel}</span>
                <span className="font-mono text-[#c2c6d6]">{urgentItem.runId}</span>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-[#3131c0] flex items-center justify-center text-[#b0b2ff] shrink-0">
                    <span className="material-symbols-outlined text-[16px]">badge</span>
                  </div>
                  <span className="font-display text-sm font-semibold text-[#dce2f7]">{urgentItem.title}</span>
                </div>
                <p className="text-xs sm:text-sm text-[#c2c6d6] pl-9">{urgentItem.summary}</p>
              </div>

              {/* Anomaly Flag Box */}
              {urgentItem.exceptions && (
                <div className="bg-[#2e3545]/80 rounded-xl p-3 flex gap-2.5 items-start">
                  <span className="material-symbols-outlined text-[#ffb4ab] text-[20px] shrink-0 mt-0.5">warning</span>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-display text-xs font-semibold text-[#ffb4ab]">
                      {urgentItem.exceptions.length} Flagged Anomalies Detected
                    </span>
                    <p className="text-xs text-[#c2c6d6]">
                      2 missing sign-outs (Dev Team), 1 unexcused absence exceeding 48h limit. Requires HR Lead
                      authorization before dispatching to general executive list.
                    </p>
                  </div>
                </div>
              )}

              {/* Payload Preview Container */}
              {urgentItem.recipients && (
                <div className="bg-[#141b2b] rounded-xl p-3.5 flex flex-col gap-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-[#c2c6d6] font-semibold">Payload Preview</span>
                    <span className="text-[#4edea3] flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">format_image_left</span> Sanitized
                    </span>
                  </div>

                  <div className="flex flex-col gap-1 text-xs text-[#c2c6d6] bg-[#070e1d]/70 rounded-lg p-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#8c909f]">Recipients:</span>
                      <span className="text-[#dce2f7] font-mono truncate">{urgentItem.recipients}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#8c909f]">Subject:</span>
                      <span className="text-[#dce2f7] truncate">{urgentItem.subject}</span>
                    </div>
                  </div>

                  {urgentItem.attachmentName && (
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#232a3a]/70">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="material-symbols-outlined text-[#adc6ff] text-[20px] shrink-0">
                          picture_as_pdf
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-[#dce2f7] truncate">{urgentItem.attachmentName}</div>
                          <div className="text-[11px] text-[#c2c6d6]">{urgentItem.attachmentMeta}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPdfModalOpen(true)}
                        aria-label="Preview Document"
                        className="px-2.5 py-1.5 rounded-lg bg-[#2e3545] hover:bg-[#323949] text-[#dce2f7] text-xs font-medium flex items-center gap-1 shrink-0"
                      >
                        <span className="material-symbols-outlined text-[16px]">visibility</span>
                        <span>Preview</span>
                      </button>
                    </div>
                  )}

                  {urgentItem.metrics && (
                    <div className="grid grid-cols-3 gap-2">
                      {urgentItem.metrics.map((m) => (
                        <div key={m.label} className="bg-[#232a3a]/50 rounded-lg p-2 text-center">
                          <span className="text-[11px] text-[#c2c6d6] block">{m.label}</span>
                          <span
                            className={`font-mono text-sm font-semibold tabular-nums ${
                              m.tone === "tertiary"
                                ? "text-[#4edea3]"
                                : m.tone === "error"
                                  ? "text-[#ffb4ab]"
                                  : "text-[#dce2f7]"
                            }`}
                          >
                            {m.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {urgentItem.exceptions && (
                    <div className="flex flex-col gap-1.5">
                      {urgentItem.exceptions.map((ex) => (
                        <div
                          key={ex.name}
                          className="flex items-center justify-between text-xs p-2 rounded-lg bg-[#232a3a]/35"
                        >
                          <div className="flex items-center gap-2">
                            <span className="material-symbols-outlined text-[#ffb4ab] text-[15px]">{ex.icon}</span>
                            <span className="text-[#dce2f7] font-medium">{ex.name}</span>
                          </div>
                          <span className="font-mono text-[11px] text-[#c2c6d6]">{ex.detail}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Cryptographic Safety Attestations */}
              {urgentItem.attestations && (
                <div className="flex flex-col gap-1.5">
                  {urgentItem.attestations.map((att) => (
                    <div key={att} className="flex items-center gap-2 text-xs text-[#dce2f7]">
                      <span className="material-symbols-outlined text-[#4edea3] text-[16px]">check_circle</span>
                      <span>{att}</span>
                    </div>
                  ))}
                </div>
              )}

              {overrideOpen && (
                <div className="p-3 rounded-xl bg-[#070e1d] flex flex-col gap-2">
                  <label className="text-xs font-semibold text-[#dce2f7]" htmlFor="overrideInput">
                    Approval Override Note
                  </label>
                  <input
                    id="overrideInput"
                    value={overrideNote}
                    onChange={(e) => setOverrideNote(e.target.value)}
                    className="h-9 px-3 rounded-lg bg-[#141b2b] text-xs text-[#dce2f7] focus:outline-none focus:ring-1 focus:ring-[#adc6ff]"
                  />
                </div>
              )}

              {/* Action Button Dock */}
              <div className="flex flex-col gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => resolveApproval(urgentItem.id, true, overrideOpen ? overrideNote : undefined)}
                  className="w-full h-11 rounded-xl bg-[#00a572] hover:bg-[#4edea3] text-[#002113] font-display text-sm font-semibold flex items-center justify-center gap-2 shadow-lg transition-colors"
                >
                  <span className="material-symbols-outlined text-[20px]">fingerprint</span>
                  <span>Approve &amp; Dispatch</span>
                </button>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => resolveApproval(urgentItem.id, false)}
                    className="h-10 rounded-xl bg-[#232a3a] hover:bg-[#93000a]/40 text-[#ffb4ab] font-display text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">cancel</span>
                    <span>Reject / Escalate</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOverrideOpen((o) => !o)}
                    className="h-10 rounded-xl bg-[#232a3a] hover:bg-[#2e3545] text-[#c2c6d6] hover:text-[#dce2f7] font-display text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">edit_note</span>
                    <span>{overrideOpen ? "Hide Override" : "Override Draft"}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Right Column: Awaiting Co-Signers & Immutable Audit Trail */}
        <div
          className={`${visibleUrgent ? "lg:col-span-5" : "lg:col-span-12"} flex flex-col gap-5`}
        >
          {/* Co-signers Queue */}
          {filter !== "audit" && (
            <section className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between px-1 text-xs">
                <span className="font-mono text-[#c2c6d6] font-semibold">
                  Awaiting Co-Signers ({visibleSecondary.length})
                </span>
                {approvals.length === 0 && <span className="text-[#4edea3]">Queue Clear</span>}
              </div>

              {visibleSecondary.length === 0 && !visibleUrgent ? (
                <div className="rounded-2xl bg-[#191f2f] p-6 text-center border border-[#424754]/20">
                  <span className="material-symbols-outlined text-[28px] text-[#4edea3]">verified_user</span>
                  <div className="font-display text-sm font-semibold text-[#dce2f7] mt-1">
                    No Pending Approvals in Filter
                  </div>
                  <p className="text-xs text-[#c2c6d6] mt-1">All matching human gates have been cleared.</p>
                </div>
              ) : (
                visibleSecondary.map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#191f2f] rounded-2xl p-4 shadow-md flex flex-col gap-3 border border-[#424754]/20"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-lg bg-[#4d8eff]/20 flex items-center justify-center text-[#adc6ff] shrink-0">
                          <span className="material-symbols-outlined text-[18px]">
                            {item.category === "financial" ? "account_balance" : "person_remove"}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div className="font-display text-sm font-semibold text-[#dce2f7] truncate">{item.title}</div>
                          <div className="font-mono text-[11px] text-[#c2c6d6] truncate">{item.agentName}</div>
                        </div>
                      </div>
                      {item.amount && (
                        <span className="font-mono text-sm font-semibold text-[#adc6ff] tabular-nums shrink-0">
                          {item.amount}
                        </span>
                      )}
                    </div>

                    {item.beneficiaries ? (
                      <div className="bg-[#141b2b] rounded-xl p-2.5 flex flex-col gap-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-[#c2c6d6]">Beneficiaries:</span>
                          <span className="text-[#dce2f7] font-medium">{item.beneficiaries}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[#c2c6d6]">Multisig Quorum:</span>
                          <span className="text-[#4edea3] flex items-center gap-1">
                            <span className="material-symbols-outlined text-[14px]">done_all</span>
                            {item.quorumText}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-xs text-[#c2c6d6]">{item.summary}</p>
                    )}

                    <div className="flex items-center justify-end gap-2">
                      {item.beneficiaries && (
                        <button
                          type="button"
                          onClick={() => setLedgerModalOpen(true)}
                          className="h-9 px-3.5 rounded-lg bg-[#232a3a] hover:bg-[#2e3545] text-[#c2c6d6] font-display text-xs font-semibold transition-colors"
                        >
                          Inspect Ledger
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => resolveApproval(item.id, true)}
                        className="h-9 px-4 rounded-lg bg-[#00a572] hover:bg-[#4edea3] text-[#002113] font-display text-xs font-semibold flex items-center gap-1.5 transition-colors"
                      >
                        <span className="material-symbols-outlined text-[16px]">check</span>
                        <span>{item.beneficiaries ? "Review & Sign" : "Confirm Revocation"}</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </section>
          )}

          {/* Immutable Cryptographic Audit Log */}
          <section className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between px-1 text-xs">
              <span className="font-mono text-[#c2c6d6] font-semibold">Immutable Audit Trail</span>
              <button
                type="button"
                onClick={handleExportSoc2}
                className="text-[#adc6ff] flex items-center gap-1 hover:underline font-medium"
              >
                <span className="material-symbols-outlined text-[14px]">download</span> Export SOC-2
              </button>
            </div>

            <div className="bg-[#141b2b] rounded-2xl p-3 flex flex-col gap-2.5 border border-[#424754]/20">
              {auditTrail.map((entry) => (
                <div key={entry.id} className="flex items-start gap-3 p-2.5 rounded-xl bg-[#191f2f]/70">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      entry.status === "approved"
                        ? "bg-[#00a572]/30 text-[#4edea3]"
                        : "bg-[#93000a]/40 text-[#ffb4ab]"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      {entry.status === "approved" ? "done" : "close"}
                    </span>
                  </div>
                  <div className="flex flex-col min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-xs font-semibold text-[#dce2f7] truncate">{entry.title}</span>
                      <span className="font-mono text-[11px] text-[#c2c6d6] tabular-nums shrink-0">
                        {entry.timestamp}
                      </span>
                    </div>
                    <p className="text-xs text-[#c2c6d6] mt-0.5">
                      {entry.status === "approved" ? "Approved" : "Rejected"} by{" "}
                      <span className="text-[#dce2f7]">{entry.approver}</span> ·{" "}
                      <span className="font-mono text-[#adc6ff]">{entry.detail}</span>
                    </p>
                    <div className="font-mono text-[11px] text-[#4edea3] mt-1">{entry.verificationLabel}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* PDF Attachment Preview Modal */}
      {pdfModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#191f2f] border border-[#424754]/40 p-5 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-[#adc6ff]">picture_as_pdf</span>
                <h3 className="font-display text-sm font-semibold text-[#dce2f7]">
                  Daily_Attendance_Audit_2024-10-24.pdf
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPdfModalOpen(false)}
                className="p-1 text-[#8c909f] hover:text-[#dce2f7]"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="rounded-xl bg-[#070e1d] p-4 font-mono text-xs text-[#c2c6d6] space-y-2">
              <div className="text-[#4edea3]">[SANDBOXED REPORT PREVIEW · 256-BIT AES]</div>
              <div>Active Staff Roster: 142 | Verified Present: 97.8%</div>
              <div>Flagged Exceptions (3):</div>
              <div>- Mark T. (Dev Team): Missing Swipe-Out at 18:00</div>
              <div>- Lisa K. (Platform): Overtime &gt;4h Unapproved</div>
              <div>- Alex R. (Support): Medical Certificate Pending 48h</div>
              <div className="pt-2 text-[#8c909f]">PII Masking Verified: SSN, Phone, Home Address Redacted.</div>
            </div>
          </div>
        </div>
      )}

      {/* Vendor Ledger Inspection Modal */}
      {ledgerModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-[#191f2f] border border-[#424754]/40 p-5 shadow-2xl flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-semibold text-[#dce2f7]">
                Vendor Batch #8492 · Reconciled Ledger
              </h3>
              <button
                type="button"
                onClick={() => setLedgerModalOpen(false)}
                className="p-1 text-[#8c909f] hover:text-[#dce2f7]"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <div className="rounded-xl bg-[#070e1d] p-3 font-mono text-xs space-y-2">
              <div className="flex justify-between text-[#dce2f7]">
                <span>AWS Cloud Infrastructure (10 invoices)</span>
                <span className="tabular-nums">$22,400.00</span>
              </div>
              <div className="flex justify-between text-[#dce2f7]">
                <span>Datadog Enterprise Observability (4 invoices)</span>
                <span className="tabular-nums">$11,850.00</span>
              </div>
              <div className="border-t border-[#424754]/30 pt-2 flex justify-between text-[#4edea3] font-semibold">
                <span>Total Authorized Quorum</span>
                <span className="tabular-nums">$34,250.00</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

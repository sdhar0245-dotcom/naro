import React, { useEffect, useState } from "react";
import { ResilientImage } from "../components/ResilientImage";
import { useNexaFlow } from "../context/NexaFlowContext";
import { ASSETS, WORKSPACES } from "../data/mockData";
import { BLUEPRINT_LIMITS, type UserAccountUpdateInput } from "../types/nexaflow";

export function UserProfileScreen() {
  const {
    authUser,
    authReady,
    authLoading,
    userProfile,
    userPrivateInfo,
    profileLoading,
    profileSaving,
    signOutUser,
    updateUserAccount,
    setActiveScreen,
  } = useNexaFlow();

  const [form, setForm] = useState<UserAccountUpdateInput>({
    displayName: "",
    jobTitle: "",
    department: "",
    workspaceName: WORKSPACES[0].name,
    phone: "",
    hardwareKeyId: "",
    approvalAlerts: true,
    slaViolationAlerts: true,
    dailyDigestEmail: true,
  });

  useEffect(() => {
    if (!authUser) return;
    setForm({
      displayName: userProfile?.displayName || authUser.displayName || "NexaFlow Operator",
      jobTitle: userProfile?.jobTitle ?? "Operations Lead",
      department: userProfile?.department ?? "Autonomous Ops",
      workspaceName: userProfile?.workspaceName || WORKSPACES[0].name,
      phone: userPrivateInfo?.phone ?? "",
      hardwareKeyId: userPrivateInfo?.hardwareKeyId ?? "HW-FIDO2-884A",
      approvalAlerts: userPrivateInfo?.approvalAlerts ?? true,
      slaViolationAlerts: userPrivateInfo?.slaViolationAlerts ?? true,
      dailyDigestEmail: userPrivateInfo?.dailyDigestEmail ?? true,
    });
  }, [authUser, userProfile, userPrivateInfo]);

  const handleReset = () => {
    if (!authUser) return;
    setForm({
      displayName: userProfile?.displayName || authUser.displayName || "NexaFlow Operator",
      jobTitle: userProfile?.jobTitle ?? "Operations Lead",
      department: userProfile?.department ?? "Autonomous Ops",
      workspaceName: userProfile?.workspaceName || WORKSPACES[0].name,
      phone: userPrivateInfo?.phone ?? "",
      hardwareKeyId: userPrivateInfo?.hardwareKeyId ?? "HW-FIDO2-884A",
      approvalAlerts: userPrivateInfo?.approvalAlerts ?? true,
      slaViolationAlerts: userPrivateInfo?.slaViolationAlerts ?? true,
      dailyDigestEmail: userPrivateInfo?.dailyDigestEmail ?? true,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUserAccount(form);
  };

  if (!authReady) {
    return (
      <div className="rounded-2xl bg-[#141b2b] border border-[#424754]/25 p-8 flex items-center justify-center gap-3">
        <span className="material-symbols-outlined text-[#adc6ff] animate-spin">progress_activity</span>
        <span className="text-sm text-[#c2c6d6]">Loading operator identity...</span>
      </div>
    );
  }

  if (!authUser) {
    return (
      <div className="rounded-2xl bg-[#141b2b] border border-[#424754]/30 p-8 sm:p-10 text-center max-w-2xl mx-auto flex flex-col items-center gap-4 shadow-xl">
        <div className="w-14 h-14 rounded-2xl bg-[#4d8eff]/15 text-[#adc6ff] flex items-center justify-center">
          <span className="material-symbols-outlined text-[30px]">person_off</span>
        </div>
        <div className="space-y-1.5">
          <h1 className="font-display text-2xl font-bold text-[#dce2f7]">Operator Sign-In Required</h1>
          <p className="text-sm text-[#c2c6d6] max-w-md mx-auto leading-relaxed">
            Sign in with your verified Google Workspace account to view and manage your persisted operator profile,
            hardware signing key, and SLA alert settings.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => setActiveScreen("login")}
            className="min-h-[44px] px-5 rounded-xl bg-[#4d8eff] hover:bg-[#adc6ff] text-[#001a42] font-display text-sm font-semibold transition-colors flex items-center gap-2 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">login</span>
            <span>Go to Login Page</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveScreen("overview")}
            className="min-h-[44px] px-5 rounded-xl bg-[#232a3a] hover:bg-[#2e3545] text-[#dce2f7] font-display text-sm font-semibold transition-colors whitespace-nowrap"
          >
            Back to Overview
          </button>
        </div>
      </div>
    );
  }

  const verifiedEmail = userPrivateInfo?.email || authUser.email || "";
  const avatarSrc = userProfile?.photoURL || authUser.photoURL || ASSETS.profileAvatar;
  const initials = (form.displayName || "OP")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex flex-col gap-6">
      {/* Top Identity Banner */}
      <section className="rounded-2xl bg-[#141b2b] border border-[#424754]/30 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-lg">
        <div className="flex items-center gap-4 min-w-0">
          <ResilientImage
            src={avatarSrc}
            alt={form.displayName}
            className="w-16 h-16 rounded-2xl object-cover ring-2 ring-[#4d8eff]/40 shrink-0"
            fallbackText={initials}
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-xl sm:text-2xl font-bold text-[#dce2f7] truncate">
                {userProfile?.displayName || form.displayName}
              </h1>
              <span className="font-mono text-xs font-semibold text-[#4edea3] uppercase">
                · {userProfile?.role || "member"}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-xs text-[#c2c6d6]">
              <span className="flex items-center gap-1 truncate">
                <span className="material-symbols-outlined text-[15px] text-[#4edea3]">verified</span>
                <span className="truncate">{verifiedEmail}</span>
              </span>
              <span className="font-mono text-[#8c909f] truncate">
                UID: {authUser.uid.slice(0, 12)}...
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setActiveScreen("dashboard")}
            className="min-h-[40px] px-3.5 rounded-xl bg-[#191f2f] hover:bg-[#232a3a] border border-[#424754]/30 text-xs font-semibold text-[#dce2f7] transition-colors whitespace-nowrap flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[16px] text-[#adc6ff]">dashboard</span>
            <span>Command Center</span>
          </button>
          <button
            type="button"
            onClick={() => void signOutUser()}
            disabled={authLoading}
            className="min-h-[40px] px-3.5 rounded-xl bg-[#93000a]/30 hover:bg-[#93000a]/50 border border-[#ffb4ab]/25 text-xs font-semibold text-[#ffb4ab] transition-colors whitespace-nowrap flex items-center gap-1.5 disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[16px]">logout</span>
            <span>Sign Out</span>
          </button>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Editable Profile & Preferences Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-7 rounded-2xl bg-[#141b2b] border border-[#424754]/30 p-5 sm:p-6 flex flex-col gap-5"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#424754]/20 pb-3.5">
            <div>
              <h2 className="font-display text-base font-semibold text-[#dce2f7]">
                Operator Profile &amp; Security Credentials
              </h2>
              <p className="text-xs text-[#8c909f] mt-0.5">
                Changes are validated and persisted directly to Cloud Firestore.
              </p>
            </div>
            {profileLoading && (
              <span className="font-mono text-xs text-[#adc6ff] flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px] animate-spin">sync</span>
                <span>Syncing</span>
              </span>
            )}
          </div>

          {/* Public-to-owner Profile Section */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="profile-displayName" className="font-medium text-[#c2c6d6]">
                  Display Name *
                </label>
                <span className="font-mono text-[11px] text-[#8c909f] tabular-nums">
                  {form.displayName.length}/{BLUEPRINT_LIMITS.DISPLAY_NAME_MAX}
                </span>
              </div>
              <input
                id="profile-displayName"
                type="text"
                required
                maxLength={BLUEPRINT_LIMITS.DISPLAY_NAME_MAX}
                value={form.displayName}
                onChange={(e) => setForm((prev) => ({ ...prev, displayName: e.target.value }))}
                className="min-h-[42px] px-3.5 rounded-xl bg-[#070e1d] border border-[#424754]/30 text-sm text-[#dce2f7] focus:outline-none focus:ring-2 focus:ring-[#4d8eff]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="profile-workspace" className="font-medium text-[#c2c6d6]">
                  Default Workspace *
                </label>
                <span className="font-mono text-[11px] text-[#8c909f] tabular-nums">
                  {form.workspaceName.length}/{BLUEPRINT_LIMITS.WORKSPACE_NAME_MAX}
                </span>
              </div>
              <input
                id="profile-workspace"
                type="text"
                required
                maxLength={BLUEPRINT_LIMITS.WORKSPACE_NAME_MAX}
                value={form.workspaceName}
                onChange={(e) => setForm((prev) => ({ ...prev, workspaceName: e.target.value }))}
                list="workspace-presets"
                className="min-h-[42px] px-3.5 rounded-xl bg-[#070e1d] border border-[#424754]/30 text-sm text-[#dce2f7] focus:outline-none focus:ring-2 focus:ring-[#4d8eff]"
              />
              <datalist id="workspace-presets">
                {WORKSPACES.map((ws) => (
                  <option key={ws.id} value={ws.name} />
                ))}
              </datalist>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="profile-jobTitle" className="font-medium text-[#c2c6d6]">
                  Job Title
                </label>
                <span className="font-mono text-[11px] text-[#8c909f] tabular-nums">
                  {form.jobTitle.length}/{BLUEPRINT_LIMITS.JOB_TITLE_MAX}
                </span>
              </div>
              <input
                id="profile-jobTitle"
                type="text"
                maxLength={BLUEPRINT_LIMITS.JOB_TITLE_MAX}
                value={form.jobTitle}
                onChange={(e) => setForm((prev) => ({ ...prev, jobTitle: e.target.value }))}
                placeholder="e.g., VP Operations"
                className="min-h-[42px] px-3.5 rounded-xl bg-[#070e1d] border border-[#424754]/30 text-sm text-[#dce2f7] placeholder:text-[#8c909f]/60 focus:outline-none focus:ring-2 focus:ring-[#4d8eff]"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <label htmlFor="profile-department" className="font-medium text-[#c2c6d6]">
                  Department
                </label>
                <span className="font-mono text-[11px] text-[#8c909f] tabular-nums">
                  {form.department.length}/{BLUEPRINT_LIMITS.DEPARTMENT_MAX}
                </span>
              </div>
              <input
                id="profile-department"
                type="text"
                maxLength={BLUEPRINT_LIMITS.DEPARTMENT_MAX}
                value={form.department}
                onChange={(e) => setForm((prev) => ({ ...prev, department: e.target.value }))}
                placeholder="e.g., Autonomous Ops"
                className="min-h-[42px] px-3.5 rounded-xl bg-[#070e1d] border border-[#424754]/30 text-sm text-[#dce2f7] placeholder:text-[#8c909f]/60 focus:outline-none focus:ring-2 focus:ring-[#4d8eff]"
              />
            </div>
          </div>

          {/* Owner-Isolated Private PII Fields */}
          <div className="pt-2 border-t border-[#424754]/20 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#4edea3] flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px]">lock</span>
                <span>Private Contact &amp; Signing Hardware</span>
              </span>
              <span className="font-mono text-[11px] text-[#8c909f]">/private/info</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <label htmlFor="profile-email" className="text-xs font-medium text-[#c2c6d6]">
                  Verified Work Email (Managed by Google SSO)
                </label>
                <input
                  id="profile-email"
                  type="email"
                  readOnly
                  value={verifiedEmail}
                  className="min-h-[42px] px-3.5 rounded-xl bg-[#070e1d]/60 border border-[#424754]/20 text-sm text-[#8c909f] font-mono cursor-not-allowed"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="profile-phone" className="font-medium text-[#c2c6d6]">
                    Work Phone (Optional)
                  </label>
                  <span className="font-mono text-[11px] text-[#8c909f] tabular-nums">
                    {form.phone.length}/{BLUEPRINT_LIMITS.PHONE_MAX}
                  </span>
                </div>
                <input
                  id="profile-phone"
                  type="tel"
                  maxLength={BLUEPRINT_LIMITS.PHONE_MAX}
                  value={form.phone}
                  onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
                  placeholder="+1 (555) 014-8820"
                  className="min-h-[42px] px-3.5 rounded-xl bg-[#070e1d] border border-[#424754]/30 text-sm text-[#dce2f7] placeholder:text-[#8c909f]/60 focus:outline-none focus:ring-2 focus:ring-[#4d8eff]"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <label htmlFor="profile-hwkey" className="font-medium text-[#c2c6d6]">
                    Hardware Key ID
                  </label>
                  <span className="font-mono text-[11px] text-[#8c909f] tabular-nums">
                    {form.hardwareKeyId.length}/{BLUEPRINT_LIMITS.HARDWARE_KEY_MAX}
                  </span>
                </div>
                <input
                  id="profile-hwkey"
                  type="text"
                  maxLength={BLUEPRINT_LIMITS.HARDWARE_KEY_MAX}
                  value={form.hardwareKeyId}
                  onChange={(e) => setForm((prev) => ({ ...prev, hardwareKeyId: e.target.value }))}
                  placeholder="HW-FIDO2-884A"
                  className="min-h-[42px] px-3.5 rounded-xl bg-[#070e1d] border border-[#424754]/30 text-sm font-mono text-[#adc6ff] placeholder:text-[#8c909f]/60 focus:outline-none focus:ring-2 focus:ring-[#4d8eff]"
                />
              </div>
            </div>
          </div>

          {/* Notification Switches */}
          <div className="pt-2 border-t border-[#424754]/20 space-y-2.5">
            <span className="text-xs font-semibold text-[#c2c6d6] block">Governance Alert Subscriptions</span>

            {[
              {
                key: "approvalAlerts" as const,
                title: "Human Approval Gate Alerts",
                desc: "Notify immediately when an agent pauses at a high-risk disbursement or HR gate.",
              },
              {
                key: "slaViolationAlerts" as const,
                title: "SLA Timeout & Error Spike Alerts",
                desc: "Trigger real-time escalation when node latency exceeds threshold or connector retries fail.",
              },
              {
                key: "dailyDigestEmail" as const,
                title: "Daily Executive Summary Digest",
                desc: "Deliver automated 24h savings, throughput, and audit hash summary at 08:00 UTC.",
              },
            ].map((toggle) => {
              const checked = form[toggle.key];
              return (
                <label
                  key={toggle.key}
                  className="flex items-center justify-between gap-4 p-3 rounded-xl bg-[#191f2f] border border-[#424754]/20 cursor-pointer hover:bg-[#232a3a] transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#dce2f7]">{toggle.title}</div>
                    <div className="text-xs text-[#8c909f] mt-0.5">{toggle.desc}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => setForm((prev) => ({ ...prev, [toggle.key]: e.target.checked }))}
                    className="w-4 h-4 accent-[#4edea3] shrink-0 cursor-pointer"
                  />
                </label>
              );
            })}
          </div>

          {/* Submit Row */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleReset}
              disabled={profileSaving}
              className="min-h-[42px] px-4 rounded-xl bg-[#191f2f] hover:bg-[#232a3a] text-xs font-semibold text-[#c2c6d6] transition-colors whitespace-nowrap disabled:opacity-50"
            >
              Reset Changes
            </button>
            <button
              type="submit"
              disabled={profileSaving || profileLoading}
              className="min-h-[42px] px-5 rounded-xl bg-[#4d8eff] hover:bg-[#adc6ff] text-[#001a42] font-display text-sm font-semibold transition-colors whitespace-nowrap flex items-center gap-2 disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[18px]">
                {profileSaving ? "progress_activity" : "save"}
              </span>
              <span>{profileSaving ? "Saving..." : "Save Account Profile"}</span>
            </button>
          </div>
        </form>

        {/* Right: Security Posture & Quick Navigation */}
        <aside className="lg:col-span-5 flex flex-col gap-4">
          <div className="rounded-2xl bg-[#191f2f] border border-[#424754]/25 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-semibold text-[#dce2f7]">Session Security Posture</span>
              <span className="font-mono text-xs text-[#4edea3]">Verified</span>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#070e1d]">
                <span className="text-[#8c909f]">Auth Provider</span>
                <span className="font-mono text-[#dce2f7]">Google SSO (Verified)</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#070e1d]">
                <span className="text-[#8c909f]">Workspace Role</span>
                <span className="font-mono text-[#adc6ff] uppercase">{userProfile?.role || "member"}</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#070e1d]">
                <span className="text-[#8c909f]">Profile Schema</span>
                <span className="font-mono text-[#4edea3]">/users/{authUser.uid.slice(0, 8)}...</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#070e1d]">
                <span className="text-[#8c909f]">Private Vault</span>
                <span className="font-mono text-[#4edea3]">Owner-Only Isolated</span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-[#141b2b] border border-[#424754]/25 p-5 space-y-3">
            <span className="font-display text-sm font-semibold text-[#dce2f7] block">Quick Workspace Actions</span>
            <div className="flex flex-col gap-2">
              {[
                {
                  screen: "approvals" as const,
                  icon: "verified_user",
                  label: "Review Human Approval Queue",
                  meta: "Sign or reject pending gates",
                },
                {
                  screen: "workflows" as const,
                  icon: "account_tree",
                  label: "Inspect Visual Workflow Graph",
                  meta: "Configure SLA thresholds",
                },
                {
                  screen: "telemetry" as const,
                  icon: "monitor_heart",
                  label: "View Execution Telemetry",
                  meta: "Live runtime logs & traces",
                },
              ].map((link) => (
                <button
                  key={link.screen}
                  type="button"
                  onClick={() => setActiveScreen(link.screen)}
                  className="text-left p-3 rounded-xl bg-[#191f2f] hover:bg-[#232a3a] transition-colors flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="material-symbols-outlined text-[20px] text-[#adc6ff] shrink-0">
                      {link.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#dce2f7] truncate">{link.label}</div>
                      <div className="text-[11px] text-[#8c909f] truncate">{link.meta}</div>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-[16px] text-[#8c909f]">chevron_right</span>
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

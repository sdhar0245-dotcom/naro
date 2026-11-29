import React from "react";
import { useNexaFlow } from "../context/NexaFlowContext";
import { ASSETS } from "../data/mockData";
import type { ScreenId } from "../types/nexaflow";
import { ResilientImage } from "./ResilientImage";

interface NavItem {
  id: ScreenId;
  label: string;
  shortLabel: string;
  icon: string;
  group: "Platform" | "Build" | "Operations" | "Account";
}

const NAV_ITEMS: NavItem[] = [
  { id: "overview", label: "Platform Overview", shortLabel: "Overview", icon: "auto_awesome", group: "Platform" },
  { id: "dashboard", label: "Command Dashboard", shortLabel: "Dashboard", icon: "dashboard", group: "Platform" },
  { id: "workflows", label: "Visual Workflows", shortLabel: "Workflows", icon: "account_tree", group: "Build" },
  { id: "agent-builder", label: "AI Agent Builder", shortLabel: "Agents", icon: "smart_toy", group: "Build" },
  { id: "excel-agent", label: "Excel & Reporting", shortLabel: "Excel AI", icon: "table_view", group: "Build" },
  { id: "approvals", label: "Approvals & Audit", shortLabel: "Approvals", icon: "verified_user", group: "Operations" },
  { id: "telemetry", label: "Execution Telemetry", shortLabel: "Telemetry", icon: "monitor_heart", group: "Operations" },
  { id: "user", label: "User Profile", shortLabel: "Profile", icon: "manage_accounts", group: "Account" },
  { id: "login", label: "Sign In / SSO", shortLabel: "Sign In", icon: "login", group: "Account" },
];

const MOBILE_TABS: ScreenId[] = ["overview", "dashboard", "workflows", "approvals", "user"];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    activeScreen,
    setActiveScreen,
    approvals,
    currentWorkspace,
    cycleWorkspace,
    toasts,
    dismissToast,
    authUser,
    userProfile,
  } = useNexaFlow();

  const currentNav = NAV_ITEMS.find((n) => n.id === activeScreen) || NAV_ITEMS[0];
  const activeDisplayName = userProfile?.displayName || authUser?.displayName || "Guest Operator";
  const activeSubtitle = authUser
    ? `${userProfile?.jobTitle || "Operator"} · ${userProfile?.role === "admin" ? "Admin" : "Member"}`
    : "Sign in to sync profile";
  const activeAvatar = userProfile?.photoURL || authUser?.photoURL || ASSETS.profileAvatar;
  const activeInitials = activeDisplayName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#0c1322] text-[#dce2f7] flex flex-col lg:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-[#070e1d] border-r border-[#424754]/25 z-40">
        {/* Brand Lockup */}
        <div className="h-16 px-5 flex items-center gap-3 border-b border-[#424754]/20">
          <ResilientImage
            src={ASSETS.logo}
            alt="NexaFlow AI Logo"
            className="h-8 w-8 rounded-lg object-contain shrink-0"
            fallbackIcon="hub"
          />
          <div className="flex flex-col min-w-0">
            <span className="font-display text-sm font-bold tracking-tight text-[#dce2f7] truncate">
              NexaFlow AI
            </span>
            <span className="font-mono text-[11px] text-[#4edea3] truncate">Autonomous Platform</span>
          </div>
        </div>

        {/* Workspace Switcher */}
        <div className="px-4 pt-4 pb-2">
          <button
            type="button"
            onClick={cycleWorkspace}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-[#141b2b] hover:bg-[#191f2f] border border-[#424754]/30 transition-colors text-left"
          >
            <div className="min-w-0">
              <div className="text-[11px] text-[#8c909f] font-medium">Workspace</div>
              <div className="font-mono text-xs text-[#dce2f7] font-semibold truncate">{currentWorkspace.name}</div>
            </div>
            <span className="material-symbols-outlined text-[18px] text-[#8c909f] shrink-0">unfold_more</span>
          </button>
        </div>

        {/* Grouped Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-5" aria-label="Primary Navigation">
          {(["Platform", "Build", "Operations", "Account"] as const).map((group) => (
            <div key={group}>
              <div className="px-3 mb-1.5 text-[11px] font-medium text-[#8c909f] tracking-wide">{group}</div>
              <div className="space-y-1">
                {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
                  const isActive = activeScreen === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveScreen(item.id)}
                      className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                        isActive
                          ? "bg-[#191f2f] text-[#adc6ff] shadow-sm border border-[#4d8eff]/25"
                          : "text-[#c2c6d6] hover:bg-[#141b2b] hover:text-[#dce2f7]"
                      }`}
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <span
                          className={`material-symbols-outlined text-[20px] shrink-0 ${
                            isActive ? "text-[#4d8eff]" : "text-[#8c909f]"
                          }`}
                        >
                          {item.icon}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </span>
                      {item.id === "approvals" && approvals.length > 0 && (
                        <span className="px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-300 font-mono text-[11px] tabular-nums shrink-0">
                          {approvals.length}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* User Footer */}
        <div className="p-4 border-t border-[#424754]/20 flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setActiveScreen(authUser ? "user" : "login")}
            className="flex items-center gap-3 min-w-0 flex-1 text-left rounded-xl p-1 -m-1 hover:bg-[#141b2b] transition-colors"
          >
            <ResilientImage
              src={activeAvatar}
              alt={activeDisplayName}
              className="w-9 h-9 rounded-full object-cover ring-2 ring-[#424754]/40 shrink-0"
              fallbackText={activeInitials}
            />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-[#dce2f7] truncate">{activeDisplayName}</div>
              <div className="text-xs text-[#8c909f] truncate">{activeSubtitle}</div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setActiveScreen(authUser ? "user" : "login")}
            title={authUser ? "Account Settings" : "Sign In"}
            className="p-1.5 rounded-lg text-[#8c909f] hover:text-[#dce2f7] hover:bg-[#141b2b] transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">
              {authUser ? "manage_accounts" : "login"}
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Header (Stitch Design Header) */}
      <header className="lg:hidden fixed top-0 inset-x-0 z-50 bg-[#0c1322]/90 backdrop-blur-xl shadow-[0_1px_16px_rgba(0,0,0,0.4)] border-b border-[#424754]/20">
        <div className="h-16 px-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setActiveScreen("overview")}
            className="flex items-center gap-2.5 min-w-0 text-left"
          >
            <ResilientImage
              src={ASSETS.logo}
              alt="NexaFlow AI Logo"
              className="h-8 w-8 rounded-lg object-contain shrink-0"
              fallbackIcon="hub"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-display text-sm font-semibold text-[#dce2f7] tracking-tight truncate">
                NexaFlow AI
              </span>
              <span className="font-mono text-[11px] text-[#4edea3] truncate">{currentNav.shortLabel}</span>
            </div>
          </button>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveScreen("agent-builder")}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                activeScreen === "agent-builder"
                  ? "bg-[#4d8eff]/20 text-[#adc6ff]"
                  : "bg-[#191f2f] text-[#c2c6d6]"
              }`}
            >
              Agent Studio
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen("excel-agent")}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                activeScreen === "excel-agent"
                  ? "bg-[#4edea3]/20 text-[#4edea3]"
                  : "bg-[#191f2f] text-[#c2c6d6]"
              }`}
            >
              Excel AI
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen(authUser ? "user" : "login")}
              className="relative shrink-0"
              aria-label={authUser ? "Open User Profile" : "Sign In"}
            >
              <ResilientImage
                src={activeAvatar}
                alt={activeDisplayName}
                className="w-8 h-8 rounded-full object-cover ring-2 ring-[#424754]/40"
                fallbackText={activeInitials}
              />
              {authUser && (
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#4edea3] ring-2 ring-[#0c1322]" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Region */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen">
        {/* Desktop Contextual Top Bar */}
        <header className="hidden lg:flex items-center justify-between gap-8 h-16 px-8 bg-[#0c1322]/90 backdrop-blur-xl border-b border-[#424754]/20 sticky top-0 z-30">
          <div className="flex items-center gap-3 min-w-0">
            <span className="text-xs font-medium text-[#8c909f] whitespace-nowrap">{currentNav.group}</span>
            <span className="text-[#424754]">/</span>
            <h2 className="font-display text-sm font-semibold text-[#dce2f7] whitespace-nowrap truncate">
              {currentNav.label}
            </h2>
          </div>

          <div className="flex items-center gap-6 text-xs font-medium text-[#c2c6d6]">
            <button
              type="button"
              onClick={() => setActiveScreen("agent-builder")}
              className="hover:text-[#dce2f7] transition-colors whitespace-nowrap shrink-0"
            >
              Agent Studio
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen("excel-agent")}
              className="hover:text-[#dce2f7] transition-colors whitespace-nowrap shrink-0"
            >
              Excel Intelligence
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen("telemetry")}
              className="hover:text-[#dce2f7] transition-colors whitespace-nowrap shrink-0"
            >
              Runtime Logs
            </button>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveScreen(authUser ? "user" : "login")}
              className="px-3.5 py-2 rounded-lg bg-[#191f2f] hover:bg-[#232a3a] border border-[#424754]/30 text-[#dce2f7] font-display text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[16px] text-[#4edea3]">
                {authUser ? "account_circle" : "login"}
              </span>
              <span>{authUser ? activeDisplayName.split(" ")[0] : "Sign In"}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveScreen("agent-builder")}
              className="px-4 py-2 rounded-lg bg-[#4d8eff] hover:bg-[#adc6ff] text-[#001a42] font-display text-xs font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[16px]">add_circle</span>
              <span>New Agent</span>
            </button>
          </div>
        </header>

        {/* Scrollable Screen Viewport */}
        <main className="flex-1 pt-16 lg:pt-0 pb-24 lg:pb-10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 lg:py-7">{children}</div>
        </main>
      </div>

      {/* Mobile Bottom Tab Bar (Stitch Design 5-Tab Shell) */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-50 pb-safe bg-[#141b2b]/95 backdrop-blur-xl shadow-[0_-4px_24px_rgba(0,0,0,0.5)] border-t border-[#424754]/20"
        aria-label="Mobile Tab Navigation"
      >
        <div className="flex justify-around items-center h-16 px-1">
          {MOBILE_TABS.map((tabId) => {
            const item = NAV_ITEMS.find((n) => n.id === tabId)!;
            const isActive = activeScreen === tabId;
            return (
              <button
                key={tabId}
                type="button"
                onClick={() => setActiveScreen(tabId)}
                className={`flex flex-col items-center justify-center min-w-[56px] min-h-[44px] transition-colors relative ${
                  isActive ? "text-[#adc6ff]" : "text-[#c2c6d6] hover:text-[#dce2f7]"
                }`}
              >
                <span className="material-symbols-outlined text-[22px]">{item.icon}</span>
                <span className="text-[11px] font-semibold mt-0.5 whitespace-nowrap">{item.shortLabel}</span>
                {tabId === "approvals" && approvals.length > 0 && (
                  <span className="absolute top-1.5 right-2.5 w-2 h-2 rounded-full bg-[#4edea3]" />
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Global Toast Notification Stack */}
      <div className="fixed top-20 right-4 left-4 sm:left-auto sm:w-96 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => {
          const toneStyle =
            toast.tone === "success"
              ? "bg-[#4edea3]/15 text-[#4edea3]"
              : toast.tone === "warning"
                ? "bg-amber-500/15 text-amber-300"
                : toast.tone === "error"
                  ? "bg-[#93000a]/40 text-[#ffb4ab]"
                  : "bg-[#4d8eff]/15 text-[#adc6ff]";
          const icon =
            toast.tone === "success"
              ? "verified_user"
              : toast.tone === "warning"
                ? "warning"
                : toast.tone === "error"
                  ? "error"
                  : "info";

          return (
            <div
              key={toast.id}
              className="pointer-events-auto rounded-xl bg-[#232a3a]/95 backdrop-blur-md border border-[#424754]/40 p-3.5 shadow-2xl flex items-start gap-3 transition-all"
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${toneStyle}`}>
                <span className="material-symbols-outlined text-[18px]">{icon}</span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-display text-sm font-semibold text-[#dce2f7]">{toast.title}</div>
                <p className="text-xs text-[#c2c6d6] mt-0.5 leading-snug">{toast.message}</p>
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="text-[#8c909f] hover:text-[#dce2f7] p-0.5"
                aria-label="Dismiss notification"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

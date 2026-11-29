import React from "react";
import { ResilientImage } from "../components/ResilientImage";
import { useNexaFlow } from "../context/NexaFlowContext";
import { ASSETS } from "../data/mockData";

export function LoginScreen() {
  const {
    authUser,
    authReady,
    authLoading,
    authError,
    clearAuthError,
    userProfile,
    userPrivateInfo,
    signInWithGoogle,
    signOutUser,
    setActiveScreen,
  } = useNexaFlow();

  const displayName = userProfile?.displayName || authUser?.displayName || "Operator";
  const email = userPrivateInfo?.email || authUser?.email || "";
  const initials = displayName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex flex-col gap-6 lg:gap-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <span className="text-xs font-semibold text-[#4edea3]">Enterprise Identity &amp; Access</span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#dce2f7] tracking-tight mt-0.5">
            Operator Authentication
          </h1>
          <p className="text-xs sm:text-sm text-[#c2c6d6] mt-1">
            Sign in with your verified Google Workspace account to sync your profile, approvals, and workspace settings.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActiveScreen("overview")}
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-[#191f2f] hover:bg-[#232a3a] border border-[#424754]/30 text-xs font-medium text-[#c2c6d6] hover:text-[#dce2f7] transition-colors whitespace-nowrap flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
          <span>Back to Overview</span>
        </button>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Auth Card */}
        <section className="lg:col-span-6 rounded-2xl bg-[#141b2b] border border-[#424754]/30 p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-xl relative overflow-hidden">
          <div className="absolute -top-16 -right-16 w-52 h-52 bg-[#4d8eff]/10 rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-col gap-5 relative z-10">
            <div className="flex items-center gap-3">
              <ResilientImage
                src={ASSETS.logo}
                alt="NexaFlow AI"
                className="w-10 h-10 rounded-xl object-contain bg-[#070e1d] p-1 border border-[#424754]/30 shrink-0"
                fallbackIcon="hub"
              />
              <div>
                <div className="font-display text-base font-bold text-[#dce2f7]">NexaFlow AI Workspace</div>
                <div className="font-mono text-xs text-[#4edea3]">Zero-Trust Google SSO Gateway</div>
              </div>
            </div>

            {!authReady ? (
              <div className="p-6 rounded-xl bg-[#070e1d] border border-[#424754]/25 flex items-center gap-3">
                <span className="material-symbols-outlined text-[#adc6ff] animate-spin">progress_activity</span>
                <span className="text-sm text-[#c2c6d6]">Verifying existing session credentials...</span>
              </div>
            ) : authUser ? (
              <div className="flex flex-col gap-4 p-5 rounded-xl bg-[#191f2f] border border-[#4edea3]/30">
                <div className="flex items-center gap-3.5">
                  <ResilientImage
                    src={userProfile?.photoURL || authUser.photoURL || ASSETS.profileAvatar}
                    alt={displayName}
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-[#4edea3]/50 shrink-0"
                    fallbackText={initials}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-base font-semibold text-[#dce2f7] truncate">
                        {displayName}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-[#4edea3] uppercase shrink-0">
                        {userProfile?.role || "member"}
                      </span>
                    </div>
                    <div className="text-xs text-[#c2c6d6] truncate">{email}</div>
                    <div className="font-mono text-[11px] text-[#8c909f] mt-0.5 truncate">
                      Workspace: {userProfile?.workspaceName || "Acme Corp"}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => setActiveScreen("user")}
                    className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#4d8eff] hover:bg-[#adc6ff] text-[#001a42] font-display text-sm font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[18px]">manage_accounts</span>
                    <span>Open User Profile</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveScreen("dashboard")}
                    className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#232a3a] hover:bg-[#2e3545] text-[#dce2f7] font-display text-sm font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[18px] text-[#4edea3]">dashboard</span>
                    <span>Command Dashboard</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  disabled={authLoading}
                  className="self-start text-xs font-medium text-[#ffb4ab] hover:underline flex items-center gap-1.5 pt-1 disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[16px]">logout</span>
                  <span>Sign out of this session</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="p-4 rounded-xl bg-[#070e1d] border border-[#424754]/25 space-y-2">
                  <h2 className="font-display text-lg font-semibold text-[#dce2f7]">
                    Sign in to your Command Center
                  </h2>
                  <p className="text-xs sm:text-sm text-[#c2c6d6] leading-relaxed">
                    Authenticate with Google to provision your encrypted operator profile, bind your hardware signing key,
                    and manage workflow approval gates.
                  </p>
                </div>

                {authError && (
                  <div className="p-3.5 rounded-xl bg-[#93000a]/30 border border-[#ffb4ab]/30 flex items-start gap-2.5">
                    <span className="material-symbols-outlined text-[18px] text-[#ffb4ab] shrink-0 mt-0.5">
                      error
                    </span>
                    <div className="flex-1 text-xs text-[#ffb4ab] leading-relaxed">{authError}</div>
                    <button
                      type="button"
                      onClick={clearAuthError}
                      className="text-[#ffb4ab] hover:text-white p-0.5"
                      aria-label="Dismiss error"
                    >
                      <span className="material-symbols-outlined text-[16px]">close</span>
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => void signInWithGoogle("user")}
                  disabled={authLoading}
                  className="w-full min-h-[50px] px-5 rounded-xl bg-gradient-to-r from-[#4d8eff] to-[#3131c0] hover:brightness-110 active:scale-[0.99] text-[#dce2f7] font-display text-sm font-semibold shadow-[0_8px_24px_rgba(77,142,255,0.28)] transition-all flex items-center justify-center gap-3 whitespace-nowrap disabled:opacity-60"
                >
                  <span className="w-6 h-6 rounded-full bg-white text-[#070e1d] font-display font-bold text-xs flex items-center justify-center shrink-0">
                    G
                  </span>
                  <span>{authLoading ? "Connecting to Google..." : "Continue with Google"}</span>
                  <span className="material-symbols-outlined text-[18px]">
                    {authLoading ? "progress_activity" : "arrow_forward"}
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* Security Footer */}
          <div className="pt-4 border-t border-[#424754]/20 flex flex-wrap items-center justify-between gap-2 text-xs text-[#8c909f]">
            <span className="flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px] text-[#4edea3]">verified_user</span>
              <span>Email Verification Enforced</span>
            </span>
            <span className="font-mono text-[11px]">TLS 1.3 · Firebase Auth</span>
          </div>
        </section>

        {/* Right Governance & Features Card */}
        <section className="lg:col-span-6 rounded-2xl bg-[#191f2f] border border-[#424754]/25 p-6 sm:p-8 flex flex-col justify-between gap-5">
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-xs text-[#adc6ff]">Workspace Provisioning</span>
            <h2 className="font-display text-xl font-semibold text-[#dce2f7]">
              What syncs when you sign in
            </h2>
            <p className="text-xs sm:text-sm text-[#c2c6d6]">
              Your operator identity is persisted across sessions in owner-isolated Firestore records.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {[
              {
                icon: "badge",
                tone: "text-[#adc6ff] bg-[#4d8eff]/15",
                title: "Persistent Operator Profile",
                desc: "Saves your display name, department, job title, and active organization workspace.",
              },
              {
                icon: "lock_person",
                tone: "text-[#4edea3] bg-[#00a572]/20",
                title: "Isolated Private PII Vault",
                desc: "Work email, phone, hardware key ID, and alert toggles live in a strictly owner-only subdocument.",
              },
              {
                icon: "fingerprint",
                tone: "text-amber-300 bg-amber-500/15",
                title: "Cryptographic Gate Attribution",
                desc: "Every human-in-the-loop approval or rejection records your verified operator name and key ID.",
              },
              {
                icon: "notifications_active",
                tone: "text-[#c0c1ff] bg-[#3131c0]/25",
                title: "Granular SLA Alert Routing",
                desc: "Customize real-time alerts for human approval queues, SLA violations, and daily executive digests.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-3.5 p-3.5 rounded-xl bg-[#141b2b] border border-[#424754]/20"
              >
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${item.tone}`}>
                  <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                </div>
                <div className="min-w-0">
                  <div className="font-display text-sm font-semibold text-[#dce2f7]">{item.title}</div>
                  <p className="text-xs text-[#c2c6d6] mt-0.5 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

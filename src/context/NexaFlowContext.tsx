import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import { doc, onSnapshot, serverTimestamp, writeBatch } from "firebase/firestore";
import { auth, db, googleProvider, handleFirestoreError, OperationType } from "../firebase";
import {
  EXCEL_WORKBOOKS,
  INITIAL_AGENT_FLEET,
  INITIAL_APPROVALS,
  INITIAL_AUDIT_TRAIL,
  INITIAL_STREAM_EVENTS,
  INITIAL_TELEMETRY_LOGS,
  INITIAL_WORKFLOW,
  WORKSPACES,
} from "../data/mockData";
import {
  BLUEPRINT_LIMITS,
  type AgentFleetItem,
  type ApprovalItem,
  type AuditEntry,
  type ExcelWorkbook,
  type ScreenId,
  type StreamEvent,
  type TelemetryLog,
  type ToastMessage,
  type UserAccountUpdateInput,
  type UserPrivateInfoDoc,
  type UserProfileDoc,
  type WorkflowDefinition,
  type WorkflowNode,
} from "../types/nexaflow";

interface NexaFlowContextValue {
  activeScreen: ScreenId;
  setActiveScreen: (screen: ScreenId) => void;
  workspaceIndex: number;
  cycleWorkspace: () => void;
  currentWorkspace: (typeof WORKSPACES)[number];
  workflow: WorkflowDefinition;
  setWorkflow: React.Dispatch<React.SetStateAction<WorkflowDefinition>>;
  selectedNodeId: string;
  setSelectedNodeId: (id: string) => void;
  updateNodeConfig: (nodeId: string, updater: (node: WorkflowNode) => WorkflowNode) => void;
  addWorkflowNode: (node: Omit<WorkflowNode, "id" | "stepNumber">) => void;
  approvals: ApprovalItem[];
  clearedToday: number;
  resolveApproval: (id: string, approved: boolean, note?: string) => void;
  auditTrail: AuditEntry[];
  fleet: AgentFleetItem[];
  streamEvents: StreamEvent[];
  telemetryLogs: TelemetryLog[];
  addTelemetryLog: (log: Omit<TelemetryLog, "id" | "timestamp">) => void;
  addStreamEvent: (event: Omit<StreamEvent, "id" | "time">) => void;
  activeWorkbook: ExcelWorkbook;
  setActiveWorkbookId: (id: string) => void;
  workbooks: ExcelWorkbook[];
  synthesizeFromPrompt: (prompt: string, targetScreen?: ScreenId) => Promise<void>;
  isSynthesizing: boolean;
  slaRetryState: "active" | "retrying" | "resolved";
  triggerSlaRetry: () => void;
  toasts: ToastMessage[];
  pushToast: (title: string, message: string, tone?: ToastMessage["tone"]) => void;
  dismissToast: (id: string) => void;
  authUser: User | null;
  authReady: boolean;
  authLoading: boolean;
  authError: string | null;
  clearAuthError: () => void;
  userProfile: UserProfileDoc | null;
  userPrivateInfo: UserPrivateInfoDoc | null;
  profileLoading: boolean;
  profileSaving: boolean;
  signInWithGoogle: (redirectTo?: ScreenId) => Promise<void>;
  signOutUser: () => Promise<void>;
  updateUserAccount: (input: UserAccountUpdateInput) => Promise<boolean>;
}

const NexaFlowContext = createContext<NexaFlowContextValue | null>(null);

function formatNowHHMM(): string {
  const d = new Date();
  return d.toTimeString().slice(0, 5);
}

function formatNowHHMMSS(): string {
  const d = new Date();
  return d.toTimeString().slice(0, 8);
}

function buildDeterministicBlueprint(prompt: string): WorkflowDefinition {
  const lower = prompt.toLowerCase();
  const isInvoice = lower.includes("invoice") || lower.includes("sap") || lower.includes("po");
  const isTicket = lower.includes("ticket") || lower.includes("support") || lower.includes("triage");
  const isSales = lower.includes("sales") || lower.includes("revenue") || lower.includes("forecast");

  if (isInvoice) {
    return {
      id: `wf-${Date.now()}`,
      title: "Invoice PDF to SAP ERP Reconciler",
      description: "Automated PO extraction, 3-way ERP variance check, and CFO approval gate.",
      version: "v1.0",
      scheduleTag: "Webhook Trigger",
      status: "Live & Armed",
      nodes: [
        {
          id: "n-1",
          stepNumber: "#01",
          category: "trigger",
          categoryLabel: "TRIGGER",
          engineTag: "S3 / Email",
          title: "Inbound Invoice Listener",
          subtitle: "Watches ap-invoices@acmecorp.com for PDF drops",
          statusLabel: "Ready",
          icon: "mail",
          accentColor: "tertiary",
          payloadLabel: "attachment: invoice.pdf",
          metaLeftLabel: "Polling",
          metaLeftValue: "Real-time Event",
          metaRightLabel: "Queue SLA",
          metaRightValue: "< 200ms",
        },
        {
          id: "n-2",
          stepNumber: "#02",
          category: "ingest",
          categoryLabel: "DATA INGEST",
          engineTag: "OCR Vision",
          title: "PDF Line-Item Extractor",
          subtitle: "Parses vendor tax ID, PO #, and line subtotals",
          statusLabel: "410ms",
          icon: "receipt_long",
          accentColor: "secondary",
          payloadLabel: "records: LineItem[]",
          metaLeftLabel: "Source",
          metaLeftValue: "SAP-4 Ledger",
          metaRightLabel: "Accuracy",
          metaRightValue: "99.4% schema",
        },
        {
          id: "n-3",
          stepNumber: "#03",
          category: "reasoning",
          categoryLabel: "INSPECTING #03",
          engineTag: "LangGraph",
          title: "3-Way Variance Classifier",
          subtitle: "Matches invoice totals against SAP Purchase Orders",
          statusLabel: "Selected",
          icon: "psychology",
          accentColor: "primary",
          payloadLabel: "Variance > 2% → Review",
          metaLeftLabel: "Python Sandbox",
          metaLeftValue: "Gemini 4",
          metaRightLabel: "Exceptions",
          metaRightValue: "2 Flagged",
          config: INITIAL_WORKFLOW.nodes[2].config,
        },
        {
          id: "n-4",
          stepNumber: "#04",
          category: "human-gate",
          categoryLabel: "HUMAN GATE",
          engineTag: "Multisig",
          title: "CFO Threshold Sign-Off",
          subtitle: "Holds batches > $10,000 for 1-tap cryptographic approval",
          statusLabel: "Armed",
          icon: "verified_user",
          accentColor: "error",
          metaLeftLabel: "Threshold",
          metaLeftValue: "$10,000 USD",
          metaRightLabel: "Approver",
          metaRightValue: "@cfo_finance",
        },
        {
          id: "n-5",
          stepNumber: "#05",
          category: "sink",
          categoryLabel: "ACTION SINK",
          engineTag: "SAP API",
          title: "ERP Ledger Posting & Receipt",
          subtitle: "Commits approved voucher and archives SHA-256 audit",
          statusLabel: "Armed",
          icon: "send_and_archive",
          accentColor: "tertiary",
          metaLeftLabel: "Destination",
          metaLeftValue: "SAP General Ledger",
          metaRightLabel: "Audit Hash",
          metaRightValue: "SHA-256",
        },
      ],
    };
  }

  if (isTicket) {
    return {
      id: `wf-${Date.now()}`,
      title: "Customer Ticket Auto-Triage & Route",
      description: "Real-time sentiment scoring, priority routing, and escalation checkpoint.",
      version: "v1.0",
      scheduleTag: "Zendesk Webhook",
      status: "Live & Armed",
      nodes: [
        {
          id: "n-1",
          stepNumber: "#01",
          category: "trigger",
          categoryLabel: "TRIGGER",
          engineTag: "Webhook",
          title: "Inbound Ticket Event",
          subtitle: "Triggers on new support ticket creation",
          statusLabel: "Ready",
          icon: "support_agent",
          accentColor: "tertiary",
          payloadLabel: "payload: TicketJSON",
          metaLeftLabel: "Channel",
          metaLeftValue: "Zendesk / Intercom",
          metaRightLabel: "Throughput",
          metaRightValue: "142/hr",
        },
        {
          id: "n-2",
          stepNumber: "#02",
          category: "ingest",
          categoryLabel: "DATA INGEST",
          engineTag: "CRM Sync",
          title: "Account & SLA Context Fetch",
          subtitle: "Enriches ticket with ARR tier and prior incidents",
          statusLabel: "180ms",
          icon: "cloud_sync",
          accentColor: "secondary",
          payloadLabel: "context: CustomerProfile",
          metaLeftLabel: "Source",
          metaLeftValue: "Salesforce CRM",
          metaRightLabel: "Enriched",
          metaRightValue: "100% match",
        },
        {
          id: "n-3",
          stepNumber: "#03",
          category: "reasoning",
          categoryLabel: "INSPECTING #03",
          engineTag: "LangGraph",
          title: "Sentiment & Severity Classifier",
          subtitle: "Detects churn risk, billing urgency, and SLA tier",
          statusLabel: "Selected",
          icon: "psychology",
          accentColor: "primary",
          payloadLabel: "P0/P1 → Human Gate",
          metaLeftLabel: "Classifier",
          metaLeftValue: "Gemini 4",
          metaRightLabel: "Confidence",
          metaRightValue: "98.9%",
          config: INITIAL_WORKFLOW.nodes[2].config,
        },
        {
          id: "n-4",
          stepNumber: "#04",
          category: "human-gate",
          categoryLabel: "HUMAN GATE",
          engineTag: "Escalation",
          title: "Support Lead Refund Gate",
          subtitle: "Requires human sign-off for credits > $250",
          statusLabel: "Armed",
          icon: "person_alert",
          accentColor: "error",
          metaLeftLabel: "SLA",
          metaLeftValue: "15m Response",
          metaRightLabel: "Owner",
          metaRightValue: "@support_lead",
        },
        {
          id: "n-5",
          stepNumber: "#05",
          category: "sink",
          categoryLabel: "ACTION SINK",
          engineTag: "Slack / API",
          title: "Jira Dispatch & Reply Draft",
          subtitle: "Posts engineering escalation and drafts customer response",
          statusLabel: "Armed",
          icon: "send_and_archive",
          accentColor: "tertiary",
          metaLeftLabel: "Targets",
          metaLeftValue: "Jira, Slack #triage",
          metaRightLabel: "PII Mask",
          metaRightValue: "Enabled",
        },
      ],
    };
  }

  if (isSales) {
    return {
      id: `wf-${Date.now()}`,
      title: "Weekly Revenue & Salesforce Digest",
      description: "Automated pipeline aggregation, variance synthesis, and executive Slack brief.",
      version: "v1.0",
      scheduleTag: "Weekly CRON",
      status: "Live & Armed",
      nodes: [
        {
          id: "n-1",
          stepNumber: "#01",
          category: "trigger",
          categoryLabel: "TRIGGER",
          engineTag: "CRON",
          title: "Weekly Executive Schedule",
          subtitle: "Runs Sundays at 20:00 UTC",
          statusLabel: "Ready",
          icon: "schedule",
          accentColor: "tertiary",
          payloadLabel: "window: 7d_rolling",
          metaLeftLabel: "Recurrence",
          metaLeftValue: "Sun @ 20:00",
          metaRightLabel: "Timezone",
          metaRightValue: "UTC",
        },
        {
          id: "n-2",
          stepNumber: "#02",
          category: "ingest",
          categoryLabel: "DATA INGEST",
          engineTag: "Salesforce",
          title: "Opportunity & Forecast Sync",
          subtitle: "Ingests closed-won and stage-4 pipeline snapshots",
          statusLabel: "420ms",
          icon: "table_chart",
          accentColor: "secondary",
          payloadLabel: "records: OppSnapshot[]",
          metaLeftLabel: "Records",
          metaLeftValue: "486 deals",
          metaRightLabel: "Validation",
          metaRightValue: "Clean schema",
        },
        {
          id: "n-3",
          stepNumber: "#03",
          category: "reasoning",
          categoryLabel: "INSPECTING #03",
          engineTag: "LangGraph",
          title: "Forecast Delta & Risk Engine",
          subtitle: "Computes QoQ attainment and slips > 14 days",
          statusLabel: "Selected",
          icon: "psychology",
          accentColor: "primary",
          payloadLabel: "Risk > 15% → Review",
          metaLeftLabel: "Model",
          metaLeftValue: "Gemini 4",
          metaRightLabel: "Variance",
          metaRightValue: "+4.2% QoQ",
          config: INITIAL_WORKFLOW.nodes[2].config,
        },
        {
          id: "n-4",
          stepNumber: "#04",
          category: "human-gate",
          categoryLabel: "HUMAN GATE",
          engineTag: "RevOps",
          title: "VP Sales Digest Sign-Off",
          subtitle: "Locks executive Slack broadcast until RevOps reviews notes",
          statusLabel: "Armed",
          icon: "verified_user",
          accentColor: "error",
          metaLeftLabel: "SLA",
          metaLeftValue: "60m Window",
          metaRightLabel: "Owner",
          metaRightValue: "@vp_revops",
        },
        {
          id: "n-5",
          stepNumber: "#05",
          category: "sink",
          categoryLabel: "ACTION SINK",
          engineTag: "Slack & PDF",
          title: "Board Brief & Exec Slack Post",
          subtitle: "Publishes formatted PDF & summary to #exec-revenue",
          statusLabel: "Armed",
          icon: "send_and_archive",
          accentColor: "tertiary",
          metaLeftLabel: "Channel",
          metaLeftValue: "#exec-revenue",
          metaRightLabel: "Format",
          metaRightValue: "PDF + Digest",
        },
      ],
    };
  }

  const trimmed = prompt.length > 42 ? `${prompt.slice(0, 42).trim()}...` : prompt;
  return {
    id: `wf-${Date.now()}`,
    title: trimmed || "Custom Autonomous Pipeline",
    description: prompt,
    version: "v1.0",
    scheduleTag: "Event + CRON",
    status: "Live & Armed",
    nodes: [
      {
        id: "n-1",
        stepNumber: "#01",
        category: "trigger",
        categoryLabel: "TRIGGER",
        engineTag: "CRON / Hook",
        title: "Scheduled & Event Trigger",
        subtitle: "Initiates autonomous execution on schedule or webhook",
        statusLabel: "Ready",
        icon: "schedule",
        accentColor: "tertiary",
        payloadLabel: "payload: TriggerEvent",
        metaLeftLabel: "Schedule",
        metaLeftValue: "Automated",
        metaRightLabel: "Latency",
        metaRightValue: "14ms",
      },
      {
        id: "n-2",
        stepNumber: "#02",
        category: "ingest",
        categoryLabel: "DATA INGEST",
        engineTag: "Connector",
        title: "Structured Source Ingestion",
        subtitle: "Fetches records, sanitizes PII, and verifies schema",
        statusLabel: "290ms",
        icon: "cloud_sync",
        accentColor: "secondary",
        payloadLabel: "records: VerifiedPayload[]",
        metaLeftLabel: "Sandbox",
        metaLeftValue: "Read-Only",
        metaRightLabel: "Schema",
        metaRightValue: "Validated",
      },
      {
        id: "n-3",
        stepNumber: "#03",
        category: "reasoning",
        categoryLabel: "INSPECTING #03",
        engineTag: "LangGraph",
        title: "AI Reasoning & Policy Classifier",
        subtitle: `Executes logic for: ${trimmed}`,
        statusLabel: "Selected",
        icon: "psychology",
        accentColor: "primary",
        payloadLabel: "Flagged → Human Gate",
        metaLeftLabel: "Engine",
        metaLeftValue: "Gemini 4",
        metaRightLabel: "Confidence",
        metaRightValue: "98.6%",
        config: INITIAL_WORKFLOW.nodes[2].config,
      },
      {
        id: "n-4",
        stepNumber: "#04",
        category: "human-gate",
        categoryLabel: "HUMAN GATE",
        engineTag: "Biometric",
        title: "Human-in-the-Loop Approval",
        subtitle: "Suspends outbound actions for 1-tap operator sign-off",
        statusLabel: "Armed",
        icon: "verified_user",
        accentColor: "error",
        metaLeftLabel: "SLA",
        metaLeftValue: "120m Escrow",
        metaRightLabel: "Owner",
        metaRightValue: "@sarah_lead",
      },
      {
        id: "n-5",
        stepNumber: "#05",
        category: "sink",
        categoryLabel: "ACTION SINK",
        engineTag: "Dispatcher",
        title: "Signed Report & Action Sink",
        subtitle: "Dispatches verified output and anchors SHA-256 audit log",
        statusLabel: "Armed",
        icon: "send_and_archive",
        accentColor: "tertiary",
        metaLeftLabel: "Audit",
        metaLeftValue: "SHA-256",
        metaRightLabel: "Encryption",
        metaRightValue: "256-bit AES",
      },
    ],
  };
}

export function NexaFlowProvider({ children }: { children: React.ReactNode }) {
  const [activeScreen, setActiveScreen] = useState<ScreenId>("overview");
  const [workspaceIndex, setWorkspaceIndex] = useState(0);
  const [workflow, setWorkflow] = useState<WorkflowDefinition>(INITIAL_WORKFLOW);
  const [selectedNodeId, setSelectedNodeId] = useState<string>("node-3");
  const [approvals, setApprovals] = useState<ApprovalItem[]>(INITIAL_APPROVALS);
  const [clearedToday, setClearedToday] = useState<number>(14);
  const [auditTrail, setAuditTrail] = useState<AuditEntry[]>(INITIAL_AUDIT_TRAIL);
  const [fleet, setFleet] = useState<AgentFleetItem[]>(INITIAL_AGENT_FLEET);
  const [streamEvents, setStreamEvents] = useState<StreamEvent[]>(INITIAL_STREAM_EVENTS);
  const [telemetryLogs, setTelemetryLogs] = useState<TelemetryLog[]>(INITIAL_TELEMETRY_LOGS);
  const [activeWorkbookId, setActiveWorkbookId] = useState<string>(EXCEL_WORKBOOKS[0].id);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [slaRetryState, setSlaRetryState] = useState<"active" | "retrying" | "resolved">("active");
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfileDoc | null>(null);
  const [userPrivateInfo, setUserPrivateInfo] = useState<UserPrivateInfoDoc | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSaving, setProfileSaving] = useState(false);
  const [fatalFirestoreError, setFatalFirestoreError] = useState<Error | null>(null);
  const provisionedUidRef = useRef<string | null>(null);

  if (fatalFirestoreError) {
    throw fatalFirestoreError;
  }

  const currentWorkspace = useMemo(() => {
    const base = WORKSPACES[workspaceIndex];
    if (userProfile?.workspaceName) {
      return { ...base, name: userProfile.workspaceName };
    }
    return base;
  }, [workspaceIndex, userProfile?.workspaceName]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, message: string, tone: ToastMessage["tone"] = "success") => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, message, tone }]);
      setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const clearAuthError = useCallback(() => {
    setAuthError(null);
  }, []);

  const cycleWorkspace = useCallback(() => {
    setWorkspaceIndex((prev) => {
      const next = (prev + 1) % WORKSPACES.length;
      pushToast("Workspace Switched", `Active organization context: ${WORKSPACES[next].name}`, "info");
      return next;
    });
  }, [pushToast]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setAuthReady(true);
      if (!user) {
        provisionedUidRef.current = null;
        setUserProfile(null);
        setUserPrivateInfo(null);
        setProfileLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!authReady || !authUser) {
      return;
    }

    if (!BLUEPRINT_LIMITS.UID_PATTERN.test(authUser.uid)) {
      return;
    }

    setProfileLoading(true);
    const userDocRef = doc(db, "users", authUser.uid);
    const privateDocRef = doc(db, "users", authUser.uid, "private", "info");

    const provisionIfNeeded = async () => {
      if (provisionedUidRef.current === authUser.uid || !authUser.emailVerified) {
        return;
      }
      provisionedUidRef.current = authUser.uid;
      const rawName = authUser.displayName?.trim() || authUser.email?.split("@")[0] || "NexaFlow Operator";
      const displayName = rawName.slice(0, BLUEPRINT_LIMITS.DISPLAY_NAME_MAX) || "NexaFlow Operator";
      const email = (authUser.email || "operator@nexaflow.ai").trim().slice(0, BLUEPRINT_LIMITS.EMAIL_MAX);
      const photoURL = (authUser.photoURL || "").trim().slice(0, BLUEPRINT_LIMITS.PHOTO_URL_MAX);
      const role: "member" | "admin" =
        authUser.email === "sdhar0245@gmail.com" && authUser.emailVerified ? "admin" : "member";

      const batch = writeBatch(db);
      batch.set(userDocRef, {
        uid: authUser.uid,
        displayName,
        jobTitle: "Operations Lead",
        department: "Autonomous Ops",
        workspaceName: WORKSPACES[0].name.slice(0, BLUEPRINT_LIMITS.WORKSPACE_NAME_MAX),
        photoURL,
        role,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      batch.set(privateDocRef, {
        uid: authUser.uid,
        email,
        phone: "",
        hardwareKeyId: "HW-FIDO2-884A",
        approvalAlerts: true,
        slaViolationAlerts: true,
        dailyDigestEmail: true,
        updatedAt: serverTimestamp(),
      });

      try {
        await batch.commit();
      } catch (err) {
        provisionedUidRef.current = null;
        try {
          handleFirestoreError(err, OperationType.WRITE, `users/${authUser.uid}`);
        } catch (structured) {
          setFatalFirestoreError(structured as Error);
        }
      }
    };

    const unsubProfile = onSnapshot(
      userDocRef,
      (snap) => {
        if (snap.exists()) {
          setUserProfile(snap.data() as UserProfileDoc);
          setProfileLoading(false);
        } else {
          void provisionIfNeeded();
        }
      },
      (error) => {
        setProfileLoading(false);
        try {
          handleFirestoreError(error, OperationType.GET, `users/${authUser.uid}`);
        } catch (structured) {
          setFatalFirestoreError(structured as Error);
        }
      }
    );

    const unsubPrivate = onSnapshot(
      privateDocRef,
      (snap) => {
        if (snap.exists()) {
          setUserPrivateInfo(snap.data() as UserPrivateInfoDoc);
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, `users/${authUser.uid}/private/info`);
        } catch (structured) {
          setFatalFirestoreError(structured as Error);
        }
      }
    );

    return () => {
      unsubProfile();
      unsubPrivate();
    };
  }, [authReady, authUser]);

  const signInWithGoogle = useCallback(
    async (redirectTo?: ScreenId) => {
      setAuthError(null);
      setAuthLoading(true);
      try {
        const result = await signInWithPopup(auth, googleProvider);
        pushToast(
          "Authentication Verified",
          `Signed in as ${result.user.displayName || result.user.email || "Operator"}.`,
          "success"
        );
        if (redirectTo) {
          setActiveScreen(redirectTo);
        }
      } catch (error) {
        const code = (error as { code?: string })?.code || "";
        let friendly = "Unable to complete Google Sign-In. Please try again.";
        if (code === "auth/popup-closed-by-user") {
          friendly = "Sign-in popup was closed before completing authentication.";
        } else if (code === "auth/popup-blocked") {
          friendly = "Your browser blocked the Google Sign-In popup. Please allow popups for this site.";
        } else if (code === "auth/unauthorized-domain") {
          friendly = "This preview domain is not yet authorized in Firebase Authentication.";
        } else if (error instanceof Error && error.message) {
          friendly = error.message;
        }
        setAuthError(friendly);
        pushToast("Sign-In Interrupted", friendly, "warning");
      } finally {
        setAuthLoading(false);
      }
    },
    [pushToast]
  );

  const signOutUser = useCallback(async () => {
    setAuthLoading(true);
    try {
      await signOut(auth);
      provisionedUidRef.current = null;
      setUserProfile(null);
      setUserPrivateInfo(null);
      pushToast("Signed Out", "Your operator session has been securely closed.", "info");
      if (activeScreen === "user") {
        setActiveScreen("login");
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : "Failed to sign out.";
      pushToast("Sign-Out Failed", msg, "error");
    } finally {
      setAuthLoading(false);
    }
  }, [activeScreen, pushToast]);

  const updateUserAccount = useCallback(
    async (input: UserAccountUpdateInput): Promise<boolean> => {
      if (!authUser || !authUser.emailVerified) {
        pushToast("Authentication Required", "Please sign in with a verified Google account first.", "warning");
        return false;
      }

      const displayName = input.displayName.trim().slice(0, BLUEPRINT_LIMITS.DISPLAY_NAME_MAX);
      const workspaceName = input.workspaceName.trim().slice(0, BLUEPRINT_LIMITS.WORKSPACE_NAME_MAX);
      const jobTitle = input.jobTitle.trim().slice(0, BLUEPRINT_LIMITS.JOB_TITLE_MAX);
      const department = input.department.trim().slice(0, BLUEPRINT_LIMITS.DEPARTMENT_MAX);
      const phone = input.phone.trim().slice(0, BLUEPRINT_LIMITS.PHONE_MAX);
      const hardwareKeyId = input.hardwareKeyId.trim().slice(0, BLUEPRINT_LIMITS.HARDWARE_KEY_MAX);
      const photoURL = (userProfile?.photoURL ?? authUser.photoURL ?? "")
        .trim()
        .slice(0, BLUEPRINT_LIMITS.PHOTO_URL_MAX);
      const email = (userPrivateInfo?.email ?? authUser.email ?? "")
        .trim()
        .slice(0, BLUEPRINT_LIMITS.EMAIL_MAX);

      if (displayName.length < 1) {
        pushToast("Validation Error", "Display name must be between 1 and 60 characters.", "warning");
        return false;
      }
      if (workspaceName.length < 1) {
        pushToast("Validation Error", "Workspace name must be between 1 and 60 characters.", "warning");
        return false;
      }
      if (email.length < 3) {
        pushToast("Validation Error", "Verified work email is required.", "warning");
        return false;
      }

      setProfileSaving(true);
      const userDocRef = doc(db, "users", authUser.uid);
      const privateDocRef = doc(db, "users", authUser.uid, "private", "info");

      try {
        const batch = writeBatch(db);
        batch.update(userDocRef, {
          displayName,
          jobTitle,
          department,
          workspaceName,
          photoURL,
          updatedAt: serverTimestamp(),
        });
        batch.update(privateDocRef, {
          email,
          phone,
          hardwareKeyId,
          approvalAlerts: Boolean(input.approvalAlerts),
          slaViolationAlerts: Boolean(input.slaViolationAlerts),
          dailyDigestEmail: Boolean(input.dailyDigestEmail),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();
        pushToast("Profile Synced", "Operator profile and alert settings saved to Firestore.", "success");
        return true;
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.UPDATE, `users/${authUser.uid}`);
        } catch (structured) {
          setFatalFirestoreError(structured as Error);
        }
        return false;
      } finally {
        setProfileSaving(false);
      }
    },
    [authUser, userProfile?.photoURL, userPrivateInfo?.email, pushToast]
  );

  const addTelemetryLog = useCallback((log: Omit<TelemetryLog, "id" | "timestamp">) => {
    const newLog: TelemetryLog = {
      ...log,
      id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      timestamp: formatNowHHMMSS(),
    };
    setTelemetryLogs((prev) => [newLog, ...prev]);
  }, []);

  const addStreamEvent = useCallback((event: Omit<StreamEvent, "id" | "time">) => {
    const newEvent: StreamEvent = {
      ...event,
      id: `str-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      time: formatNowHHMM(),
    };
    setStreamEvents((prev) => [newEvent, ...prev]);
  }, []);

  const updateNodeConfig = useCallback(
    (nodeId: string, updater: (node: WorkflowNode) => WorkflowNode) => {
      setWorkflow((prev) => ({
        ...prev,
        nodes: prev.nodes.map((n) => (n.id === nodeId ? updater(n) : n)),
      }));
    },
    []
  );

  const addWorkflowNode = useCallback(
    (node: Omit<WorkflowNode, "id" | "stepNumber">) => {
      setWorkflow((prev) => {
        const nextNum = prev.nodes.length + 1;
        const stepNumber = `#${String(nextNum).padStart(2, "0")}`;
        const newId = `node-${Date.now()}`;
        return {
          ...prev,
          nodes: [...prev.nodes, { ...node, id: newId, stepNumber }],
        };
      });
      pushToast("Node Added", `Appended "${node.title}" to workflow canvas.`, "success");
    },
    [pushToast]
  );

  const resolveApproval = useCallback(
    (id: string, approved: boolean, note?: string) => {
      const target = approvals.find((a) => a.id === id);
      if (!target) return;

      setApprovals((prev) => prev.filter((a) => a.id !== id));
      setClearedToday((prev) => prev + 1);

      const approverName = userProfile?.displayName || authUser?.displayName || "Sarah Jenkins";
      const hwKey = userPrivateInfo?.hardwareKeyId || "Hardware Key #f8e12a";

      const newAudit: AuditEntry = {
        id: `aud-${Date.now()}`,
        title: target.title,
        timestamp: `${new Date().toISOString().slice(11, 16)} UTC`,
        approver: approverName,
        detail: note ? `${note} · ${hwKey}` : hwKey,
        verificationLabel: approved ? "Deterministic SHA-256 block anchored" : "Rejected & escalated to security desk",
        status: approved ? "approved" : "rejected",
      };
      setAuditTrail((prev) => [newAudit, ...prev]);

      addTelemetryLog({
        severity: approved ? "success" : "warn",
        source: "Biometric Gate",
        message: approved
          ? `Approval signed for ${target.title} (${target.runId}) by @sarah_hr_lead.`
          : `Action rejected for ${target.title} (${target.runId}). Escalated for review.`,
      });

      addStreamEvent({
        text: approved
          ? `Approval signed for ${target.title} (${target.runId}) and dispatched.`
          : `Gate rejected ${target.title} (${target.runId}) and routed to audit queue.`,
        highlightCode: target.runId,
        highlightTone: approved ? "tertiary" : "error",
        dotColor: approved ? "tertiary" : "secondary",
      });

      pushToast(
        approved ? "Action Verified & Signed" : "Action Rejected & Logged",
        approved
          ? `${target.title} signed and dispatched to downstream sinks.`
          : `${target.title} halted and logged to immutable audit trail.`,
        approved ? "success" : "warning"
      );
    },
    [
      approvals,
      addTelemetryLog,
      addStreamEvent,
      pushToast,
      userProfile?.displayName,
      authUser?.displayName,
      userPrivateInfo?.hardwareKeyId,
    ]
  );

  const synthesizeFromPrompt = useCallback(
    async (prompt: string, targetScreen?: ScreenId) => {
      const trimmed = prompt.trim();
      if (!trimmed) return;
      setIsSynthesizing(true);

      try {
        let newWorkflow: WorkflowDefinition | null = null;
        try {
          const res = await fetch("/api/synthesize-workflow", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ prompt: trimmed }),
          });

          if (res.ok) {
            const data = await res.json();
            const bp = data?.blueprint;
            if (bp && Array.isArray(bp.steps) && bp.steps.length > 0) {
              const categories: WorkflowNode["category"][] = ["trigger", "ingest", "reasoning", "human-gate", "sink"];
              const icons = ["schedule", "cloud_sync", "psychology", "verified_user", "send_and_archive"];
              const accents: WorkflowNode["accentColor"][] = ["tertiary", "secondary", "primary", "error", "tertiary"];

              const mappedNodes: WorkflowNode[] = bp.steps.slice(0, 5).map(
                (
                  s: {
                    stepNumber?: string;
                    category?: string;
                    engineTag?: string;
                    title?: string;
                    description?: string;
                    statusLabel?: string;
                  },
                  idx: number
                ) => ({
                  id: `node-ai-${Date.now()}-${idx}`,
                  stepNumber: s.stepNumber || `#0${idx + 1}`,
                  category: categories[idx] || "reasoning",
                  categoryLabel: (s.category || categories[idx] || "STEP").toUpperCase(),
                  engineTag: s.engineTag || "Gemini 4",
                  title: s.title || `Pipeline Step ${idx + 1}`,
                  subtitle: s.description || "",
                  statusLabel: idx === 2 ? "Selected" : s.statusLabel || "Ready",
                  icon: icons[idx] || "bolt",
                  accentColor: accents[idx] || "primary",
                  payloadLabel: idx < 4 ? "validated: SchemaPayload" : undefined,
                  metaLeftLabel: idx === 2 ? "Engine" : "Runtime",
                  metaLeftValue: s.engineTag || "NexaCore",
                  metaRightLabel: "Latency",
                  metaRightValue: bp.estimatedLatency || "240ms",
                  config: idx === 2 ? INITIAL_WORKFLOW.nodes[2].config : undefined,
                })
              );

              newWorkflow = {
                id: `wf-ai-${Date.now()}`,
                title: bp.workflowTitle || "Synthesized Workflow",
                description: bp.workflowSubtitle || trimmed,
                version: "v1.0",
                scheduleTag: bp.scheduleLabel || "AI Synthesized",
                status: "Live & Armed",
                nodes: mappedNodes,
              };
            }
          }
        } catch {
          // Network or server unavailable -> deterministic local synthesis
        }

        if (!newWorkflow) {
          await new Promise((r) => setTimeout(r, 650));
          newWorkflow = buildDeterministicBlueprint(trimmed);
        }

        setWorkflow(newWorkflow);
        const reasoningNode = newWorkflow.nodes.find((n) => n.category === "reasoning") || newWorkflow.nodes[0];
        if (reasoningNode) setSelectedNodeId(reasoningNode.id);

        setFleet((prev) => [
          {
            id: `ag-${Date.now()}`,
            name: newWorkflow!.title,
            subtitle: `Active · ${newWorkflow!.scheduleTag}`,
            status: "live",
            badgeText: "New",
            progress: 92,
            icon: "auto_awesome",
            accent: "primary",
          },
          ...prev.slice(0, 4),
        ]);

        addStreamEvent({
          text: `Auto-Architect synthesized & armed "${newWorkflow.title}" (${newWorkflow.nodes.length} nodes).`,
          highlightCode: newWorkflow.version,
          highlightTone: "tertiary",
          dotColor: "primary",
        });

        addTelemetryLog({
          severity: "info",
          source: "Auto-Architect",
          message: `Synthesized deterministic blueprint "${newWorkflow.title}" with 1 human checkpoint.`,
        });

        pushToast("Blueprint Synthesized", `"${newWorkflow.title}" is ready with ${newWorkflow.nodes.length} nodes.`, "success");
        if (targetScreen) {
          setActiveScreen(targetScreen);
        }
      } finally {
        setIsSynthesizing(false);
      }
    },
    [addStreamEvent, addTelemetryLog, pushToast]
  );

  const triggerSlaRetry = useCallback(() => {
    if (slaRetryState !== "active") return;
    setSlaRetryState("retrying");
    addTelemetryLog({
      severity: "info",
      source: "OneDrive Fetcher",
      message: "Manual retry #3 initiated with refreshed OAuth token. Reconnecting to Graph API...",
    });
    setTimeout(() => {
      setSlaRetryState("resolved");
      addTelemetryLog({
        severity: "success",
        source: "OneDrive Fetcher",
        message: "HTTP 200 OK — attendance_active.xlsx synced (142 records, 210ms).",
      });
      pushToast("SLA Incident Resolved", "OneDrive Excel Fetcher #02 reconnected and synced 142 rows.", "success");
    }, 1100);
  }, [slaRetryState, addTelemetryLog, pushToast]);

  const activeWorkbook = useMemo(
    () => EXCEL_WORKBOOKS.find((w) => w.id === activeWorkbookId) || EXCEL_WORKBOOKS[0],
    [activeWorkbookId]
  );

  const value: NexaFlowContextValue = {
    activeScreen,
    setActiveScreen,
    workspaceIndex,
    cycleWorkspace,
    currentWorkspace,
    workflow,
    setWorkflow,
    selectedNodeId,
    setSelectedNodeId,
    updateNodeConfig,
    addWorkflowNode,
    approvals,
    clearedToday,
    resolveApproval,
    auditTrail,
    fleet,
    streamEvents,
    telemetryLogs,
    addTelemetryLog,
    addStreamEvent,
    activeWorkbook,
    setActiveWorkbookId,
    workbooks: EXCEL_WORKBOOKS,
    synthesizeFromPrompt,
    isSynthesizing,
    slaRetryState,
    triggerSlaRetry,
    toasts,
    pushToast,
    dismissToast,
    authUser,
    authReady,
    authLoading,
    authError,
    clearAuthError,
    userProfile,
    userPrivateInfo,
    profileLoading,
    profileSaving,
    signInWithGoogle,
    signOutUser,
    updateUserAccount,
  };

  return <NexaFlowContext.Provider value={value}>{children}</NexaFlowContext.Provider>;
}

export function useNexaFlow(): NexaFlowContextValue {
  const ctx = useContext(NexaFlowContext);
  if (!ctx) throw new Error("useNexaFlow must be used within NexaFlowProvider");
  return ctx;
}

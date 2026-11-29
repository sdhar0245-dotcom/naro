export type ScreenId =
  | "overview"
  | "dashboard"
  | "workflows"
  | "agent-builder"
  | "approvals"
  | "excel-agent"
  | "telemetry"
  | "login"
  | "user";

export const BLUEPRINT_LIMITS = {
  UID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  DISPLAY_NAME_MAX: 60,
  JOB_TITLE_MAX: 80,
  DEPARTMENT_MAX: 60,
  WORKSPACE_NAME_MAX: 60,
  PHOTO_URL_MAX: 512,
  EMAIL_MAX: 160,
  PHONE_MAX: 24,
  HARDWARE_KEY_MAX: 32,
} as const;

export interface UserProfileDoc {
  uid: string;
  displayName: string;
  jobTitle: string;
  department: string;
  workspaceName: string;
  photoURL: string;
  role: "member" | "admin";
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface UserPrivateInfoDoc {
  uid: string;
  email: string;
  phone: string;
  hardwareKeyId: string;
  approvalAlerts: boolean;
  slaViolationAlerts: boolean;
  dailyDigestEmail: boolean;
  updatedAt?: unknown;
}

export interface UserAccountUpdateInput {
  displayName: string;
  jobTitle: string;
  department: string;
  workspaceName: string;
  phone: string;
  hardwareKeyId: string;
  approvalAlerts: boolean;
  slaViolationAlerts: boolean;
  dailyDigestEmail: boolean;
}

export type NodeCategory = "trigger" | "ingest" | "reasoning" | "human-gate" | "sink";

export interface WorkflowNode {
  id: string;
  stepNumber: string;
  category: NodeCategory;
  categoryLabel: string;
  engineTag: string;
  title: string;
  subtitle: string;
  statusLabel: string;
  icon: string;
  accentColor: "primary" | "secondary" | "tertiary" | "error" | "amber";
  payloadLabel?: string;
  metaLeftLabel?: string;
  metaLeftValue?: string;
  metaRightLabel?: string;
  metaRightValue?: string;
  config?: {
    hoursThreshold?: number;
    escalationWindow?: string;
    rules?: {
      id: string;
      label: string;
      description: string;
      enabled: boolean;
    }[];
    outputSchema?: { key: string; type: string; color: "tertiary" | "primary" | "secondary" }[];
  };
}

export interface WorkflowDefinition {
  id: string;
  title: string;
  description: string;
  version: string;
  scheduleTag: string;
  status: "Live & Armed" | "Draft" | "Paused";
  nodes: WorkflowNode[];
}

export interface ApprovalItem {
  id: string;
  runId: string;
  title: string;
  agentName: string;
  scheduleMeta: string;
  category: "high-priority" | "financial" | "hr-comms";
  urgencyLabel: string;
  escalationMinutes?: number;
  summary: string;
  amount?: string;
  badgeText: string;
  isUrgent?: boolean;
  recipients?: string;
  subject?: string;
  attachmentName?: string;
  attachmentMeta?: string;
  metrics?: {
    label: string;
    value: string;
    tone?: "default" | "tertiary" | "error";
  }[];
  exceptions?: {
    name: string;
    detail: string;
    icon: string;
  }[];
  attestations?: string[];
  beneficiaries?: string;
  quorumText?: string;
}

export interface AuditEntry {
  id: string;
  title: string;
  timestamp: string;
  approver: string;
  detail: string;
  verificationLabel: string;
  status: "approved" | "rejected";
}

export interface AgentFleetItem {
  id: string;
  name: string;
  subtitle: string;
  status: "live" | "active" | "scheduled" | "standby";
  badgeText?: string;
  progress?: number;
  icon: string;
  accent: "primary" | "secondary" | "tertiary" | "outline";
}

export interface StreamEvent {
  id: string;
  time: string;
  text: string;
  highlightCode?: string;
  highlightTone?: "primary" | "tertiary" | "error";
  statusTag?: string;
  dotColor: "primary" | "tertiary" | "secondary";
}

export interface TelemetryLog {
  id: string;
  severity: "error" | "warn" | "success" | "info";
  source: string;
  timestamp: string;
  message: string;
}

export interface TraceSpan {
  step: string;
  label: string;
  metric: string;
  widthPct: number;
  barColor: string;
  metricColor: string;
}

export interface ExcelWorkbook {
  id: string;
  filename: string;
  source: string;
  rowsParsed: number;
  colsMapped: number;
  syncedAgo: string;
  promptQuery: string;
  formula: string;
  executionMs: number;
  impactedRecords: number;
  kpis: {
    loggedHours: string;
    fillRate: string;
    overtimeAccrual: string;
    flaggedCount: string;
    anomalyRate: string;
    inApprovalCount: string;
  };
  rows: {
    empId: string;
    name: string;
    department: string;
    hours: string;
    status: string;
    tone: "secondary" | "tertiary" | "error";
  }[];
  insights: {
    icon: string;
    tone: "secondary" | "error" | "tertiary";
    prefix: string;
    highlight: string;
    suffix: string;
  }[];
}

export interface ToastMessage {
  id: string;
  title: string;
  message: string;
  tone: "success" | "info" | "warning" | "error";
}

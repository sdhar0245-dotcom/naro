/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { AppShell } from "./components/AppShell";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { NexaFlowProvider, useNexaFlow } from "./context/NexaFlowContext";
import { AIAgentBuilderScreen } from "./screens/AIAgentBuilderScreen";
import { ApprovalAuditCenterScreen } from "./screens/ApprovalAuditCenterScreen";
import { ExcelReportingAgentScreen } from "./screens/ExcelReportingAgentScreen";
import { ExecutiveDashboardScreen } from "./screens/ExecutiveDashboardScreen";
import { ExecutionTelemetryScreen } from "./screens/ExecutionTelemetryScreen";
import { LoginScreen } from "./screens/LoginScreen";
import { PublicLandingScreen } from "./screens/PublicLandingScreen";
import { UserProfileScreen } from "./screens/UserProfileScreen";
import { VisualWorkflowBuilderScreen } from "./screens/VisualWorkflowBuilderScreen";

function ScreenRouter() {
  const { activeScreen } = useNexaFlow();

  switch (activeScreen) {
    case "overview":
      return <PublicLandingScreen />;
    case "dashboard":
      return <ExecutiveDashboardScreen />;
    case "workflows":
      return <VisualWorkflowBuilderScreen />;
    case "agent-builder":
      return <AIAgentBuilderScreen />;
    case "approvals":
      return <ApprovalAuditCenterScreen />;
    case "excel-agent":
      return <ExcelReportingAgentScreen />;
    case "telemetry":
      return <ExecutionTelemetryScreen />;
    case "login":
      return <LoginScreen />;
    case "user":
      return <UserProfileScreen />;
    default:
      return <PublicLandingScreen />;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <NexaFlowProvider>
        <AppShell>
          <ScreenRouter />
        </AppShell>
      </NexaFlowProvider>
    </ErrorBoundary>
  );
}

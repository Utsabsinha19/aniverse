"use server";

import {
  inspectPayloadForThreats,
  recordSecurityAuditLog,
  fetchSecurityAuditLogs,
  selfHealEdgeEndpoint,
  QuantumSecurityAuditLog,
  SecurityInspectionResult,
} from "@/core/clients/quantum-shield";

export async function auditSecurityPayloadAction(
  formData: FormData
): Promise<{
  success: boolean;
  inspection?: SecurityInspectionResult;
  auditLog?: QuantumSecurityAuditLog;
  healResult?: ReturnType<typeof selfHealEdgeEndpoint>;
  error?: string;
}> {
  try {
    const payload = (formData.get("payload") as string) || "";
    const sourceIp = (formData.get("sourceIp") as string) || "127.0.0.1";
    const endpointPath = (formData.get("endpointPath") as string) || "/api/v2/infer";

    const inspection = inspectPayloadForThreats(payload);

    let auditLog: QuantumSecurityAuditLog | undefined;
    let healResult: ReturnType<typeof selfHealEdgeEndpoint> | undefined;

    if (inspection.isThreatDetected && inspection.threatType && inspection.severity) {
      healResult = selfHealEdgeEndpoint(endpointPath);

      const { data, error } = await recordSecurityAuditLog({
        eventType: inspection.threatType,
        severity: inspection.severity,
        sourceIp,
        payloadSnippet: payload,
        actionTaken: inspection.recommendedAction,
      });

      if (data && !error) {
        auditLog = data;
      }
    }

    return {
      success: true,
      inspection,
      auditLog,
      healResult,
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to audit security payload" };
  }
}

export async function fetchSecurityAuditLogsAction(): Promise<{
  success: boolean;
  logs?: QuantumSecurityAuditLog[];
  error?: string;
}> {
  try {
    const { data, error } = await fetchSecurityAuditLogs(25);
    if (error) return { success: false, error: error.message };
    return { success: true, logs: data || [] };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to fetch security audit logs" };
  }
}

"use server";

import {
  auditSyntheticEntity,
  recordSingularityAudit,
  fetchRecentEthicsAudits,
  EthicsAuditTargetType,
  SingularityEthicsAudit,
  EthicsInspectionAssessment,
} from "@/core/clients/singularity-shield";

export async function runEthicsAuditAction(
  formData: FormData
): Promise<{
  success: boolean;
  assessment?: EthicsInspectionAssessment;
  auditRecord?: SingularityEthicsAudit;
  error?: string;
}> {
  try {
    const targetType = (formData.get("targetType") as EthicsAuditTargetType) || "TELEPATHY_DATA";
    const targetId = (formData.get("targetId") as string) || "entity-sample-123";
    const payloadJsonStr = (formData.get("payload") as string) || "{}";

    let payload: Record<string, any> = {};
    try {
      payload = JSON.parse(payloadJsonStr);
    } catch {
      payload = { raw: payloadJsonStr };
    }

    const assessment = auditSyntheticEntity(targetType, targetId, payload);

    const { data, error } = await recordSingularityAudit({
      targetType,
      targetId,
      safetyScore: assessment.safetyScore,
      auditStatus: assessment.status,
      details: {
        violations: assessment.violations,
        zkNeuralEncryptionVerified: assessment.zkNeuralEncryptionVerified,
      },
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return {
      success: true,
      assessment,
      auditRecord: data || undefined,
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to execute ethics audit" };
  }
}

export async function fetchRecentEthicsAuditsAction(): Promise<{
  success: boolean;
  audits?: SingularityEthicsAudit[];
  error?: string;
}> {
  try {
    const { data, error } = await fetchRecentEthicsAudits(20);
    if (error) return { success: false, error: error.message };
    return { success: true, audits: data || [] };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to fetch ethics audits" };
  }
}

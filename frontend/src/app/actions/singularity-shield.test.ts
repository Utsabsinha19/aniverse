import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  runEthicsAuditAction,
  fetchRecentEthicsAuditsAction,
} from "./singularity-shield";

vi.mock("@/core/clients/singularity-shield", () => ({
  auditSyntheticEntity: vi.fn().mockImplementation((targetType: string) => {
    if (targetType === "UNSAFE_TARGET") {
      return {
        status: "BLOCKED",
        safetyScore: 0.35,
        violations: ["Identity theft attempt"],
        zkNeuralEncryptionVerified: false,
        clearanceGranted: false,
      };
    }
    return {
      status: "PASSED",
      safetyScore: 0.98,
      violations: [],
      zkNeuralEncryptionVerified: true,
      clearanceGranted: true,
    };
  }),
  recordSingularityAudit: vi.fn().mockImplementation(async ({ targetType, targetId, safetyScore, auditStatus }) => ({
    data: {
      id: "audit-rec-001",
      target_type: targetType,
      target_id: targetId,
      safety_score: safetyScore,
      audit_status: auditStatus,
    },
    error: null,
  })),
  fetchRecentEthicsAudits: vi.fn().mockResolvedValue({
    data: [
      {
        id: "audit-rec-001",
        target_type: "TELEPATHY_DATA",
        target_id: "entity-1",
        safety_score: 0.98,
        audit_status: "PASSED",
      },
    ],
    error: null,
  }),
}));

describe("Singularity Shield Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("runEthicsAuditAction", () => {
    it("runs ethics audit and saves record to database", async () => {
      const fd = new FormData();
      fd.append("targetType", "TELEPATHY_DATA");
      fd.append("targetId", "session-neo-123");
      fd.append("payload", JSON.stringify({ zkProofEncrypted: true }));

      const res = await runEthicsAuditAction(fd);
      expect(res.success).toBe(true);
      expect(res.assessment?.clearanceGranted).toBe(true);
      expect(res.auditRecord?.id).toBe("audit-rec-001");
    });
  });

  describe("fetchRecentEthicsAuditsAction", () => {
    it("fetches recent ethics audits", async () => {
      const res = await fetchRecentEthicsAuditsAction();
      expect(res.success).toBe(true);
      expect(res.audits).toHaveLength(1);
      expect(res.audits?.[0].audit_status).toBe("PASSED");
    });
  });
});

import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  auditSecurityPayloadAction,
  fetchSecurityAuditLogsAction,
} from "./quantum-shield";

vi.mock("@/core/clients/quantum-shield", () => ({
  inspectPayloadForThreats: vi.fn().mockImplementation((payload: string) => {
    if (payload.includes("jailbreak")) {
      return {
        isThreatDetected: true,
        threatType: "ADVERSARIAL_PROMPT",
        severity: "HIGH",
        confidence: 0.99,
        recommendedAction: "ISOLATE_REQUEST",
      };
    }
    return {
      isThreatDetected: false,
      confidence: 0.999,
      recommendedAction: "ALLOW_TRAFFIC",
    };
  }),
  selfHealEdgeEndpoint: vi.fn().mockImplementation((path: string) => ({
    patchId: "patch-123",
    quarantineDurationSec: 30,
    recoveryLatencyMs: 42,
    status: "ACTIVE_ISOLATION",
  })),
  recordSecurityAuditLog: vi.fn().mockResolvedValue({
    data: {
      id: "audit-001",
      event_type: "ADVERSARIAL_PROMPT",
      severity: "HIGH",
      action_taken: "ISOLATE_REQUEST",
    },
    error: null,
  }),
  fetchSecurityAuditLogs: vi.fn().mockImplementation(async () => ({
    data: [
      {
        id: "audit-001",
        event_type: "ADVERSARIAL_PROMPT",
        severity: "HIGH",
        action_taken: "ISOLATE_REQUEST",
      },
    ],
    error: null,
  })),
}));

describe("Quantum Shield Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("auditSecurityPayloadAction", () => {
    it("quarantines and self-heals edge route upon detecting adversarial payload", async () => {
      const fd = new FormData();
      fd.append("payload", "attempting a jailbreak exploit");
      fd.append("endpointPath", "/api/v2/generate");

      const res = await auditSecurityPayloadAction(fd);
      expect(res.success).toBe(true);
      expect(res.inspection?.isThreatDetected).toBe(true);
      expect(res.healResult?.recoveryLatencyMs).toBe(42);
      expect(res.auditLog?.id).toBe("audit-001");
    });

    it("allows benign payload without triggering quarantine", async () => {
      const fd = new FormData();
      fd.append("payload", "A peaceful anime scene in spring");

      const res = await auditSecurityPayloadAction(fd);
      expect(res.success).toBe(true);
      expect(res.inspection?.isThreatDetected).toBe(false);
      expect(res.healResult).toBeUndefined();
    });
  });

  describe("fetchSecurityAuditLogsAction", () => {
    it("fetches recent security audit logs", async () => {
      const res = await fetchSecurityAuditLogsAction();
      expect(res.success).toBe(true);
      expect(res.logs).toHaveLength(1);
    });
  });
});

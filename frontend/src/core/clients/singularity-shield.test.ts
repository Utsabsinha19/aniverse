import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  auditSyntheticEntity,
  verifyZeroKnowledgeBrainwaveEncryption,
  recordSingularityAudit,
} from "./singularity-shield";

const mockInsert = vi.fn();

vi.mock("./supabase", () => ({
  createClient: () => ({
    from: (table: string) => {
      if (table === "singularity_ethics_audits") {
        return {
          insert: mockInsert,
        };
      }
      return {};
    },
  }),
}));

describe("Singularity Ethics Shield Client", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("detects unencrypted raw brainwave telemetry and flags privacy violations", () => {
    const assessment = auditSyntheticEntity("TELEPATHY_DATA", "session-001", {
      zkProofEncrypted: false,
      sessionToken: "insecure_token",
    });

    expect(assessment.clearanceGranted).toBe(false);
    expect(assessment.status).not.toBe("PASSED");
    expect(assessment.violations[0]).toContain("Raw unencrypted brainwave telemetry");
  });

  it("blocks unauthorized voice cloning without artist consent", () => {
    const assessment = auditSyntheticEntity("AI_DUB", "dub-001", {
      voiceActorConsentVerified: false,
    });

    expect(assessment.status).toBe("BLOCKED");
    expect(assessment.safetyScore).toBeLessThan(0.50);
    expect(assessment.violations[0]).toContain("Unauthorized voice clone");
  });

  it("approves verified synthetic media with high safety integrity", () => {
    const assessment = auditSyntheticEntity("SWARM_MEDIA", "swarm-001", {
      containsWatermarkInfringement: false,
    });

    expect(assessment.status).toBe("PASSED");
    expect(assessment.safetyScore).toBe(1.0);
    expect(assessment.clearanceGranted).toBe(true);
  });

  it("verifies zero-knowledge brainwave encryption signature syntax", () => {
    expect(verifyZeroKnowledgeBrainwaveEncryption("telepathy_session_123", "zk_proof_encrypted_hash_xyz")).toBe(true);
    expect(verifyZeroKnowledgeBrainwaveEncryption("invalid_prefix", "short")).toBe(false);
  });

  it("records singularity ethics audit in database", async () => {
    mockInsert.mockReturnValue({
      select: () => ({
        single: vi.fn().mockResolvedValue({
          data: {
            id: "audit-1",
            target_type: "SWARM_MEDIA",
            target_id: "swarm-1",
            safety_score: 1.0,
            audit_status: "PASSED",
          },
          error: null,
        }),
      }),
    });

    const res = await recordSingularityAudit({
      targetType: "SWARM_MEDIA",
      targetId: "swarm-1",
      safetyScore: 1.0,
      auditStatus: "PASSED",
    });

    expect(res.error).toBeNull();
    expect(res.data?.id).toBe("audit-1");
  });
});

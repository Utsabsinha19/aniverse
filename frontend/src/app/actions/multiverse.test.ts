import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  triggerMultiverseBranch,
  fetchProjectTimelinesAction,
} from "./multiverse";

const mockInsertTimeline = vi.fn();
const mockInsertBranchEvent = vi.fn();
const mockGetUser = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: {
      getUser: mockGetUser,
    },
    from: (table: string) => {
      if (table === "multiverse_timelines") {
        return {
          insert: mockInsertTimeline,
        };
      }
      if (table === "timeline_branch_events") {
        return {
          insert: mockInsertBranchEvent,
        };
      }
      return {
        insert: vi.fn(),
      };
    },
  }),
}));

vi.mock("@/core/clients/multiverse", () => ({
  getProjectTimelines: vi.fn().mockImplementation(async (projectId: string) => {
    if (projectId === "error-project") {
      return { data: null, error: new Error("Database query failed") };
    }
    return {
      data: [
        {
          id: "tl-primary",
          project_id: projectId,
          timeline_title: "Prime Timeline",
          timeline_status: "active",
          branch_count: 3,
          entropy_score: 1.44,
          created_at: new Date().toISOString(),
        },
      ],
      error: null,
    };
  }),
}));

describe("Multiverse Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("triggerMultiverseBranch (Blueprint 2)", () => {
    it("successfully creates a timeline branch for authenticated user", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user-alpha" } },
      });

      mockInsertTimeline.mockReturnValue({
        select: () => ({
          single: vi.fn().mockResolvedValue({
            data: { id: "new-tl-id" },
            error: null,
          }),
        }),
      });

      mockInsertBranchEvent.mockResolvedValue({ error: null });

      const result = await triggerMultiverseBranch(
        "proj-omega",
        42,
        "Villain spares the hero at twilight"
      );

      expect(result.success).toBe(true);
      expect(result.timelineId).toBe("new-tl-id");
      expect(mockInsertTimeline).toHaveBeenCalledWith({
        project_id: "proj-omega",
        timeline_title: "Alternate Timeline: Villain spares the hero at twi...",
      });
      expect(mockInsertBranchEvent).toHaveBeenCalledWith({
        timeline_id: "new-tl-id",
        branch_point_panel: 42,
        divergence_reason: "Villain spares the hero at twilight",
      });
    });

    it("throws Unauthorized if user is not authenticated", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
      });

      await expect(
        triggerMultiverseBranch("proj-omega", 1, "Divergence")
      ).rejects.toThrow("Unauthorized");
    });
  });

  describe("fetchProjectTimelinesAction", () => {
    it("returns timelines when projectId is valid", async () => {
      const res = await fetchProjectTimelinesAction("proj-123");
      expect(res.success).toBe(true);
      expect(res.timelines).toHaveLength(1);
      expect(res.timelines?.[0].timeline_title).toBe("Prime Timeline");
    });

    it("fails when projectId is missing", async () => {
      const res = await fetchProjectTimelinesAction("");
      expect(res.success).toBe(false);
      expect(res.error).toBe("Project ID is required");
    });

    it("handles errors gracefully", async () => {
      const res = await fetchProjectTimelinesAction("error-project");
      expect(res.success).toBe(false);
      expect(res.error).toBe("Database query failed");
    });
  });
});

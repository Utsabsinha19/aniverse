import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  requestBiosyntheticTransmutation,
  fetchTransmuteJobsAction,
} from "./transmute";

const mockGetUser = vi.fn();
const mockSingleProject = vi.fn();
const mockInsertTransmute = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: {
      getUser: mockGetUser,
    },
    from: (table: string) => {
      if (table === "manga_projects") {
        return {
          select: () => ({
            match: () => ({
              single: mockSingleProject,
            }),
          }),
        };
      }
      if (table === "biosynthetic_transmute_jobs") {
        return {
          insert: mockInsertTransmute,
        };
      }
      return {};
    },
  }),
}));

vi.mock("@/core/clients/biosynthetic-transmuter", () => ({
  getTransmuteJobs: vi.fn().mockImplementation(async (projectId: string) => {
    if (projectId === "error-project") {
      return { data: null, error: new Error("DB error") };
    }
    return {
      data: [
        {
          id: "job-1",
          project_id: projectId,
          target_format: "LIGHTFIELD_8K",
          status: "COMPLETED",
          transmute_duration_seconds: 14.5,
        },
      ],
      error: null,
    };
  }),
}));

describe("Bio-Synthetic Transmute Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("requestBiosyntheticTransmutation (Blueprint 2)", () => {
    it("successfully creates a transmutation job when authorized", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user-alpha" } },
      });

      mockSingleProject.mockResolvedValue({
        data: { id: "proj-1" },
        error: null,
      });

      mockInsertTransmute.mockReturnValue({
        select: () => ({
          single: vi.fn().mockResolvedValue({
            data: {
              id: "job-001",
              project_id: "proj-1",
              target_format: "LIGHTFIELD_8K",
              status: "PENDING",
            },
            error: null,
          }),
        }),
      });

      const res = await requestBiosyntheticTransmutation(
        "proj-1",
        "LIGHTFIELD_8K"
      );

      expect(res.success).toBe(true);
      expect(res.transmuteJob.id).toBe("job-001");
      expect(res.transmuteJob.target_format).toBe("LIGHTFIELD_8K");
    });

    it("throws Unauthorized if user is not logged in", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: null },
      });

      await expect(
        requestBiosyntheticTransmutation("proj-1", "HOLOGRAPHIC_SPATIAL")
      ).rejects.toThrow("Unauthorized");
    });

    it("throws Forbidden if project is not owned by user", async () => {
      mockGetUser.mockResolvedValue({
        data: { user: { id: "user-attacker" } },
      });

      mockSingleProject.mockResolvedValue({
        data: null,
        error: new Error("Not found"),
      });

      await expect(
        requestBiosyntheticTransmutation("proj-private", "LIGHTFIELD_8K")
      ).rejects.toThrow("Forbidden");
    });
  });

  describe("fetchTransmuteJobsAction", () => {
    it("returns jobs for valid project ID", async () => {
      const res = await fetchTransmuteJobsAction("proj-1");
      expect(res.success).toBe(true);
      expect(res.jobs).toHaveLength(1);
      expect(res.jobs?.[0].target_format).toBe("LIGHTFIELD_8K");
    });

    it("fails when project ID is missing", async () => {
      const res = await fetchTransmuteJobsAction("");
      expect(res.success).toBe(false);
      expect(res.error).toBe("Project ID is required");
    });
  });
});

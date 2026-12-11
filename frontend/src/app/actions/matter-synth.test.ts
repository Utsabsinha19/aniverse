import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  simulateSubAtomicMatter,
  fetchMatterSimulationsAction,
} from "./matter-synth";

const mockGetUser = vi.fn();
const mockInsert = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: () => ({
    auth: {
      getUser: mockGetUser,
    },
    from: (table: string) => {
      if (table === "subatomic_matter_simulations") {
        return {
          insert: mockInsert,
        };
      }
      return {};
    },
  }),
}));

vi.mock("@/core/clients/matter-synth", () => ({
  getProjectMatterSimulations: vi.fn().mockImplementation(async (projectId: string) => ({
    data: [
      {
        id: "sim-888",
        project_id: projectId,
        haptic_material_type: "PLASMA_BLADE",
        particle_count: 1500000,
        resistance_coef: 0.825,
        thermal_value: 1250,
      },
    ],
    error: null,
  })),
}));

describe("Matter Synth Server Actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("simulates sub-atomic matter for authenticated user (Blueprint 2)", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: { id: "user-alpha" } },
    });

    const fakeSimulation = {
      id: "sim-888",
      project_id: "proj-1",
      haptic_material_type: "PLASMA_BLADE",
      particle_count: 1500000,
      resistance_coef: 0.825,
    };

    mockInsert.mockReturnValue({
      select: () => ({
        single: vi.fn().mockResolvedValue({ data: fakeSimulation, error: null }),
      }),
    });

    const res = await simulateSubAtomicMatter("proj-1", "PLASMA_BLADE");
    expect(res.success).toBe(true);
    expect(res.simulation?.id).toBe("sim-888");
    expect(res.simulation?.haptic_material_type).toBe("PLASMA_BLADE");
  });

  it("fails if user is unauthenticated", async () => {
    mockGetUser.mockResolvedValue({
      data: { user: null },
    });

    await expect(simulateSubAtomicMatter("proj-1", "PLASMA_BLADE")).rejects.toThrow("Unauthorized");
  });

  it("fetches matter simulations for a project", async () => {
    const res = await fetchMatterSimulationsAction("proj-1");
    expect(res.success).toBe(true);
    expect(res.simulations?.length).toBe(1);
    expect(res.simulations?.[0].haptic_material_type).toBe("PLASMA_BLADE");
  });
});

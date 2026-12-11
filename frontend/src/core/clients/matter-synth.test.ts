import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  getHapticMaterialProperties,
  createMatterSimulation,
  getProjectMatterSimulations,
} from "./matter-synth";

const mockInsert = vi.fn();
const mockSelect = vi.fn();

vi.mock("./supabase", () => ({
  createClient: () => ({
    from: (table: string) => {
      if (table === "subatomic_matter_simulations") {
        return {
          insert: mockInsert,
          select: mockSelect,
        };
      }
      return {};
    },
  }),
}));

describe("Matter Synth Client", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("retrieves accurate physical haptic constants for various materials", () => {
    const plasma = getHapticMaterialProperties("PLASMA_BLADE");
    expect(plasma.resonantFrequencyHz).toBe(240);
    expect(plasma.thermalKelvin).toBe(1250);
    expect(plasma.tactileStiffnessNmm).toBe(850.0);

    const mecha = getHapticMaterialProperties("TITANIUM_MECHA");
    expect(mecha.resonantFrequencyHz).toBe(320);
    expect(mecha.tactileStiffnessNmm).toBe(980.0);
  });

  it("creates a subatomic matter simulation in database", async () => {
    const fakeRow = {
      id: "sim-123",
      project_id: "proj-1",
      haptic_material_type: "PLASMA_BLADE",
      particle_count: 1500000,
      resistance_coef: 0.825,
      thermal_value: 1250,
    };

    mockInsert.mockReturnValue({
      select: () => ({
        single: vi.fn().mockResolvedValue({ data: fakeRow, error: null }),
      }),
    });

    const res = await createMatterSimulation({
      projectId: "proj-1",
      materialType: "PLASMA_BLADE",
      particleCount: 1500000,
      resistanceCoef: 0.825,
      thermalValue: 1250,
    });

    expect(res.error).toBeNull();
    expect(res.data?.id).toBe("sim-123");
    expect(res.data?.particle_count).toBe(1500000);
  });

  it("retrieves past simulations for a project", async () => {
    const fakeSims = [
      { id: "sim-1", project_id: "proj-1", haptic_material_type: "PLASMA_BLADE" },
    ];

    mockSelect.mockReturnValue({
      eq: () => ({
        order: vi.fn().mockResolvedValue({ data: fakeSims, error: null }),
      }),
    });

    const res = await getProjectMatterSimulations("proj-1");
    expect(res.error).toBeNull();
    expect(res.data?.length).toBe(1);
  });
});

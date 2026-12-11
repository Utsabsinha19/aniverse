import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

vi.mock("@/core/clients/matter-synth", () => ({
  createMatterSimulation: vi.fn().mockImplementation(async (params) => ({
    data: {
      id: "sim-test-101",
      project_id: params.projectId,
      particle_count: params.particleCount,
      haptic_material_type: params.materialType,
      resistance_coef: params.resistanceCoef,
      thermal_value: params.thermalValue,
    },
    error: null,
  })),
  getProjectMatterSimulations: vi.fn().mockResolvedValue({
    data: [
      {
        id: "sim-test-101",
        project_id: "proj-1",
        particle_count: 1500000,
        haptic_material_type: "PLASMA_BLADE",
        resistance_coef: 0.825,
        thermal_value: 1250,
      },
    ],
    error: null,
  }),
  getHapticMaterialProperties: vi.fn().mockImplementation((type) => ({
    materialType: type,
    densityGcm3: 0.05,
    aerodynamicDrag: 0.12,
    tactileStiffnessNmm: 850.0,
    thermalKelvin: 1250,
    resonantFrequencyHz: 240,
  })),
}));

const { POST, GET } = await import("./route");

describe("API /api/matter/simulate", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("POST creates a subatomic matter simulation and returns tactile properties", async () => {
    const req = new NextRequest("http://localhost/api/matter/simulate", {
      method: "POST",
      body: JSON.stringify({
        projectId: "proj-1",
        materialType: "PLASMA_BLADE",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(201);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.simulation.id).toBe("sim-test-101");
    expect(json.properties.tactileStiffnessNmm).toBe(850.0);
  });

  it("GET returns simulation history and material constants catalog", async () => {
    const req = new NextRequest("http://localhost/api/matter/simulate?projectId=proj-1");
    const res = await GET(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.simulations.length).toBe(1);
    expect(json.telemetry.solverEngine).toBe("WebGPU Micro-Particle Solver v24");
  });
});

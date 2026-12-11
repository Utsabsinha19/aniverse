/**
 * AniVerse V24 — AniMatter Synth Client
 * Sub-Atomic Generative Matter Synthesis Simulation, WebGPU Micro-Particle Solver,
 * and Real-Time Physical Haptic Particle Collision Feedback.
 */

import { createClient } from "./supabase";

export type HapticMaterialType =
  | "PLASMA_BLADE"
  | "CARBON_FIBER_SHINOBI"
  | "CELESTIAL_SILK"
  | "TITANIUM_MECHA";

export interface SubatomicMatterSimulation {
  id: string;
  project_id: string;
  particle_count: number;
  haptic_material_type: string;
  resistance_coef: number;
  thermal_value: number;
  created_at?: string;
}

export interface MaterialHapticProperties {
  materialType: HapticMaterialType;
  densityGcm3: number;
  aerodynamicDrag: number;
  tactileStiffnessNmm: number;
  thermalKelvin: number;
  resonantFrequencyHz: number;
}

/**
 * Retrieves physical haptic material constants for simulation.
 */
export function getHapticMaterialProperties(
  materialType: HapticMaterialType
): MaterialHapticProperties {
  switch (materialType) {
    case "PLASMA_BLADE":
      return {
        materialType,
        densityGcm3: 0.05,
        aerodynamicDrag: 0.12,
        tactileStiffnessNmm: 850.0,
        thermalKelvin: 1250,
        resonantFrequencyHz: 240,
      };
    case "CARBON_FIBER_SHINOBI":
      return {
        materialType,
        densityGcm3: 1.80,
        aerodynamicDrag: 0.45,
        tactileStiffnessNmm: 620.0,
        thermalKelvin: 295,
        resonantFrequencyHz: 160,
      };
    case "CELESTIAL_SILK":
      return {
        materialType,
        densityGcm3: 0.35,
        aerodynamicDrag: 0.85,
        tactileStiffnessNmm: 45.0,
        thermalKelvin: 300,
        resonantFrequencyHz: 60,
      };
    case "TITANIUM_MECHA":
    default:
      return {
        materialType,
        densityGcm3: 4.50,
        aerodynamicDrag: 0.65,
        tactileStiffnessNmm: 980.0,
        thermalKelvin: 310,
        resonantFrequencyHz: 320,
      };
  }
}

/**
 * Creates and registers a subatomic matter particle simulation.
 */
export async function createMatterSimulation(params: {
  projectId: string;
  materialType: string;
  particleCount?: number;
  resistanceCoef?: number;
  thermalValue?: number;
}): Promise<{ data: SubatomicMatterSimulation | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const particleCount = params.particleCount || 1500000;
    const resistanceCoef = params.resistanceCoef || 0.825;
    const thermalValue = params.thermalValue || 24;

    const { data, error } = await supabase
      .from("subatomic_matter_simulations")
      .insert({
        project_id: params.projectId,
        haptic_material_type: params.materialType,
        particle_count: particleCount,
        resistance_coef: resistanceCoef,
        thermal_value: thermalValue,
      })
      .select()
      .single();

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data, error: null };
  } catch (err: any) {
    return { data: null, error: err };
  }
}

/**
 * Retrieves past simulations for a project.
 */
export async function getProjectMatterSimulations(
  projectId: string
): Promise<{ data: SubatomicMatterSimulation[] | null; error: Error | null }> {
  try {
    const supabase = createClient();
    const { data, error } = await supabase
      .from("subatomic_matter_simulations")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: false });

    if (error) {
      return { data: null, error: new Error(error.message) };
    }

    return { data: data || [], error: null };
  } catch (err: any) {
    return { data: null, error: err };
  }
}

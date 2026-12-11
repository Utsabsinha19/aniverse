"use server";

import { createClient } from "@/lib/supabase/server";
import {
  getProjectMatterSimulations,
  SubatomicMatterSimulation,
} from "@/core/clients/matter-synth";

/**
 * Blueprint 2: Next.js 14 Server Action (simulateSubAtomicMatter)
 */
export async function simulateSubAtomicMatter(
  projectId: string,
  materialType: string
) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  const { data, error } = await supabase
    .from("subatomic_matter_simulations")
    .insert({
      project_id: projectId,
      haptic_material_type: materialType,
      particle_count: 1500000,
      resistance_coef: 0.825,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  return { success: true, simulation: data };
}

export async function fetchMatterSimulationsAction(
  projectId: string
): Promise<{
  success: boolean;
  simulations?: SubatomicMatterSimulation[];
  error?: string;
}> {
  try {
    if (!projectId) return { success: false, error: "Project ID is required" };
    const { data, error } = await getProjectMatterSimulations(projectId);
    if (error) return { success: false, error: error.message };
    return { success: true, simulations: data || [] };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to fetch simulations" };
  }
}

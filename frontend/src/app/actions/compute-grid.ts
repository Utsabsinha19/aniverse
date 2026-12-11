"use server";

import { getUser } from "@/core/clients/supabase-server";
import {
  registerComputeNode,
  getComputeNodes,
  dispatchComputeJob,
  type ComputeNode,
  type ComputeRenderJob,
} from "@/core/clients/gpu-grid";

export async function joinComputeGridAction(params: {
  deviceName: string;
  vramGb: number;
  flopsTflops: number;
}): Promise<{ success: boolean; node?: ComputeNode; error?: string }> {
  try {
    const user = await getUser();
    const userId = user?.id || "usr-demo-01";

    const node = await registerComputeNode({
      userId,
      deviceName: params.deviceName,
      vramGb: params.vramGb,
      flopsTflops: params.flopsTflops,
    });

    return { success: true, node };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to register compute node" };
  }
}

export async function dispatchComputeJobAction(params: {
  projectType: ComputeRenderJob["project_type"];
  payload: Record<string, any>;
}): Promise<{ success: boolean; job?: ComputeRenderJob; error?: string }> {
  try {
    const job = await dispatchComputeJob(params);
    return { success: true, job };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to dispatch compute job" };
  }
}

export async function getComputeNodesAction(): Promise<ComputeNode[]> {
  return await getComputeNodes();
}

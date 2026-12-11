export interface ComputeNode {
  id: string;
  user_id: string;
  device_name: string;
  gpu_vram_gb: number;
  compute_flops_tflops: number;
  status: "ONLINE" | "BUSY" | "OFFLINE";
  credits_earned: number;
  last_heartbeat: string;
}

export interface ComputeRenderJob {
  id: string;
  project_type: "GAUSSIAN_SPLAT" | "MANGA_RENDER" | "ANIMOTION_UPSCALING";
  payload: Record<string, any>;
  assigned_node_id?: string;
  status: "QUEUED" | "PROCESSING" | "COMPLETED" | "FAILED";
  reward_credits: number;
  result_url?: string;
  created_at: string;
}

const memoryNodes: ComputeNode[] = [
  {
    id: "node-gpu-4090-01",
    user_id: "usr-demo-01",
    device_name: "NVIDIA GeForce RTX 4090",
    gpu_vram_gb: 24,
    compute_flops_tflops: 82.6,
    status: "ONLINE",
    credits_earned: 340.5,
    last_heartbeat: new Date().toISOString(),
  },
  {
    id: "node-webgpu-m2-02",
    user_id: "usr-demo-02",
    device_name: "Apple M2 Max (WebGPU Worker)",
    gpu_vram_gb: 32,
    compute_flops_tflops: 13.6,
    status: "ONLINE",
    credits_earned: 112.0,
    last_heartbeat: new Date().toISOString(),
  },
];

const memoryJobs: ComputeRenderJob[] = [
  {
    id: "job-splat-01",
    project_type: "GAUSSIAN_SPLAT",
    payload: { mangaPanelId: "panel-001", steps: 30000 },
    assigned_node_id: "node-gpu-4090-01",
    status: "COMPLETED",
    reward_credits: 45.0,
    result_url: "https://models.aniverse.io/splats/shibuya_crossfire.ply",
    created_at: new Date(Date.now() - 600000).toISOString(),
  },
];

/**
 * Registers an idle user device into the AniCompute decentralized grid.
 */
export async function registerComputeNode(params: {
  userId: string;
  deviceName: string;
  vramGb: number;
  flopsTflops: number;
}): Promise<ComputeNode> {
  const node: ComputeNode = {
    id: `node-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    user_id: params.userId,
    device_name: params.deviceName,
    gpu_vram_gb: params.vramGb,
    compute_flops_tflops: params.flopsTflops,
    status: "ONLINE",
    credits_earned: 0.0,
    last_heartbeat: new Date().toISOString(),
  };

  memoryNodes.unshift(node);
  return node;
}

/**
 * Retrieves online compute nodes on the decentralized swarm.
 */
export async function getComputeNodes(): Promise<ComputeNode[]> {
  return memoryNodes;
}

/**
 * Dispatches a render job to the compute grid swarm.
 */
export async function dispatchComputeJob(params: {
  projectType: ComputeRenderJob["project_type"];
  payload: Record<string, any>;
}): Promise<ComputeRenderJob> {
  // Find highest capability online node
  const available = memoryNodes.find((n) => n.status === "ONLINE");

  const rewardCredits = params.projectType === "GAUSSIAN_SPLAT" ? 45.0 : 25.0;

  const job: ComputeRenderJob = {
    id: `job-${Date.now().toString(36)}`,
    project_type: params.projectType,
    payload: params.payload,
    assigned_node_id: available?.id,
    status: available ? "PROCESSING" : "QUEUED",
    reward_credits: rewardCredits,
    created_at: new Date().toISOString(),
  };

  if (available) {
    available.credits_earned += rewardCredits;
  }

  memoryJobs.unshift(job);
  return job;
}

/**
 * Calculates FLOPS to credit reward multiplier.
 */
export function calculateComputeRewardCredits(
  tflops: number,
  durationSeconds: number
): number {
  // 1 TFLOPS for 60 seconds = 0.5 AniVerse credits
  const credits = (tflops * (durationSeconds / 60)) * 0.5;
  return Number(credits.toFixed(2));
}

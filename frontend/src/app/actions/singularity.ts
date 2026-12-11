"use server";

import {
  orchestrateSingularitySwarm,
  dispatchSingularityTask,
  getSingularityTasks,
  registerSingularityIpAgreement,
  SingularityAgentRole,
  SwarmExecutionSummary,
} from "@/core/clients/singularity-agent";

export async function orchestrateSingularitySwarmAction(
  premise: string,
  genre: string = "Cyberpunk Shonen",
  targetPages: number = 3
): Promise<{
  success: boolean;
  summary?: SwarmExecutionSummary;
  error?: string;
}> {
  try {
    if (!premise || premise.trim().length === 0) {
      return { success: false, error: "Premise is required" };
    }

    const summary = await orchestrateSingularitySwarm(premise, genre, targetPages);
    return { success: true, summary };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to orchestrate swarm" };
  }
}

export async function dispatchSingularityTaskAction(formData: FormData): Promise<{
  success: boolean;
  taskId?: string;
  error?: string;
}> {
  try {
    const swarmId = (formData.get("swarmId") as string) || crypto.randomUUID();
    const agentRole = (formData.get("agentRole") as SingularityAgentRole) || "ScriptWriterAgent";
    const payloadRaw = (formData.get("payload") as string) || "{}";

    let payload: Record<string, any> = {};
    try {
      payload = JSON.parse(payloadRaw);
    } catch {
      payload = { prompt: payloadRaw };
    }

    const { data, error } = await dispatchSingularityTask({
      swarmId,
      agentRole,
      payload,
    });

    if (error || !data) {
      return { success: false, error: error?.message || "Task dispatch failed" };
    }

    return { success: true, taskId: data.id };
  } catch (err: any) {
    return { success: false, error: err.message || "Internal server error" };
  }
}

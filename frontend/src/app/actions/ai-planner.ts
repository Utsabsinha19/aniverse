"use server";

import { revalidateTag } from "next/cache";
import { createClient } from "@/core/clients/supabase-server";

/**
 * Blueprint 3 (V10): Next.js 14 Server Action for Autonomous Watch Planner
 * Enqueues a weekly watch planner job in public.ai_agent_jobs
 */
export async function triggerWeeklyWatchPlanner() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  // Enqueue job in public.ai_agent_jobs
  const { data: job, error } = await supabase
    .from("ai_agent_jobs")
    .insert({
      user_id: user.id,
      job_type: "WEEKLY_WATCH_PLANNER",
      status: "PENDING",
    })
    .select()
    .single();

  if (error) throw error;

  try {
    revalidateTag(`ai-agent-jobs-${user.id}`);
  } catch (err) {
    console.warn("[actions/ai-planner] Cache revalidation warning:", err);
  }

  return { success: true, jobId: job.id };
}

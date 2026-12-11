"use server";

import { createClient } from "@/lib/supabase/server";
import {
  generateCognitiveSyncVector,
  syncOmnipresentMindGrid,
  aggregateCollectiveFanConsciousness,
  OmnipresentMindGrid,
  CollectiveFanConsciousness,
} from "@/core/clients/consciousness-grid";

export async function syncConsciousnessGridAction(
  sessionId: string,
  latencyMs: number = 0.85
): Promise<{
  success: boolean;
  grid?: OmnipresentMindGrid;
  collective?: CollectiveFanConsciousness;
  error?: string;
}> {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { success: false, error: "Unauthorized" };
    if (!sessionId) return { success: false, error: "Session ID is required" };

    const syncVector = generateCognitiveSyncVector("anime_premiere_climax", 0.96);

    const { data, error } = await syncOmnipresentMindGrid({
      sessionId,
      userId: user.id,
      syncVector,
      latencyMs,
    });

    if (error || !data) {
      return { success: false, error: error?.message || "Failed to sync consciousness grid" };
    }

    const collective = aggregateCollectiveFanConsciousness({
      activeWatchers: 14280,
      averageFocus: 0.94,
      emotionalSurge: 0.98,
    });

    return {
      success: true,
      grid: data,
      collective,
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to sync consciousness grid" };
  }
}

export async function fetchCollectiveConsciousnessAction(): Promise<{
  success: boolean;
  collective?: CollectiveFanConsciousness;
  error?: string;
}> {
  try {
    const collective = aggregateCollectiveFanConsciousness({
      activeWatchers: 28500,
      averageFocus: 0.91,
      emotionalSurge: 0.95,
    });
    return { success: true, collective };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to fetch collective consciousness" };
  }
}

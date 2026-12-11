"use server";

import { revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  decodeNeuralThoughtIntent,
  createTelepathySession,
  fetchUserTelepathySessions,
  SyntheticTelepathySession,
  DecodedThoughtResult,
} from "@/core/clients/telepathy-loop";

export async function recordTelepathySessionAction(
  formData: FormData
): Promise<{
  success: boolean;
  session?: SyntheticTelepathySession;
  decoded?: DecodedThoughtResult;
  autoDispatched?: boolean;
  error?: string;
}> {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { success: false, error: "Unauthorized" };

    const alphaHz = parseFloat((formData.get("alphaHz") as string) || "10.5");
    const betaHz = parseFloat((formData.get("betaHz") as string) || "18.0");
    const gammaHz = parseFloat((formData.get("gammaHz") as string) || "42.0");
    const snr = parseFloat((formData.get("signalToNoiseRatio") as string) || "0.95");

    const decoded = decodeNeuralThoughtIntent({
      alphaHz,
      betaHz,
      gammaHz,
      signalToNoiseRatio: snr,
    });

    const { data, error } = await createTelepathySession({
      userId: user.id,
      thoughtIntentSummary: decoded.thoughtIntentSummary,
      cognitiveClarityScore: decoded.cognitiveClarityScore,
      decodedVisualPrompt: decoded.decodedVisualPrompt,
    });

    if (error || !data) {
      return { success: false, error: error?.message || "Failed to record telepathy session" };
    }

    try {
      revalidateTag(`telepathy-sessions-${user.id}`);
    } catch {
      // Safe fallback
    }

    return {
      success: true,
      session: data,
      decoded,
      autoDispatched: decoded.autoDispatchEligible,
    };
  } catch (err: any) {
    return { success: false, error: err.message || "Telepathy recording failed" };
  }
}

export async function fetchUserTelepathySessionsAction(): Promise<{
  success: boolean;
  sessions?: SyntheticTelepathySession[];
  error?: string;
}> {
  try {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return { success: false, error: "Unauthorized" };

    const { data, error } = await fetchUserTelepathySessions(user.id);
    if (error) return { success: false, error: error.message };

    return { success: true, sessions: data || [] };
  } catch (err: any) {
    return { success: false, error: err.message || "Failed to fetch telepathy sessions" };
  }
}

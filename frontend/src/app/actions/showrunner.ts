"use server";

import { revalidateTag } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  aggregateCommunityFeedback,
  createShowrunnerSession,
  approveShowrunnerSession,
  getShowrunnerSessions,
  recordFeedbackSignal,
  type ShowrunnerSession,
  type BranchRecommendationType,
} from "@/core/clients/showrunner";

/**
 * Blueprint 2: Next.js 14 Server Action for AI Showrunner Plot Re-Branching
 */
export async function triggerShowrunnerRebranch(
  mangaId: string,
  chapterNumber: number
): Promise<{ success: boolean; session: ShowrunnerSession }> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  // Call database signal aggregator
  let signalData: any = null;
  const { data: signal, error: signalError } = await supabase.rpc(
    "aggregate_community_feedback_signals",
    {
      p_manga_id: mangaId,
      p_chapter_number: chapterNumber,
    }
  );

  if (signalError) {
    // Graceful fallback to client calculation
    const fallback = await aggregateCommunityFeedback(mangaId, chapterNumber);
    signalData = [fallback];
  } else {
    signalData = signal;
  }

  const recommendation: BranchRecommendationType =
    signalData?.[0]?.branch_recommendation || "CONTINUE_CANON_LINE";
  const avgSentiment = Number(signalData?.[0]?.avg_sentiment || 3.5);
  const topCharacter = signalData?.[0]?.top_requested_character || "Protagonist";

  // Record Showrunner session
  const { data: session, error: sessionError } = await supabase
    .from("showrunner_sessions")
    .insert({
      manga_id: mangaId,
      proposed_branch_title: `AI Revision based on: ${recommendation}`,
      script_revisions: {
        recommendation,
        avg_sentiment: avgSentiment,
        top_character: topCharacter,
      },
      approved_by_author: false,
    })
    .select()
    .single();

  let finalSession: ShowrunnerSession;

  if (sessionError || !session) {
    finalSession = await createShowrunnerSession({
      mangaId,
      proposedBranchTitle: `AI Revision based on: ${recommendation}`,
      scriptRevisions: {
        recommendation,
        avg_sentiment: avgSentiment,
        top_character: topCharacter,
      },
    });
  } else {
    finalSession = session as ShowrunnerSession;
  }

  try {
    revalidateTag(`manga-showrunner-${mangaId}`);
  } catch {
    // Revalidation tag warning
  }

  return { success: true, session: finalSession };
}

/**
 * Approves an AI-proposed showrunner plot branch.
 */
export async function approveShowrunnerSessionAction(
  sessionId: string,
  mangaId?: string
): Promise<{ success: boolean; session: ShowrunnerSession | null }> {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("Unauthorized");

  const session = await approveShowrunnerSession(sessionId);

  if (mangaId) {
    try {
      revalidateTag(`manga-showrunner-${mangaId}`);
    } catch {
      // Ignore
    }
  }

  return { success: true, session };
}

/**
 * Records community feedback signal from reader activity or poll.
 */
export async function submitCommunityFeedbackSignalAction(params: {
  mangaId: string;
  chapterNumber: number;
  sentimentScore: number;
  topCharacter: string;
}): Promise<{ success: boolean; signal: any }> {
  const signal = await recordFeedbackSignal({
    mangaId: params.mangaId,
    chapterNumber: params.chapterNumber,
    sentimentScore: params.sentimentScore,
    characterPopularity: {
      top_character: params.topCharacter,
      votes: 1,
    },
  });

  return { success: true, signal };
}

/**
 * Gets showrunner sessions for author dashboard.
 */
export async function getShowrunnerSessionsAction(
  mangaId: string
): Promise<ShowrunnerSession[]> {
  return await getShowrunnerSessions(mangaId);
}

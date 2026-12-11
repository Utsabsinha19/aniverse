import { createClient } from "./supabase";

export type BranchRecommendationType =
  | "ACTION_ESCALATION_REQUIRED"
  | "CHARACTER_DEEP_DIVE"
  | "CONTINUE_CANON_LINE";

export interface CommunityFeedbackSignal {
  id?: string;
  manga_id: string;
  chapter_number: number;
  sentiment_score: number;
  character_popularity: {
    top_character: string;
    mentions?: number;
    votes?: number;
  };
  created_at?: string;
}

export interface ShowrunnerSession {
  id: string;
  manga_id: string;
  proposed_branch_title: string;
  script_revisions: {
    recommendation: BranchRecommendationType;
    avg_sentiment: number;
    top_character: string;
    narrative_notes?: string;
    key_scenes?: string[];
  };
  approved_by_author: boolean;
  created_at: string;
}

export interface AggregateFeedbackResult {
  avg_sentiment: number;
  top_requested_character: string;
  branch_recommendation: BranchRecommendationType;
}

// In-memory fallback state for resilience and test environments
const fallbackSessions: ShowrunnerSession[] = [];
const fallbackSignals: CommunityFeedbackSignal[] = [];

/**
 * Aggregates community feedback signals via RPC or calculation fallback.
 */
export async function aggregateCommunityFeedback(
  mangaId: string,
  chapterNumber: number
): Promise<AggregateFeedbackResult> {
  const supabase = createClient();

  if (supabase) {
    try {
      const { data, error } = await supabase.rpc(
        "aggregate_community_feedback_signals",
        {
          p_manga_id: mangaId,
          p_chapter_number: chapterNumber,
        }
      );

      if (!error && Array.isArray(data) && data.length > 0) {
        return {
          avg_sentiment: Number(data[0].avg_sentiment) || 0,
          top_requested_character: data[0].top_requested_character || "Protagonist",
          branch_recommendation:
            (data[0].branch_recommendation as BranchRecommendationType) ||
            "CONTINUE_CANON_LINE",
        };
      }
    } catch {
      // Fall through to deterministic fallback
    }
  }

  // Fallback calculation from local/in-memory signals
  const matching = fallbackSignals.filter(
    (s) => s.manga_id === mangaId && s.chapter_number === chapterNumber
  );

  if (matching.length === 0) {
    return {
      avg_sentiment: 3.5,
      top_requested_character: "Ren Amamiya",
      branch_recommendation: "CONTINUE_CANON_LINE",
    };
  }

  const avg =
    matching.reduce((acc, curr) => acc + curr.sentiment_score, 0) /
    matching.length;

  const charCounts: Record<string, number> = {};
  matching.forEach((s) => {
    const c = s.character_popularity?.top_character || "Protagonist";
    charCounts[c] = (charCounts[c] || 0) + 1;
  });

  const sortedChars = Object.entries(charCounts).sort((a, b) => b[1] - a[1]);
  const topChar = sortedChars[0]?.[0] || "Protagonist";

  let rec: BranchRecommendationType = "CONTINUE_CANON_LINE";
  if (avg < 2.5) rec = "ACTION_ESCALATION_REQUIRED";
  else if (avg > 4.2) rec = "CHARACTER_DEEP_DIVE";

  return {
    avg_sentiment: Number(avg.toFixed(2)),
    top_requested_character: topChar,
    branch_recommendation: rec,
  };
}

/**
 * Ingests a new community feedback signal into public.community_feedback_signals
 */
export async function recordFeedbackSignal(params: {
  mangaId: string;
  chapterNumber: number;
  sentimentScore: number;
  characterPopularity: { top_character: string; mentions?: number; votes?: number };
}): Promise<CommunityFeedbackSignal> {
  const supabase = createClient();

  const record: CommunityFeedbackSignal = {
    manga_id: params.mangaId,
    chapter_number: params.chapterNumber,
    sentiment_score: params.sentimentScore,
    character_popularity: params.characterPopularity,
    created_at: new Date().toISOString(),
  };

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("community_feedback_signals")
        .insert(record)
        .select()
        .single();

      if (!error && data) {
        return data as CommunityFeedbackSignal;
      }
    } catch {
      // Fall through to memory
    }
  }

  const localRecord = {
    ...record,
    id: `sig-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  };
  fallbackSignals.push(localRecord);
  return localRecord;
}

/**
 * Creates an autonomous AI showrunner session proposing a plot re-branch.
 */
export async function createShowrunnerSession(params: {
  mangaId: string;
  proposedBranchTitle: string;
  scriptRevisions: {
    recommendation: BranchRecommendationType;
    avg_sentiment: number;
    top_character: string;
    narrative_notes?: string;
    key_scenes?: string[];
  };
}): Promise<ShowrunnerSession> {
  const supabase = createClient();

  const sessionData = {
    manga_id: params.mangaId,
    proposed_branch_title: params.proposedBranchTitle,
    script_revisions: params.scriptRevisions,
    approved_by_author: false,
    created_at: new Date().toISOString(),
  };

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("showrunner_sessions")
        .insert(sessionData)
        .select()
        .single();

      if (!error && data) {
        return data as ShowrunnerSession;
      }
    } catch {
      // Fall through to memory
    }
  }

  const localSession: ShowrunnerSession = {
    ...sessionData,
    id: `ses-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  };
  fallbackSessions.push(localSession);
  return localSession;
}

/**
 * Human-in-the-loop: Approves an AI-proposed showrunner plot branch.
 */
export async function approveShowrunnerSession(
  sessionId: string
): Promise<ShowrunnerSession | null> {
  const supabase = createClient();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("showrunner_sessions")
        .update({ approved_by_author: true })
        .eq("id", sessionId)
        .select()
        .single();

      if (!error && data) {
        return data as ShowrunnerSession;
      }
    } catch {
      // Fall through
    }
  }

  const local = fallbackSessions.find((s) => s.id === sessionId);
  if (local) {
    local.approved_by_author = true;
    return local;
  }

  return null;
}

/**
 * Fetches showrunner sessions for a specific manga project.
 */
export async function getShowrunnerSessions(
  mangaId: string
): Promise<ShowrunnerSession[]> {
  const supabase = createClient();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("showrunner_sessions")
        .select("*")
        .eq("manga_id", mangaId)
        .order("created_at", { ascending: false });

      if (!error && data) {
        return data as ShowrunnerSession[];
      }
    } catch {
      // Fall through
    }
  }

  return fallbackSessions.filter((s) => s.manga_id === mangaId);
}

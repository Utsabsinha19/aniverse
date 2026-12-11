import { createClient } from './supabase'

export type ModerationContentType = 'COMMENT' | 'REVIEW' | 'GUILD_MESSAGE' | 'MANGA_PANEL' | 'VIDEO_FRAME'
export type ModerationAction = 'AUTO_FLAGGED' | 'BLOCKED' | 'WARNED' | 'APPROVED'

export interface ModerationLog {
  id: string
  content_type: ModerationContentType
  target_id: string
  flagged_by: string
  reason: string
  toxicity_score: number
  action_taken: ModerationAction
  created_at: string
}

export interface ContentSafetyEvaluation {
  isSafe: boolean
  toxicityScore: number
  actionTaken: ModerationAction
  reputationDelta: number
  reason: string
  flaggedKeywords: string[]
  detectedSpoilers?: string[]
}

// Curated seed logs for Admin / Inspector view
export const SEED_MODERATION_LOGS: ModerationLog[] = [
  {
    id: 'mod-log-01',
    content_type: 'COMMENT',
    target_id: 'comm-spoiler-99',
    flagged_by: 'ANIGUARD_AI',
    reason: 'Unmarked major plot spoiler detected in episode 12 discussion.',
    toxicity_score: 0.15,
    action_taken: 'AUTO_FLAGGED',
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'mod-log-02',
    content_type: 'GUILD_MESSAGE',
    target_id: 'msg-toxic-44',
    flagged_by: 'ANIGUARD_AI',
    reason: 'Severe harassment and hate speech in public guild channel.',
    toxicity_score: 0.92,
    action_taken: 'BLOCKED',
    created_at: new Date(Date.now() - 3600000 * 5).toISOString(),
  },
  {
    id: 'mod-log-03',
    content_type: 'MANGA_PANEL',
    target_id: 'panel-viol-12',
    flagged_by: 'ANIGUARD_AI',
    reason: 'Excessive explicit violence beyond SEINEN_DARK rating guidelines.',
    toxicity_score: 0.74,
    action_taken: 'WARNED',
    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
  },
]

const inMemoryLogs: ModerationLog[] = [...SEED_MODERATION_LOGS]
const userReputations: Map<string, number> = new Map([
  ['usr-demo-01', 98],
  ['usr-spammer-99', 42],
])

/**
 * Lightweight heuristic & multi-modal safety evaluation engine (AniGuard AI).
 */
export function evaluateContentSafety(
  contentType: ModerationContentType,
  content: string,
  extraMetadata?: { hasSpoilerFlag?: boolean; currentEpisode?: number }
): ContentSafetyEvaluation {
  const normalized = content.toLowerCase()
  const severeToxicKeywords = ['die idiot', 'kys', 'hate speech', 'scam', 'doxx', 'kill yourself']
  const mildToxicKeywords = ['stupid', 'trash anime', 'garbage studio', 'loser', 'sucks', 'crap']
  const spoilerKeywords = ['dies in the end', 'is actually the villain', 'true identity is', 'betrays everyone', 'sacrifices himself', 'plot twist']

  let toxicityScore = 0.05
  const flaggedKeywords: string[] = []
  const detectedSpoilers: string[] = []

  // 1. Toxicity detection
  for (const word of severeToxicKeywords) {
    if (normalized.includes(word)) {
      toxicityScore += 0.8
      flaggedKeywords.push(word)
    }
  }

  for (const word of mildToxicKeywords) {
    if (normalized.includes(word)) {
      toxicityScore += 0.25
      flaggedKeywords.push(word)
    }
  }

  // 2. Spoiler detection
  for (const spoiler of spoilerKeywords) {
    if (normalized.includes(spoiler)) {
      detectedSpoilers.push(spoiler)
    }
  }

  toxicityScore = Math.min(0.99, Math.round(toxicityScore * 100) / 100)

  // 3. Action determination
  let actionTaken: ModerationAction = 'APPROVED'
  let reputationDelta = 1
  let reason = 'Content evaluated as safe and community compliant.'

  if (toxicityScore >= 0.75) {
    actionTaken = 'BLOCKED'
    reputationDelta = -15
    reason = `Severe toxicity detected: flagged keywords (${flaggedKeywords.join(', ')}).`
  } else if (toxicityScore >= 0.4) {
    actionTaken = 'WARNED'
    reputationDelta = -5
    reason = `Mild hostility detected: flagged keywords (${flaggedKeywords.join(', ')}).`
  } else if (detectedSpoilers.length > 0 && !extraMetadata?.hasSpoilerFlag) {
    actionTaken = 'AUTO_FLAGGED'
    reputationDelta = -2
    reason = `Unmarked spoiler phrases detected without spoiler tag: (${detectedSpoilers.join(', ')}).`
  }

  const isSafe = actionTaken === 'APPROVED'

  return {
    isSafe,
    toxicityScore,
    actionTaken,
    reputationDelta,
    reason,
    flaggedKeywords,
    detectedSpoilers,
  }
}

/**
 * Record moderation event in Supabase and in-memory cache.
 */
export async function recordModerationLog(
  contentType: ModerationContentType,
  targetId: string,
  reason: string,
  toxicityScore: number,
  actionTaken: ModerationAction
): Promise<ModerationLog> {
  const newLog: ModerationLog = {
    id: `mod-log-${Date.now()}`,
    content_type: contentType,
    target_id: targetId,
    flagged_by: 'ANIGUARD_AI',
    reason,
    toxicity_score: toxicityScore,
    action_taken: actionTaken,
    created_at: new Date().toISOString(),
  }

  inMemoryLogs.unshift(newLog)

  try {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('moderation_logs')
      .insert({
        content_type: contentType,
        target_id: targetId,
        flagged_by: 'ANIGUARD_AI',
        reason,
        toxicity_score: toxicityScore,
        action_taken: actionTaken,
      })
      .select()
      .single()

    if (!error && data) {
      return data as ModerationLog
    }
  } catch {
    // fallback
  }

  return newLog
}

/**
 * Fetch moderation logs for moderators & admins.
 */
export async function getModerationLogs(limit = 20): Promise<ModerationLog[]> {
  try {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('moderation_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(limit)

    if (error || !data || data.length === 0) {
      return inMemoryLogs.slice(0, limit)
    }

    return data as ModerationLog[]
  } catch {
    return inMemoryLogs.slice(0, limit)
  }
}

/**
 * Resolve an appeal on a moderation log.
 */
export async function resolveModerationAppeal(
  logId: string,
  newAction: ModerationAction
): Promise<ModerationLog | null> {
  const log = inMemoryLogs.find(l => l.id === logId)
  if (log) {
    log.action_taken = newAction
  }

  try {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('moderation_logs')
      .update({ action_taken: newAction })
      .eq('id', logId)
      .select()
      .single()

    if (!error && data) {
      return data as ModerationLog
    }
  } catch {
    // fallback
  }

  return log || null
}

/**
 * Get user reputation score.
 */
export async function getUserReputation(userId: string): Promise<number> {
  try {
    const supabase = createClient()
    const { data, error } = await supabase
      .from('profiles')
      .select('reputation_score')
      .eq('id', userId)
      .single()

    if (!error && data?.reputation_score !== undefined) {
      return data.reputation_score
    }
  } catch {
    // fallback
  }

  return userReputations.get(userId) ?? 100
}

/**
 * Adjust user reputation score.
 */
export async function adjustUserReputation(userId: string, delta: number): Promise<number> {
  const current = await getUserReputation(userId)
  const updated = Math.max(0, Math.min(100, current + delta))
  userReputations.set(userId, updated)

  try {
    const supabase = createClient()
    await supabase.rpc('adjust_reputation_score', {
      p_user_id: userId,
      p_delta: delta,
    })
  } catch {
    // fallback
  }

  return updated
}

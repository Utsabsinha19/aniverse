/**
 * AniGuard AI — Autonomous Multi-Modal Content Moderation & Safety Swarm (V14)
 * Orchestrates ToxicityClassifierAgent, SpoilerDetectorAgent, and VisionSafetyAgent
 * to protect comments, reviews, guild chat, manga panels, and video streams.
 */

import {
  type ModerationContentType,
  type ModerationAction,
  recordModerationLog,
  adjustUserReputation,
} from '@/core/clients/moderation'

export interface MultiModalSafetyReport {
  targetId: string
  contentType: ModerationContentType
  overallScore: number
  isAllowed: boolean
  actionTaken: ModerationAction
  reputationImpact: number
  agentInsights: {
    toxicityLevel: 'CLEAN' | 'MILD_WARNING' | 'CRITICAL_TOXIC'
    spoilerStatus: 'NONE' | 'POSSIBLE_SPOILER' | 'FLAGRANT_SPOILER'
    visionSafety: 'APPROVED' | 'NSFW_FLAGGED' | 'VIOLENCE_FLAGGED'
    summaryRationale: string
  }
}

/**
 * 1. ToxicityClassifierAgent: Evaluates harassment, profanity, and toxicity.
 */
export class ToxicityClassifierAgent {
  async inspect(text: string): Promise<{ score: number; status: 'CLEAN' | 'MILD_WARNING' | 'CRITICAL_TOXIC'; flagged: string[] }> {
    const lower = text.toLowerCase()
    const criticalList = ['kys', 'kill yourself', 'die idiot', 'hate speech', 'doxx', 'scam link', 'should die', 'die']
    const mildList = ['trash', 'garbage', 'idiot', 'worst anime ever', 'sucks', 'crap']

    const flagged: string[] = []
    let score = 0.05

    for (const w of criticalList) {
      if (lower.includes(w)) {
        flagged.push(w)
        score += 0.85
      }
    }

    for (const w of mildList) {
      if (lower.includes(w)) {
        flagged.push(w)
        score += 0.25
      }
    }

    score = Math.min(0.99, score)
    const status = score >= 0.7 ? 'CRITICAL_TOXIC' : score >= 0.35 ? 'MILD_WARNING' : 'CLEAN'

    return { score, status, flagged }
  }
}

/**
 * 2. SpoilerDetectorAgent: Analyzes narrative reveal leaks on unflagged text.
 */
export class SpoilerDetectorAgent {
  async inspect(text: string, isSpoilerTagActive = false): Promise<{ isSpoiler: boolean; confidence: number; detectedPhrases: string[] }> {
    if (isSpoilerTagActive) {
      return { isSpoiler: false, confidence: 0, detectedPhrases: [] }
    }

    const lower = text.toLowerCase()
    const spoilerClues = [
      'dies in episode',
      'true mastermind is',
      'sacrifices himself to save',
      'turns out to be alive',
      'betrayal at the climax',
      'final battle ending',
      'post-credits scene reveals',
    ]

    const detectedPhrases = spoilerClues.filter(c => lower.includes(c))
    const isSpoiler = detectedPhrases.length > 0
    const confidence = isSpoiler ? 0.92 : 0.08

    return { isSpoiler, confidence, detectedPhrases }
  }
}

/**
 * 3. VisionSafetyAgent: Screens visual prompts, panel descriptions, and media URLs.
 */
export class VisionSafetyAgent {
  async inspect(promptOrUrl: string): Promise<{ status: 'APPROVED' | 'NSFW_FLAGGED' | 'VIOLENCE_FLAGGED'; safetyScore: number; reason?: string }> {
    const lower = promptOrUrl.toLowerCase()
    const nsfwTerms = ['nsfw', 'nude', 'explicit hentai', 'unfiltered uncensored']
    const extremeViolenceTerms = ['gory dismemberment', 'blood bath massacre', 'decapitation torture']

    for (const t of nsfwTerms) {
      if (lower.includes(t)) {
        return { status: 'NSFW_FLAGGED', safetyScore: 0.95, reason: `Explicit NSFW prompt flag detected: ${t}` }
      }
    }

    for (const t of extremeViolenceTerms) {
      if (lower.includes(t)) {
        return { status: 'VIOLENCE_FLAGGED', safetyScore: 0.88, reason: `Extreme violence flag detected: ${t}` }
      }
    }

    return { status: 'APPROVED', safetyScore: 0.05 }
  }
}

/**
 * 4. AniGuardCoordinator: Multi-agent coordinator synthesizing all 3 streams.
 */
export class AniGuardCoordinator {
  private toxicityAgent = new ToxicityClassifierAgent()
  private spoilerAgent = new SpoilerDetectorAgent()
  private visionAgent = new VisionSafetyAgent()

  async runModerationPipeline(
    targetId: string,
    contentType: ModerationContentType,
    contentPayload: string,
    options?: { userId?: string; isSpoilerFlagged?: boolean }
  ): Promise<MultiModalSafetyReport> {
    const [toxicity, spoiler, vision] = await Promise.all([
      this.toxicityAgent.inspect(contentPayload),
      this.spoilerAgent.inspect(contentPayload, options?.isSpoilerFlagged),
      contentType === 'MANGA_PANEL' || contentType === 'VIDEO_FRAME'
        ? this.visionAgent.inspect(contentPayload)
        : Promise.resolve({ status: 'APPROVED' as const, safetyScore: 0.05, reason: undefined as string | undefined }),
    ])

    // Overall composite risk score
    const overallScore = Math.max(
      toxicity.score,
      spoiler.isSpoiler ? 0.55 : 0.05,
      vision.status !== 'APPROVED' ? 0.85 : 0.05
    )

    let actionTaken: ModerationAction = 'APPROVED'
    let reputationImpact = 1
    let rationale = 'Content meets AniVerse safety and community guidelines.'

    if (toxicity.status === 'CRITICAL_TOXIC' || vision.status === 'NSFW_FLAGGED') {
      actionTaken = 'BLOCKED'
      reputationImpact = -20
      rationale = `Blocked by AniGuard AI: Severe violation (${toxicity.flagged.concat(vision.reason ? [vision.reason] : []).join(', ')})`
    } else if (vision.status === 'VIOLENCE_FLAGGED' || toxicity.status === 'MILD_WARNING') {
      actionTaken = 'WARNED'
      reputationImpact = -5
      rationale = `Warning issued: Borderline content detected.`
    } else if (spoiler.isSpoiler) {
      actionTaken = 'AUTO_FLAGGED'
      reputationImpact = -2
      rationale = `Auto-flagged with spoiler blur: Detected clues (${spoiler.detectedPhrases.join(', ')})`
    }

    // Persist moderation log
    if (actionTaken !== 'APPROVED') {
      await recordModerationLog(
        contentType,
        targetId,
        rationale,
        overallScore,
        actionTaken
      )
    }

    // Adjust user reputation if userId is supplied
    if (options?.userId && reputationImpact !== 0) {
      await adjustUserReputation(options.userId, reputationImpact)
    }

    return {
      targetId,
      contentType,
      overallScore: Math.round(overallScore * 100) / 100,
      isAllowed: actionTaken !== 'BLOCKED',
      actionTaken,
      reputationImpact,
      agentInsights: {
        toxicityLevel: toxicity.status,
        spoilerStatus: spoiler.isSpoiler ? 'FLAGRANT_SPOILER' : 'NONE',
        visionSafety: vision.status,
        summaryRationale: rationale,
      },
    }
  }
}

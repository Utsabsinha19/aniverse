import { describe, expect, it } from 'vitest'
import {
  AniGuardCoordinator,
  ToxicityClassifierAgent,
  SpoilerDetectorAgent,
  VisionSafetyAgent,
} from './aniguard-agent'

describe('AniGuard AI Multi-Modal Moderation Swarm (V14)', () => {
  it('ToxicityClassifierAgent flags profanity and abusive speech', async () => {
    const agent = new ToxicityClassifierAgent()
    const clean = await agent.inspect('I loved the soundtrack of this episode!')
    expect(clean.status).toBe('CLEAN')
    expect(clean.score).toBeLessThan(0.3)

    const toxic = await agent.inspect('This show is garbage and you should kys')
    expect(toxic.status).toBe('CRITICAL_TOXIC')
    expect(toxic.score).toBeGreaterThanOrEqual(0.7)
    expect(toxic.flagged).toContain('kys')
  })

  it('SpoilerDetectorAgent detects unflagged major reveals', async () => {
    const agent = new SpoilerDetectorAgent()
    const spoiler = await agent.inspect('The character sacrifices himself to save the city')
    expect(spoiler.isSpoiler).toBe(true)
    expect(spoiler.confidence).toBeGreaterThan(0.8)

    // Tagged spoiler is excused
    const flagged = await agent.inspect('The character sacrifices himself to save the city', true)
    expect(flagged.isSpoiler).toBe(false)
  })

  it('VisionSafetyAgent blocks explicit NSFW and extreme gore descriptions', async () => {
    const agent = new VisionSafetyAgent()
    const clean = await agent.inspect('cyberpunk samurai in neon rain holding a katana')
    expect(clean.status).toBe('APPROVED')

    const nsfw = await agent.inspect('explicit hentai uncensored panel')
    expect(nsfw.status).toBe('NSFW_FLAGGED')

    const gore = await agent.inspect('gory dismemberment with torture')
    expect(gore.status).toBe('VIOLENCE_FLAGGED')
  })

  it('AniGuardCoordinator synthesizes sub-agents into a unified safety verdict', async () => {
    const coordinator = new AniGuardCoordinator()

    // 1. Safe text
    const safeReport = await coordinator.runModerationPipeline(
      'target-01',
      'COMMENT',
      'One of the best directed anime of the season.'
    )
    expect(safeReport.isAllowed).toBe(true)
    expect(safeReport.actionTaken).toBe('APPROVED')
    expect(safeReport.reputationImpact).toBeGreaterThanOrEqual(1)

    // 2. Toxic text
    const toxicReport = await coordinator.runModerationPipeline(
      'target-02',
      'GUILD_MESSAGE',
      'You are a complete idiot and should die'
    )
    expect(toxicReport.isAllowed).toBe(false)
    expect(toxicReport.actionTaken).toBe('BLOCKED')
    expect(toxicReport.reputationImpact).toBeLessThanOrEqual(-15)

    // 3. Manga panel NSFW check
    const mangaReport = await coordinator.runModerationPipeline(
      'target-03',
      'MANGA_PANEL',
      'explicit hentai scene between characters'
    )
    expect(mangaReport.isAllowed).toBe(false)
    expect(mangaReport.actionTaken).toBe('BLOCKED')
  })
})

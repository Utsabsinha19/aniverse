import { describe, expect, it, vi } from 'vitest'
import {
  evaluateContentSafety,
  recordModerationLog,
  getModerationLogs,
  resolveModerationAppeal,
  getUserReputation,
  adjustUserReputation,
} from './moderation'

vi.mock('./supabase', () => ({
  createClient: vi.fn().mockImplementation(() => ({
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        order: vi.fn().mockReturnValue({
          limit: vi.fn().mockResolvedValue({ data: [], error: null }),
        }),
        eq: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: { reputation_score: 95 }, error: null }),
        }),
      }),
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          single: vi.fn().mockResolvedValue({ data: null, error: null }),
        }),
      }),
      update: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: null, error: null }),
          }),
        }),
      }),
    }),
    rpc: vi.fn().mockResolvedValue({ data: 95, error: null }),
  })),
}))

describe('AniGuard Content Moderation Client & Reputation (V14)', () => {
  it('approves wholesome compliant comments', () => {
    const res = evaluateContentSafety('COMMENT', 'The animation in episode 10 was breathtaking!')
    expect(res.isSafe).toBe(true)
    expect(res.actionTaken).toBe('APPROVED')
    expect(res.toxicityScore).toBeLessThan(0.2)
    expect(res.reputationDelta).toBeGreaterThanOrEqual(1)
  })

  it('blocks severely toxic harassment and hate speech', () => {
    const res = evaluateContentSafety('GUILD_MESSAGE', 'You should kys and die idiot!')
    expect(res.isSafe).toBe(false)
    expect(res.actionTaken).toBe('BLOCKED')
    expect(res.toxicityScore).toBeGreaterThanOrEqual(0.75)
    expect(res.reputationDelta).toBeLessThanOrEqual(-15)
  })

  it('auto-flags unflagged major plot spoilers', () => {
    const res = evaluateContentSafety(
      'REVIEW',
      'The protagonist dies in the end and turns out to be the mastermind.',
      { hasSpoilerFlag: false }
    )
    expect(res.actionTaken).toBe('AUTO_FLAGGED')
    expect(res.detectedSpoilers?.length).toBeGreaterThan(0)
  })

  it('allows spoilers when spoiler flag is explicitly enabled by the user', () => {
    const res = evaluateContentSafety(
      'REVIEW',
      'The protagonist dies in the end and turns out to be the mastermind.',
      { hasSpoilerFlag: true }
    )
    expect(res.isSafe).toBe(true)
    expect(res.actionTaken).toBe('APPROVED')
  })

  it('records moderation logs and allows resolving appeals', async () => {
    const log = await recordModerationLog(
      'COMMENT',
      'comm-test-99',
      'Borderline aggressive language',
      0.45,
      'WARNED'
    )
    expect(log.target_id).toBe('comm-test-99')
    expect(log.action_taken).toBe('WARNED')

    const logs = await getModerationLogs(10)
    expect(logs.length).toBeGreaterThan(0)

    const resolved = await resolveModerationAppeal(log.id, 'APPROVED')
    expect(resolved?.action_taken).toBe('APPROVED')
  })

  it('tracks and adjusts user dynamic reputation scores within [0, 100]', async () => {
    const initial = await getUserReputation('usr-test-rep')
    expect(initial).toBeGreaterThanOrEqual(0)
    expect(initial).toBeLessThanOrEqual(100)

    const updated = await adjustUserReputation('usr-test-rep', -20)
    expect(updated).toBe(initial - 20)

    // Clamps to minimum 0
    const clampedZero = await adjustUserReputation('usr-test-rep', -200)
    expect(clampedZero).toBe(0)

    // Clamps to maximum 100
    const clampedHundred = await adjustUserReputation('usr-test-rep', 300)
    expect(clampedHundred).toBe(100)
  })
})

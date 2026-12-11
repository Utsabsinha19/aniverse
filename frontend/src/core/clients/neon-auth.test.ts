import { describe, expect, it } from 'vitest'
import {
  hashPassword,
  verifyPassword,
  neonSignUp,
  neonSignIn,
  neonSignOut,
  getNeonUserBySessionToken,
  getNeonProfile,
  updateNeonUserProfile,
  recordUserPageView,
  getUserPageViews,
  recordContentConsumption,
  getUserContentConsumptionHistory,
  updateUserPlanTier,
} from './neon-auth'

describe('Neon Auth & User Details Client', () => {
  it('hashes and verifies passwords securely using PBKDF2 salt', () => {
    const raw = 'NeonSecureP@ssword2026!'
    const hashed = hashPassword(raw)
    expect(hashed).toContain(':')
    expect(verifyPassword(raw, hashed)).toBe(true)
    expect(verifyPassword('WrongPassword', hashed)).toBe(false)
  })

  it('registers a new user and generates profile user details', async () => {
    const testEmail = `test_${Date.now()}@aniverse.neon`
    const res = await neonSignUp(testEmail, 'StrongPass123!', 'testpilot', 'Test Pilot')

    expect(res.success).toBe(true)
    expect(res.user).toBeDefined()
    expect(res.user?.email).toBe(testEmail)
    expect(res.profile).toBeDefined()
    expect(res.profile?.username).toBe('testpilot')
    expect(res.profile?.reputation_score).toBe(100)
    expect(res.sessionToken).toBeDefined()
  })

  it('rejects registration with invalid email or short password', async () => {
    const invalidEmail = await neonSignUp('invalid-email', 'ValidPass123!')
    expect(invalidEmail.success).toBe(false)
    expect(invalidEmail.error).toContain('valid email')

    const shortPass = await neonSignUp('valid@test.com', '123')
    expect(shortPass.success).toBe(false)
    expect(shortPass.error).toContain('6 characters')
  })

  it('signs in with valid credentials and authenticates session', async () => {
    // Demo user seeded in memory
    const res = await neonSignIn('demo@aniverse.com', 'DemoPassword123!')
    expect(res.success).toBe(true)
    expect(res.user?.email).toBe('demo@aniverse.com')
    expect(res.profile?.username).toBe('CyberPilot')
    expect(res.sessionToken).toBeDefined()

    // Validate session token retrieval
    const sessionData = await getNeonUserBySessionToken(res.sessionToken!)
    expect(sessionData).not.toBeNull()
    expect(sessionData?.user.email).toBe('demo@aniverse.com')
    expect(sessionData?.profile.username).toBe('CyberPilot')
  })

  it('rejects sign in with incorrect password', async () => {
    const res = await neonSignIn('demo@aniverse.com', 'IncorrectPassword!')
    expect(res.success).toBe(false)
    expect(res.error).toContain('Invalid email or password')
  })

  it('updates and retrieves user details in Neon database', async () => {
    const profile = await getNeonProfile('usr-neon-demo-01')
    expect(profile).not.toBeNull()

    const updated = await updateNeonUserProfile('usr-neon-demo-01', {
      display_name: 'Cyber Ronin Prime',
      bio: 'Upgraded Neon avatar profile description.',
    })

    expect(updated?.display_name).toBe('Cyber Ronin Prime')
    expect(updated?.bio).toBe('Upgraded Neon avatar profile description.')
  })

  it('invalidates session token on sign out', async () => {
    const res = await neonSignIn('demo@aniverse.com', 'DemoPassword123!')
    const token = res.sessionToken!

    const loggedOut = await neonSignOut(token)
    expect(loggedOut).toBe(true)

    const sessionData = await getNeonUserBySessionToken(token)
    expect(sessionData).toBeNull()
  })

  it('records user page viewing time and updates profile viewing duration in Neon', async () => {
    const pv = await recordUserPageView(
      'usr-neon-demo-01',
      '/app/anime/5114',
      'Fullmetal Alchemist: Brotherhood',
      120
    )
    expect(pv).toBeDefined()
    expect(pv.user_id).toBe('usr-neon-demo-01')
    expect(pv.page_url).toBe('/app/anime/5114')
    expect(pv.view_duration_seconds).toBe(120)

    const profile = await getNeonProfile('usr-neon-demo-01')
    expect(profile?.total_viewing_time_seconds).toBeGreaterThanOrEqual(120)

    const views = await getUserPageViews('usr-neon-demo-01', 5)
    expect(views.length).toBeGreaterThan(0)
    expect(views[0].page_url).toBe('/app/anime/5114')
  })

  it('records content consumption telemetry and retrieves history', async () => {
    const record = await recordContentConsumption('usr-neon-demo-01', {
      content_type: 'ANIME',
      content_id: 'mal-5114',
      content_title: 'Fullmetal Alchemist: Brotherhood',
      episode_or_chapter_number: 1,
      progress_seconds: 1440,
      total_duration_seconds: 1440,
      is_completed: true,
      metadata: { resolution: '1080p', audio: 'ja' },
    })

    expect(record).toBeDefined()
    expect(record.content_title).toBe('Fullmetal Alchemist: Brotherhood')
    expect(record.is_completed).toBe(true)
    expect(record.progress_seconds).toBe(1440)

    const history = await getUserContentConsumptionHistory('usr-neon-demo-01', 10)
    expect(history.length).toBeGreaterThan(0)
    const found = history.find((h) => h.content_id === 'mal-5114')
    expect(found).toBeDefined()
    expect(found?.content_type).toBe('ANIME')
  })

  it('updates user plan tier and unlocks plan benefits', async () => {
    const updated = await updateUserPlanTier('usr-neon-demo-01', 'KAIJU_ELITE')
    expect(updated).not.toBeNull()
    expect(updated?.plan_tier).toBe('KAIJU_ELITE')
    expect(updated?.plan_status).toBe('ACTIVE')

    const profile = await getNeonProfile('usr-neon-demo-01')
    expect(profile?.plan_tier).toBe('KAIJU_ELITE')
  })
})


import crypto from 'crypto'
import { neon } from '@neondatabase/serverless'

export const NEON_SESSION_COOKIE = 'aniverse_neon_session'

function getNeonAuthBaseUrl(): string | null {
  const url = process.env.NEON_AUTH_BASE_URL || process.env.NEXT_PUBLIC_NEON_AUTH_URL
  return url ? url.replace(/\/+$/, '') : null
}

function getAuthOrigin(): string {
  if (process.env.NEXT_PUBLIC_APP_URL) return process.env.NEXT_PUBLIC_APP_URL.replace(/\/+$/, '')
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`
  return 'http://localhost:3000'
}

/**
 * Mirrors sign-up into Neon Managed Auth (Better Auth) so users also appear
 * in the Neon Console Auth dashboard (`neon_auth`). Best-effort / non-blocking.
 */
async function syncUserToNeonManagedAuth(params: {
  email: string
  password: string
  name: string
}): Promise<void> {
  const baseUrl = getNeonAuthBaseUrl()
  if (!baseUrl) return

  try {
    await fetch(`${baseUrl}/sign-up/email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: getAuthOrigin(),
      },
      body: JSON.stringify({
        email: params.email,
        password: params.password,
        name: params.name,
      }),
    })
  } catch {
    // Non-fatal: local Neon Postgres users/profiles/sessions are already persisted
  }
}

async function verifyWithNeonManagedAuth(email: string, password: string): Promise<{ name?: string } | null> {
  const baseUrl = getNeonAuthBaseUrl()
  if (!baseUrl) return null

  try {
    const res = await fetch(`${baseUrl}/sign-in/email`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Origin: getAuthOrigin(),
      },
      body: JSON.stringify({ email, password }),
    })
    if (!res.ok) return null
    const data = await res.json().catch(() => null)
    return { name: data?.user?.name }
  } catch {
    return null
  }
}

export type UserPlanTier = 'FREE' | 'OTAKU_PRO' | 'KAIJU_ELITE' | 'STUDIO_CREATOR'
export type UserPlanStatus = 'ACTIVE' | 'TRIALING' | 'CANCELLED' | 'PAST_DUE'
export type ContentConsumptionType = 'ANIME' | 'MANGA' | 'SPATIAL_WORLD' | 'STUDIO_PROJECT'

export interface PlanTierConfig {
  id: UserPlanTier
  name: string
  priceMonthly: number
  badgeColor: string
  features: string[]
}

export const PLAN_TIERS: Record<UserPlanTier, PlanTierConfig> = {
  FREE: {
    id: 'FREE',
    name: 'Free Scout',
    priceMonthly: 0,
    badgeColor: '#3FE0D0', // cyan
    features: ['1080p Standard Anime Streaming', 'Public Manga Canvas', 'Community Guilds', '12 Panel Generations / day'],
  },
  OTAKU_PRO: {
    id: 'OTAKU_PRO',
    name: 'Otaku Pro',
    priceMonthly: 799,
    badgeColor: '#FF2A85', // neon pink
    features: ['4K HDR Anime Streaming', 'Zero Ads', 'Unlimited Manga Script & Panel Synthesis', '3D Metaverse VIP Convention Pass'],
  },
  KAIJU_ELITE: {
    id: 'KAIJU_ELITE',
    name: 'Kaiju Elite',
    priceMonthly: 1599,
    badgeColor: '#F59E0B', // amber
    features: ['4K 60FPS Video Rendering', 'Custom Spatial Guild Rooms', 'Real-time Voice Lip-Sync & Dubbing', 'Same-Day Simulcasts'],
  },
  STUDIO_CREATOR: {
    id: 'STUDIO_CREATOR',
    name: 'Studio Creator',
    priceMonthly: 3999,
    badgeColor: '#8B5CF6', // violet
    features: ['Commercial Distribution License', 'Dedicated Serverless GPU Priority Queue', 'Full AniMotion Animation Studio Suite', 'Multi-Character Voice Cloning'],
  },
}

export interface UserPageView {
  id: string
  user_id: string
  page_url: string
  page_title?: string | null
  view_duration_seconds: number
  started_at: string
  ended_at: string
}

export interface UserContentConsumption {
  id: string
  user_id: string
  content_type: ContentConsumptionType
  content_id: string
  content_title: string
  episode_or_chapter_number: number
  progress_seconds: number
  total_duration_seconds: number
  is_completed: boolean
  metadata?: Record<string, any>
  consumed_at: string
}

export interface NeonUser {
  id: string
  email: string
  email_verified?: boolean
  created_at: string
  updated_at: string
}

export interface NeonProfile {
  id: string
  username: string
  display_name: string | null
  avatar_url: string | null
  bio: string | null
  role: 'USER' | 'CREATOR' | 'MODERATOR' | 'ADMIN'
  reputation_score: number
  plan_tier: UserPlanTier
  plan_status: UserPlanStatus
  total_viewing_time_seconds: number
  created_at: string
  updated_at: string
}

export interface NeonAuthResult {
  success: boolean
  user?: NeonUser
  profile?: NeonProfile
  sessionToken?: string
  error?: string
}

// In-memory fallback for test environments or offline execution
const mockUsers: Map<string, { user: NeonUser; passwordHash: string; profile: NeonProfile }> = new Map([
  [
    'demo@aniverse.com',
    {
      user: {
        id: 'usr-neon-demo-01',
        email: 'demo@aniverse.com',
        email_verified: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      passwordHash: hashPassword('DemoPassword123!'),
      profile: {
        id: 'usr-neon-demo-01',
        username: 'CyberPilot',
        display_name: 'Neo Akiba Scout',
        avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
        bio: 'Anime explorer in Neon City.',
        role: 'USER',
        reputation_score: 100,
        plan_tier: 'FREE',
        plan_status: 'ACTIVE',
        total_viewing_time_seconds: 1420,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    },
  ],
])

const mockSessions: Map<string, { userId: string; expiresAt: Date }> = new Map([
  [
    'mock-neon-session-token-demo',
    {
      userId: 'usr-neon-demo-01',
      expiresAt: new Date(Date.now() + 30 * 86400000),
    },
  ],
])

const mockPageViews: UserPageView[] = []
const mockContentConsumptions: UserContentConsumption[] = []

/**
 * Secure password hashing using PBKDF2 with SHA-256 and unique salt.
 */
export function hashPassword(password: string, salt?: string): string {
  const generatedSalt = salt || crypto.randomBytes(16).toString('hex')
  const hash = crypto.pbkdf2Sync(password, generatedSalt, 1000, 64, 'sha256').toString('hex')
  return `${generatedSalt}:${hash}`
}

/**
 * Verifies plain password against stored salt:hash string.
 */
export function verifyPassword(password: string, combined: string): boolean {
  const [salt, storedHash] = combined.split(':')
  if (!salt || !storedHash) return false
  const computedHash = crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha256').toString('hex')
  return crypto.timingSafeEqual(Buffer.from(storedHash, 'hex'), Buffer.from(computedHash, 'hex'))
}

/**
 * Get Neon Serverless SQL Client.
 */
export function getNeonSql() {
  const url = process.env.NEON_DATABASE_URL || process.env.DATABASE_URL
  if (!url) return null
  return neon(url)
}

let neonTablesInitialized = false
async function ensureNeonAuthTables(sql: NonNullable<ReturnType<typeof getNeonSql>>): Promise<void> {
  if (neonTablesInitialized) return
  try {
    await sql`CREATE EXTENSION IF NOT EXISTS pgcrypto;`
    await sql`CREATE TABLE IF NOT EXISTS public.users (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, email_verified BOOLEAN DEFAULT FALSE, created_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ DEFAULT NOW());`
    await sql`CREATE TABLE IF NOT EXISTS public.profiles (id UUID PRIMARY KEY REFERENCES public.users(id) ON DELETE CASCADE, username TEXT UNIQUE NOT NULL, display_name TEXT, avatar_url TEXT, bio TEXT, role TEXT DEFAULT 'USER', reputation_score INTEGER DEFAULT 0, plan_tier TEXT DEFAULT 'FREE', plan_status TEXT DEFAULT 'ACTIVE', total_viewing_time_seconds INTEGER DEFAULT 0, created_at TIMESTAMPTZ DEFAULT NOW(), updated_at TIMESTAMPTZ DEFAULT NOW());`
    await sql`CREATE TABLE IF NOT EXISTS public.sessions (id UUID PRIMARY KEY DEFAULT gen_random_uuid(), user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE, token TEXT UNIQUE NOT NULL, expires_at TIMESTAMPTZ NOT NULL, created_at TIMESTAMPTZ DEFAULT NOW());`
    neonTablesInitialized = true
  } catch {
    // Non-fatal if tables already exist or role lacks DDL permissions
  }
}

/**
 * Register a new user and profile with Neon Auth.
 */
export async function neonSignUp(
  email: string,
  password: string,
  username?: string,
  displayName?: string,
  planTier: UserPlanTier = 'FREE'
): Promise<NeonAuthResult> {
  const normalizedEmail = email.trim().toLowerCase()

  if (!normalizedEmail || !normalizedEmail.includes('@')) {
    return { success: false, error: 'A valid email address is required.' }
  }

  if (!password || password.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters long.' }
  }

  const baseUsername = (username || normalizedEmail.split('@')[0]).replace(/[^a-zA-Z0-9_]/g, '')
  const finalUsername = baseUsername.length > 0 ? baseUsername : `user_${Date.now().toString().slice(-4)}`
  const finalDisplayName = displayName || finalUsername
  const passwordHash = hashPassword(password)
  const sessionToken = crypto.randomBytes(32).toString('hex')
  const expiresAt = new Date(Date.now() + 30 * 86400000)

  const sql = getNeonSql()

  if (sql) {
    try {
      await ensureNeonAuthTables(sql)
      // Check existing email
      const existing = await sql`SELECT id FROM public.users WHERE email = ${normalizedEmail} LIMIT 1;`
      if (existing.length > 0) {
        return { success: false, error: 'An account with this email already exists.' }
      }

      // Check existing username
      const existingUser = await sql`SELECT id FROM public.profiles WHERE username = ${finalUsername} LIMIT 1;`
      const uniqueUsername = existingUser.length > 0 ? `${finalUsername}_${Math.floor(Math.random() * 1000)}` : finalUsername

      // Insert User
      const [userRow] = await sql`
        INSERT INTO public.users (email, password_hash)
        VALUES (${normalizedEmail}, ${passwordHash})
        RETURNING id, email, created_at, updated_at;
      `

      // Insert Profile with plan and telemetry
      const [profileRow] = await sql`
        INSERT INTO public.profiles (id, username, display_name, role, reputation_score, plan_tier, plan_status, total_viewing_time_seconds)
        VALUES (${userRow.id}, ${uniqueUsername}, ${finalDisplayName}, 'USER', 100, ${planTier}, 'ACTIVE', 0)
        RETURNING id, username, display_name, avatar_url, bio, role, reputation_score, plan_tier, plan_status, total_viewing_time_seconds, created_at, updated_at;
      `

      // Insert Session
      await sql`
        INSERT INTO public.sessions (user_id, token, expires_at)
        VALUES (${userRow.id}, ${sessionToken}, ${expiresAt.toISOString()});
      `

      const user: NeonUser = {
        id: userRow.id,
        email: userRow.email,
        created_at: userRow.created_at,
        updated_at: userRow.updated_at,
      }

      const profile: NeonProfile = {
        id: profileRow.id,
        username: profileRow.username,
        display_name: profileRow.display_name,
        avatar_url: profileRow.avatar_url,
        bio: profileRow.bio,
        role: profileRow.role,
        reputation_score: profileRow.reputation_score,
        plan_tier: profileRow.plan_tier || 'FREE',
        plan_status: profileRow.plan_status || 'ACTIVE',
        total_viewing_time_seconds: Number(profileRow.total_viewing_time_seconds) || 0,
        created_at: profileRow.created_at,
        updated_at: profileRow.updated_at,
      }

      // Sync to Neon Managed Auth (Neon Console Auth tab)
      await syncUserToNeonManagedAuth({
        email: normalizedEmail,
        password,
        name: finalDisplayName,
      })

      return { success: true, user, profile, sessionToken }
    } catch (err: any) {
      return { success: false, error: err.message || 'Neon database registration failed.' }
    }
  }

  // In-memory fallback
  if (mockUsers.has(normalizedEmail)) {
    return { success: false, error: 'An account with this email already exists.' }
  }

  const userId = `usr-neon-${Date.now()}`
  const user: NeonUser = {
    id: userId,
    email: normalizedEmail,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }

  const profile: NeonProfile = {
    id: userId,
    username: finalUsername,
    display_name: finalDisplayName,
    avatar_url: null,
    bio: null,
    role: 'USER',
    reputation_score: 100,
    plan_tier: planTier,
    plan_status: 'ACTIVE',
    total_viewing_time_seconds: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }

  mockUsers.set(normalizedEmail, { user, passwordHash, profile })
  mockSessions.set(sessionToken, { userId, expiresAt })

  return { success: true, user, profile, sessionToken }
}

/**
 * Authenticate an existing user with Neon Auth.
 */
export async function neonSignIn(email: string, password: string): Promise<NeonAuthResult> {
  const normalizedEmail = email.trim().toLowerCase()
  const sql = getNeonSql()

  if (sql) {
    try {
      await ensureNeonAuthTables(sql)
      const users = await sql`
        SELECT id, email, password_hash, created_at, updated_at
        FROM public.users
        WHERE email = ${normalizedEmail}
        LIMIT 1;
      `

      if (users.length === 0) {
        // Check if user exists in Neon Managed Auth and auto-provision local profile
        const managedUser = await verifyWithNeonManagedAuth(normalizedEmail, password)
        if (!managedUser) {
          return { success: false, error: 'Invalid email or password.' }
        }
        return neonSignUp(normalizedEmail, password, undefined, managedUser.name || normalizedEmail.split('@')[0])
      }

      const userRow = users[0]
      const isValid = verifyPassword(password, userRow.password_hash)
      if (!isValid) {
        return { success: false, error: 'Invalid email or password.' }
      }

      // Fetch Profile
      const profiles = await sql`
        SELECT id, username, display_name, avatar_url, bio, role, reputation_score, plan_tier, plan_status, total_viewing_time_seconds, created_at, updated_at
        FROM public.profiles
        WHERE id = ${userRow.id}
        LIMIT 1;
      `

      const sessionToken = crypto.randomBytes(32).toString('hex')
      const expiresAt = new Date(Date.now() + 30 * 86400000)

      await sql`
        INSERT INTO public.sessions (user_id, token, expires_at)
        VALUES (${userRow.id}, ${sessionToken}, ${expiresAt.toISOString()});
      `

      const user: NeonUser = {
        id: userRow.id,
        email: userRow.email,
        created_at: userRow.created_at,
        updated_at: userRow.updated_at,
      }

      const profile: NeonProfile = profiles[0]
        ? {
            id: profiles[0].id,
            username: profiles[0].username,
            display_name: profiles[0].display_name,
            avatar_url: profiles[0].avatar_url,
            bio: profiles[0].bio,
            role: profiles[0].role || 'USER',
            reputation_score: profiles[0].reputation_score ?? 100,
            plan_tier: profiles[0].plan_tier || 'FREE',
            plan_status: profiles[0].plan_status || 'ACTIVE',
            total_viewing_time_seconds: Number(profiles[0].total_viewing_time_seconds) || 0,
            created_at: profiles[0].created_at,
            updated_at: profiles[0].updated_at,
          }
        : {
            id: userRow.id,
            username: userRow.email.split('@')[0],
            display_name: userRow.email.split('@')[0],
            avatar_url: null,
            bio: null,
            role: 'USER',
            reputation_score: 100,
            plan_tier: 'FREE',
            plan_status: 'ACTIVE',
            total_viewing_time_seconds: 0,
            created_at: userRow.created_at,
            updated_at: userRow.updated_at,
          }

      // Sync to Neon Managed Auth (Neon Console Auth tab)
      await syncUserToNeonManagedAuth({
        email: normalizedEmail,
        password,
        name: profile.display_name || profile.username,
      })

      return { success: true, user, profile, sessionToken }
    } catch (err: any) {
      return { success: false, error: err.message || 'Neon authentication query failed.' }
    }
  }

  // In-memory fallback
  const record = mockUsers.get(normalizedEmail)
  if (!record || !verifyPassword(password, record.passwordHash)) {
    return { success: false, error: 'Invalid email or password.' }
  }

  const sessionToken = crypto.randomBytes(32).toString('hex')
  const expiresAt = new Date(Date.now() + 30 * 86400000)
  mockSessions.set(sessionToken, { userId: record.user.id, expiresAt })

  return { success: true, user: record.user, profile: record.profile, sessionToken }
}

/**
 * Invalidate a session token in Neon Auth.
 */
export async function neonSignOut(sessionToken: string): Promise<boolean> {
  mockSessions.delete(sessionToken)
  const sql = getNeonSql()
  if (sql) {
    try {
      await sql`DELETE FROM public.sessions WHERE token = ${sessionToken};`
      return true
    } catch {
      return false
    }
  }
  return true
}

/**
 * Retrieve the current authenticated user and profile using the Neon session token.
 */
export async function getNeonUserBySessionToken(
  sessionToken: string
): Promise<{ user: NeonUser; profile: NeonProfile } | null> {
  if (!sessionToken) return null

  const sql = getNeonSql()

  if (sql) {
    try {
      const rows = await sql`
        SELECT
          u.id as user_id,
          u.email,
          u.created_at as user_created_at,
          u.updated_at as user_updated_at,
          p.username,
          p.display_name,
          p.avatar_url,
          p.bio,
          p.role,
          p.reputation_score,
          p.plan_tier,
          p.plan_status,
          p.total_viewing_time_seconds,
          p.created_at as profile_created_at,
          p.updated_at as profile_updated_at
        FROM public.sessions s
        JOIN public.users u ON s.user_id = u.id
        LEFT JOIN public.profiles p ON u.id = p.id
        WHERE s.token = ${sessionToken}
          AND s.expires_at > NOW()
        LIMIT 1;
      `

      if (rows.length === 0) return null

      const row = rows[0]
      const user: NeonUser = {
        id: row.user_id,
        email: row.email,
        created_at: row.user_created_at,
        updated_at: row.user_updated_at,
      }

      const profile: NeonProfile = {
        id: row.user_id,
        username: row.username || row.email.split('@')[0],
        display_name: row.display_name || row.username || row.email.split('@')[0],
        avatar_url: row.avatar_url,
        bio: row.bio,
        role: row.role || 'USER',
        reputation_score: row.reputation_score ?? 100,
        plan_tier: row.plan_tier || 'FREE',
        plan_status: row.plan_status || 'ACTIVE',
        total_viewing_time_seconds: Number(row.total_viewing_time_seconds) || 0,
        created_at: row.profile_created_at || row.user_created_at,
        updated_at: row.profile_updated_at || row.user_updated_at,
      }

      return { user, profile }
    } catch {
      return null
    }
  }

  // In-memory fallback
  const session = mockSessions.get(sessionToken)
  if (!session || session.expiresAt < new Date()) {
    return null
  }

  for (const record of mockUsers.values()) {
    if (record.user.id === session.userId) {
      return { user: record.user, profile: record.profile }
    }
  }

  return null
}

/**
 * Retrieve user profile details from Neon by user ID.
 */
export async function getNeonProfile(userId: string): Promise<NeonProfile | null> {
  const sql = getNeonSql()
  if (sql) {
    try {
      const rows = await sql`
        SELECT id, username, display_name, avatar_url, bio, role, reputation_score, plan_tier, plan_status, total_viewing_time_seconds, created_at, updated_at
        FROM public.profiles
        WHERE id = ${userId}
        LIMIT 1;
      `
      if (rows.length > 0) {
        const row = rows[0]
        return {
          id: row.id,
          username: row.username,
          display_name: row.display_name,
          avatar_url: row.avatar_url,
          bio: row.bio,
          role: row.role || 'USER',
          reputation_score: row.reputation_score ?? 100,
          plan_tier: row.plan_tier || 'FREE',
          plan_status: row.plan_status || 'ACTIVE',
          total_viewing_time_seconds: Number(row.total_viewing_time_seconds) || 0,
          created_at: row.created_at,
          updated_at: row.updated_at,
        }
      }
    } catch {
      // fallback
    }
  }

  for (const record of mockUsers.values()) {
    if (record.user.id === userId) {
      return record.profile
    }
  }

  return null
}

/**
 * Update user details in Neon database.
 */
export async function updateNeonUserProfile(
  userId: string,
  updates: {
    display_name?: string
    avatar_url?: string
    bio?: string
    reputation_score?: number
    plan_tier?: UserPlanTier
    plan_status?: UserPlanStatus
  }
): Promise<NeonProfile | null> {
  const sql = getNeonSql()

  if (sql) {
    try {
      const rows = await sql`
        UPDATE public.profiles
        SET
          display_name = COALESCE(${updates.display_name ?? null}, display_name),
          avatar_url = COALESCE(${updates.avatar_url ?? null}, avatar_url),
          bio = COALESCE(${updates.bio ?? null}, bio),
          reputation_score = COALESCE(${updates.reputation_score ?? null}, reputation_score),
          plan_tier = COALESCE(${updates.plan_tier ?? null}, plan_tier),
          plan_status = COALESCE(${updates.plan_status ?? null}, plan_status),
          updated_at = NOW()
        WHERE id = ${userId}
        RETURNING id, username, display_name, avatar_url, bio, role, reputation_score, plan_tier, plan_status, total_viewing_time_seconds, created_at, updated_at;
      `
      if (rows.length > 0) {
        const row = rows[0]
        return {
          id: row.id,
          username: row.username,
          display_name: row.display_name,
          avatar_url: row.avatar_url,
          bio: row.bio,
          role: row.role || 'USER',
          reputation_score: row.reputation_score ?? 100,
          plan_tier: row.plan_tier || 'FREE',
          plan_status: row.plan_status || 'ACTIVE',
          total_viewing_time_seconds: Number(row.total_viewing_time_seconds) || 0,
          created_at: row.created_at,
          updated_at: row.updated_at,
        }
      }
    } catch {
      // fallback
    }
  }

  for (const record of mockUsers.values()) {
    if (record.user.id === userId) {
      if (updates.display_name !== undefined) record.profile.display_name = updates.display_name
      if (updates.avatar_url !== undefined) record.profile.avatar_url = updates.avatar_url
      if (updates.bio !== undefined) record.profile.bio = updates.bio
      if (updates.reputation_score !== undefined) record.profile.reputation_score = updates.reputation_score
      if (updates.plan_tier !== undefined) record.profile.plan_tier = updates.plan_tier
      if (updates.plan_status !== undefined) record.profile.plan_status = updates.plan_status
      record.profile.updated_at = new Date().toISOString()
      return record.profile
    }
  }

  return null
}

/**
 * Update user subscription plan tier in Neon database.
 */
export async function updateUserPlanTier(
  userId: string,
  planTier: UserPlanTier
): Promise<NeonProfile | null> {
  return updateNeonUserProfile(userId, { plan_tier: planTier, plan_status: 'ACTIVE' })
}

/**
 * Record user page viewing time duration in Neon database.
 */
export async function recordUserPageView(
  userId: string,
  pageUrl: string,
  pageTitle?: string | null,
  durationSeconds = 1
): Promise<UserPageView> {
  const duration = Math.max(1, Math.round(durationSeconds))
  const startedAt = new Date(Date.now() - duration * 1000).toISOString()
  const endedAt = new Date().toISOString()

  const sql = getNeonSql()

  if (sql) {
    try {
      const [viewRow] = await sql`
        INSERT INTO public.user_page_views (user_id, page_url, page_title, view_duration_seconds, started_at, ended_at)
        VALUES (${userId}, ${pageUrl}, ${pageTitle ?? null}, ${duration}, ${startedAt}, ${endedAt})
        RETURNING id, user_id, page_url, page_title, view_duration_seconds, started_at, ended_at;
      `

      // Accumulate total viewing time in profile
      await sql`
        UPDATE public.profiles
        SET total_viewing_time_seconds = COALESCE(total_viewing_time_seconds, 0) + ${duration},
            updated_at = NOW()
        WHERE id = ${userId};
      `

      return {
        id: viewRow.id,
        user_id: viewRow.user_id,
        page_url: viewRow.page_url,
        page_title: viewRow.page_title,
        view_duration_seconds: viewRow.view_duration_seconds,
        started_at: viewRow.started_at,
        ended_at: viewRow.ended_at,
      }
    } catch {
      // fallback to mock
    }
  }

  const pv: UserPageView = {
    id: `pv-${Date.now()}`,
    user_id: userId,
    page_url: pageUrl,
    page_title: pageTitle,
    view_duration_seconds: duration,
    started_at: startedAt,
    ended_at: endedAt,
  }

  mockPageViews.unshift(pv)
  for (const r of mockUsers.values()) {
    if (r.user.id === userId) {
      r.profile.total_viewing_time_seconds = (r.profile.total_viewing_time_seconds || 0) + duration
    }
  }

  return pv
}

/**
 * Record content consumption in Neon database (Anime episodes, Manga chapters, 3D Worlds).
 */
export async function recordContentConsumption(
  userId: string,
  payload: {
    content_type: ContentConsumptionType
    content_id: string
    content_title: string
    episode_or_chapter_number?: number
    progress_seconds?: number
    total_duration_seconds?: number
    is_completed?: boolean
    metadata?: Record<string, any>
  }
): Promise<UserContentConsumption> {
  const episodeNumber = payload.episode_or_chapter_number ?? 1
  const progress = payload.progress_seconds ?? 0
  const duration = payload.total_duration_seconds ?? 1440
  const isCompleted = payload.is_completed ?? (progress >= duration * 0.85)
  const consumedAt = new Date().toISOString()

  const sql = getNeonSql()

  if (sql) {
    try {
      const [row] = await sql`
        INSERT INTO public.user_content_consumption (
          user_id, content_type, content_id, content_title,
          episode_or_chapter_number, progress_seconds, total_duration_seconds,
          is_completed, metadata, consumed_at
        )
        VALUES (
          ${userId}, ${payload.content_type}, ${payload.content_id}, ${payload.content_title},
          ${episodeNumber}, ${progress}, ${duration},
          ${isCompleted}, ${JSON.stringify(payload.metadata || {})}, ${consumedAt}
        )
        RETURNING id, user_id, content_type, content_id, content_title, episode_or_chapter_number, progress_seconds, total_duration_seconds, is_completed, metadata, consumed_at;
      `

      return {
        id: row.id,
        user_id: row.user_id,
        content_type: row.content_type,
        content_id: row.content_id,
        content_title: row.content_title,
        episode_or_chapter_number: row.episode_or_chapter_number,
        progress_seconds: row.progress_seconds,
        total_duration_seconds: row.total_duration_seconds,
        is_completed: row.is_completed,
        metadata: row.metadata,
        consumed_at: row.consumed_at,
      }
    } catch {
      // fallback
    }
  }

  const consumption: UserContentConsumption = {
    id: `cc-${Date.now()}`,
    user_id: userId,
    content_type: payload.content_type,
    content_id: payload.content_id,
    content_title: payload.content_title,
    episode_or_chapter_number: episodeNumber,
    progress_seconds: progress,
    total_duration_seconds: duration,
    is_completed: isCompleted,
    metadata: payload.metadata,
    consumed_at: consumedAt,
  }

  mockContentConsumptions.unshift(consumption)
  return consumption
}

/**
 * Fetch user content consumption history from Neon.
 */
export async function getUserContentConsumptionHistory(
  userId: string,
  limit = 20
): Promise<UserContentConsumption[]> {
  const sql = getNeonSql()

  if (sql) {
    try {
      const rows = await sql`
        SELECT id, user_id, content_type, content_id, content_title, episode_or_chapter_number, progress_seconds, total_duration_seconds, is_completed, metadata, consumed_at
        FROM public.user_content_consumption
        WHERE user_id = ${userId}
        ORDER BY consumed_at DESC
        LIMIT ${limit};
      `
      return rows as UserContentConsumption[]
    } catch {
      // fallback
    }
  }

  return mockContentConsumptions.filter(c => c.user_id === userId).slice(0, limit)
}

/**
 * Fetch user page views telemetry from Neon.
 */
export async function getUserPageViews(
  userId: string,
  limit = 20
): Promise<UserPageView[]> {
  const sql = getNeonSql()

  if (sql) {
    try {
      const rows = await sql`
        SELECT id, user_id, page_url, page_title, view_duration_seconds, started_at, ended_at
        FROM public.user_page_views
        WHERE user_id = ${userId}
        ORDER BY ended_at DESC
        LIMIT ${limit};
      `
      return rows as UserPageView[]
    } catch {
      // fallback
    }
  }

  return mockPageViews.filter(p => p.user_id === userId).slice(0, limit)
}

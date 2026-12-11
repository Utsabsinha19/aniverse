import { describe, expect, it, vi } from 'vitest'
import {
  generateZkWatchAttestation,
  verifyZkWatchAttestation,
  getUserAttestations,
} from './aniproof'

vi.mock('./supabase', () => ({
  createClient: vi.fn().mockImplementation(() => ({
    from: vi.fn().mockReturnValue({
      select: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          order: vi.fn().mockResolvedValue({ data: [], error: null }),
        }),
      }),
      insert: vi.fn().mockResolvedValue({ data: null, error: null }),
    }),
  })),
}))

describe('AniProof ZK Watch Attestation Protocol (V14)', () => {
  it('rejects attestation generation when watch progress is below 80%', async () => {
    // 500s out of 1440s (~34%)
    const res = await generateZkWatchAttestation('usr-test-01', 52991, 1, 500, 1440, 'Frieren')
    expect(res.success).toBe(false)
    expect(res.error).toContain('threshold required')
    expect(res.attestation).toBeUndefined()
  })

  it('generates valid cryptographic attestation hash and ZK proof when progress is >= 80%', async () => {
    // 1300s out of 1440s (~90%)
    const res = await generateZkWatchAttestation('usr-test-01', 52991, 1, 1300, 1440, 'Frieren')
    expect(res.success).toBe(true)
    expect(res.attestation).toBeDefined()

    const att = res.attestation!
    expect(att.attestation_hash).toMatch(/^0x[a-f0-9]+/i)
    expect(att.zk_proof.scheme).toBe('Groth16_Poseidon')
    expect(att.zk_proof.completionThresholdPercent).toBe(90)
    expect(att.zk_proof.circuitCommitment).toMatch(/^0x/i)
    expect(att.soulbound_badge).toBeDefined()
  })

  it('cryptographically verifies valid ZK proof and catches invalid payloads', async () => {
    const gen = await generateZkWatchAttestation('usr-test-01', 52991, 2, 1400, 1440, 'Frieren')
    expect(gen.success).toBe(true)
    const att = gen.attestation!

    // 1. Valid verification
    const verified = verifyZkWatchAttestation(att.attestation_hash, att.zk_proof)
    expect(verified.isValid).toBe(true)
    expect(verified.verificationNote).toContain('Groth16 / Poseidon')

    // 2. Corrupt hash check
    const invalidHash = verifyZkWatchAttestation('invalid-hash', att.zk_proof)
    expect(invalidHash.isValid).toBe(false)

    // 3. Low threshold tamper check
    const tamperedProof = { ...att.zk_proof, completionThresholdPercent: 40 }
    const invalidThreshold = verifyZkWatchAttestation(att.attestation_hash, tamperedProof)
    expect(invalidThreshold.isValid).toBe(false)
  })

  it('fetches user attestations list', async () => {
    const list = await getUserAttestations('usr-demo-01')
    expect(list.length).toBeGreaterThan(0)
    expect(list[0].attestation_hash).toBeDefined()
  })
})

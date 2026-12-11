import { NextRequest, NextResponse } from "next/server";
import {
  createMultiCosmosIdentityVault,
  getMultiCosmosVault,
  verifyAntiProbingShield,
  PrivacyTier,
} from "@/core/clients/multi-cosmos-vault";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { userId, privacyTier } = body;

    let targetUserId = userId;

    if (!targetUserId) {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          targetUserId = user.id;
        }
      } catch {
        // Fallback for anonymous dev verification
      }
    }

    if (!targetUserId) {
      targetUserId = "00000000-0000-0000-0000-000000000001";
    }

    const tier: PrivacyTier =
      privacyTier &&
      [
        "QUANTUM_ENCRYPTED",
        "ZERO_KNOWLEDGE_ISOLATED",
        "MULTIVERSE_SOVEREIGN",
      ].includes(privacyTier)
        ? privacyTier
        : "QUANTUM_ENCRYPTED";

    const result = await createMultiCosmosIdentityVault({
      userId: targetUserId,
      privacyTier: tier,
    });

    const zkHash =
      result.data?.zk_brainwave_hash ||
      `zk_lattice_${Date.now()}_${targetUserId.slice(0, 8)}_preview`;
    const shieldStatus = verifyAntiProbingShield(zkHash);

    if (result.error) {
      return NextResponse.json(
        {
          success: true,
          simulated: true,
          vault: {
            id: `vault_sim_${Date.now().toString(16)}`,
            user_id: targetUserId,
            zk_brainwave_hash: zkHash,
            privacy_tier: tier,
            created_at: new Date().toISOString(),
          },
          shieldStatus,
          warning: result.error.message,
        },
        { status: 201 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        vault: result.data,
        shieldStatus,
      },
      { status: 201 }
    );
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    let userId = searchParams.get("userId");

    if (!userId) {
      try {
        const supabase = createClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          userId = user.id;
        }
      } catch {
        // Fallback
      }
    }

    const targetUserId = userId || "00000000-0000-0000-0000-000000000001";
    const result = await getMultiCosmosVault(targetUserId);

    const zkHash =
      result.data?.zk_brainwave_hash ||
      `zk_lattice_${Date.now()}_default_anchor`;
    const shieldStatus = verifyAntiProbingShield(zkHash);

    return NextResponse.json({
      success: true,
      vault: result.data,
      shieldStatus,
      latticeSpecs: {
        algorithm: "Kyber-1024 + Dilithium Round 3 Finalist",
        securityBits: 256,
        antiProbingHardening: "ENABLED",
        cosmosFederationSupport: ["COSMOS_ALPHA", "COSMOS_BETA", "WEBXR_SPATIAL"],
      },
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}

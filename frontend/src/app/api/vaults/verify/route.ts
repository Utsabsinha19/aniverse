import { NextRequest, NextResponse } from "next/server";
import { verifyZkMerkleProof } from "@/core/clients/zk-vaults";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const proofHash = searchParams.get("proofHash");

    if (!proofHash) {
      return NextResponse.json(
        { error: "proofHash parameter is required" },
        { status: 400 }
      );
    }

    const isValid = verifyZkMerkleProof(proofHash);

    return NextResponse.json({
      success: true,
      proofHash,
      isValid,
      verificationEngine: "Groth16 / SnarkJS Zero-Knowledge Verifier",
      verifiedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to verify ZK proof" },
      { status: 500 }
    );
  }
}

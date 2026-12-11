import { NextRequest, NextResponse } from "next/server";
import {
  signQuantumWebhookPayload,
  verifyQuantumWebhookSignature,
  routeEdgeApiRequest,
} from "@/core/clients/quantum-gateway";

export async function POST(req: NextRequest) {
  try {
    const rawPayload = await req.text();
    const signature = req.headers.get("x-aniverse-quantum-signature");
    const secretKey = req.headers.get("x-aniverse-secret-key") || "default_lattice_secret";

    if (!signature) {
      // If signature is missing, generate one for the client and return signed receipt
      const generatedSig = signQuantumWebhookPayload(rawPayload, secretKey);
      const routeInfo = routeEdgeApiRequest("/api/v2/webhooks");

      return NextResponse.json({
        success: true,
        message: "Payload signed with post-quantum lattice signature",
        signature: generatedSig,
        algorithm: "DILITHIUM-3",
        quantumProtected: routeInfo.isQuantumProtected,
      });
    }

    const verification = verifyQuantumWebhookSignature(rawPayload, signature, secretKey);

    if (!verification.isValid) {
      return NextResponse.json(
        { error: "Invalid post-quantum webhook signature", verification },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      verified: true,
      verification,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

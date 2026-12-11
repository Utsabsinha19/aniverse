import { NextRequest, NextResponse } from "next/server";
import {
  inspectPayloadForThreats,
  recordSecurityAuditLog,
  selfHealEdgeEndpoint,
} from "@/core/clients/quantum-shield";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { payload, sourceIp, endpointPath } = body;

    if (!payload) {
      return NextResponse.json(
        { error: "payload string is required" },
        { status: 400 }
      );
    }

    const inspection = inspectPayloadForThreats(payload);
    let healResult = null;
    let loggedRecord = null;

    if (inspection.isThreatDetected && inspection.threatType && inspection.severity) {
      healResult = selfHealEdgeEndpoint(endpointPath || "/api/v2/infer");

      const { data } = await recordSecurityAuditLog({
        eventType: inspection.threatType,
        severity: inspection.severity,
        sourceIp: sourceIp || req.headers.get("x-forwarded-for") || "127.0.0.1",
        payloadSnippet: payload,
        actionTaken: inspection.recommendedAction,
      });

      loggedRecord = data;
    }

    return NextResponse.json({
      success: true,
      inspection,
      quarantined: inspection.isThreatDetected,
      healResult,
      loggedRecord,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Security audit inspection failed" },
      { status: 500 }
    );
  }
}

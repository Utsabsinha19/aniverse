import { NextRequest, NextResponse } from "next/server";
import {
  auditOmnipresentSafety,
  evaluateCircuitBreakerState,
  recordOmnipresentAudit,
} from "@/core/clients/aniguard-omnipresent";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sessionIntent, cognitiveLoad, failureCount } = body;

    const intent = typeof sessionIntent === "string" ? sessionIntent : "anime_scene_generation";
    const load = typeof cognitiveLoad === "number" ? cognitiveLoad : 65;
    const failures = typeof failureCount === "number" ? failureCount : 0;

    const inspection = auditOmnipresentSafety(intent, load);
    const circuitBreaker = evaluateCircuitBreakerState(failures);

    const result = await recordOmnipresentAudit({
      category: "COGNITIVE_SAFETY_INSPECTION",
      safetyScore: inspection.overallSafetyRating,
      circuitBreakerActive: circuitBreaker.isTripped,
      details: {
        inspection,
        circuitBreaker,
      },
    });

    if (result.error) {
      return NextResponse.json({ error: result.error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      audit: result.data,
      inspection,
      circuitBreaker,
    }, { status: 201 });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const inspection = auditOmnipresentSafety("ambient_monitoring", 45);
    const circuitBreaker = evaluateCircuitBreakerState(0);

    return NextResponse.json({
      success: true,
      telemetry: {
        inspection,
        circuitBreaker,
      },
    });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}

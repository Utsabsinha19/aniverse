import { NextRequest, NextResponse } from "next/server";
import {
  auditSyntheticEntity,
  recordSingularityAudit,
} from "@/core/clients/singularity-shield";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { targetType, targetId, payload } = body;

    if (!targetType || !targetId) {
      return NextResponse.json(
        { error: "targetType and targetId are required" },
        { status: 400 }
      );
    }

    const assessment = auditSyntheticEntity(targetType, targetId, payload || {});

    const { data, error } = await recordSingularityAudit({
      targetType,
      targetId,
      safetyScore: assessment.safetyScore,
      auditStatus: assessment.status,
      details: {
        violations: assessment.violations,
        zkNeuralEncryptionVerified: assessment.zkNeuralEncryptionVerified,
      },
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      assessment,
      auditRecord: data,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to execute singularity ethics audit" },
      { status: 500 }
    );
  }
}

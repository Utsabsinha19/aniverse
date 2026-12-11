import { NextRequest, NextResponse } from "next/server";
import {
  createRepublicProposal,
  calculateComputeGrantEquivalents,
} from "@/core/clients/republic-treasury";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { proposerId, title, grantRequestUsd } = body;

    if (!proposerId || !title || grantRequestUsd === undefined) {
      return NextResponse.json(
        { error: "proposerId, title, and grantRequestUsd are required" },
        { status: 400 }
      );
    }

    const { data, error } = await createRepublicProposal({
      proposerId,
      title,
      grantRequestUsd: parseFloat(grantRequestUsd),
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const computeEquivalents = calculateComputeGrantEquivalents(parseFloat(grantRequestUsd));

    return NextResponse.json({
      success: true,
      proposal: data,
      computeEquivalents,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to submit creator grant proposal" },
      { status: 500 }
    );
  }
}

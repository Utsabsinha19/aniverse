import { NextRequest, NextResponse } from "next/server";
import {
  registerSovereignFranchise,
  getSovereignFranchiseLedgers,
  calculateWatcherYieldPayout,
} from "@/core/clients/sovereign-franchise";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { franchiseName, initialTreasuryBalance, aiDirectorModel } = body;

    if (!franchiseName) {
      return NextResponse.json(
        { error: "franchiseName is required" },
        { status: 400 }
      );
    }

    const result = await registerSovereignFranchise({
      franchiseName,
      initialTreasuryBalance: initialTreasuryBalance ? Number(initialTreasuryBalance) : undefined,
      aiDirectorModel,
    });

    if (result.error) {
      return NextResponse.json({ error: result.error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, franchise: result.data }, { status: 201 });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const result = await getSovereignFranchiseLedgers();
    if (result.error) {
      return NextResponse.json({ error: result.error.message }, { status: 500 });
    }

    const samplePayout = calculateWatcherYieldPayout(
      result.data?.[0]?.autonomous_treasury_balance || 500000,
      15.0,
      100000
    );

    return NextResponse.json({ success: true, franchises: result.data, samplePayout });
  } catch (err: unknown) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal Server Error" },
      { status: 500 }
    );
  }
}

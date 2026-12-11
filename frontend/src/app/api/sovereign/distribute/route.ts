import { NextRequest, NextResponse } from "next/server";
import { getSovereignTokenState, calculateStakingYield } from "@/core/clients/sovereign-coop";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get("userId") || "user-default";

    const { data, error } = await getSovereignTokenState(userId);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const yieldCalculation = calculateStakingYield(
      data?.staked_amount || 100.0,
      data?.reward_yield_apr || 14.5
    );

    return NextResponse.json({
      success: true,
      state: data,
      yieldCalculation,
      coopPoolTotal: 2500000.0,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { poolId = "global-coop-pool", distributionAmount = 15000 } = body;

    return NextResponse.json({
      success: true,
      poolId,
      distributedAmount: Number(distributionAmount),
      recipientCount: 1420,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

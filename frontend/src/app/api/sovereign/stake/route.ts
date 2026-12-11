import { NextRequest, NextResponse } from "next/server";
import { stakeSovereignTokens, calculateStakingYield } from "@/core/clients/sovereign-coop";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { userId, amount = 50.0 } = body;

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const { data, error } = await stakeSovereignTokens(userId, Number(amount));
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const yieldCalculation = calculateStakingYield(
      data?.staked_amount || 0,
      data?.reward_yield_apr || 14.5
    );

    return NextResponse.json({
      success: true,
      state: data,
      yieldCalculation,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

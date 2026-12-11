import { NextRequest, NextResponse } from "next/server";
import {
  executeRoyaltyPayout,
  calculateFractionalSharesDistribution,
} from "@/core/clients/zk-vaults";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { vaultId, recipientId, amount } = body;

    if (!vaultId || !recipientId || amount === undefined) {
      return NextResponse.json(
        { error: "vaultId, recipientId, and amount are required" },
        { status: 400 }
      );
    }

    const { data, error } = await executeRoyaltyPayout({
      vaultId,
      recipientId,
      amount: parseFloat(amount),
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const distribution = calculateFractionalSharesDistribution(parseFloat(amount));

    return NextResponse.json({
      success: true,
      payout: data,
      distribution,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to execute vault payout" },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import {
  createFractionalListing,
  calculateStreamingRoyaltyPayout,
} from "@/core/clients/zk-exchange";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { projectId, investorId, sharesPercentage = 1.0, sharePriceUsd = 10.0, simulatedRevenueUsd = 50000 } = body;

    if (!projectId || !investorId) {
      return NextResponse.json(
        { error: "projectId and investorId are required" },
        { status: 400 }
      );
    }

    const { data, error } = await createFractionalListing({
      projectId,
      investorId,
      fractionalSharesPercentage: Number(sharesPercentage),
      sharePriceUsd: Number(sharePriceUsd),
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const projectedRoyalty = calculateStreamingRoyaltyPayout(
      Number(simulatedRevenueUsd),
      Number(sharesPercentage)
    );

    return NextResponse.json({
      success: true,
      trade: data,
      projectedRoyalty,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

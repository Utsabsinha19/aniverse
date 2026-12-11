import { NextRequest, NextResponse } from "next/server";
import { getZkIpExchanges, createFractionalListing } from "@/core/clients/zk-exchange";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { projectId, investorId, fractionalSharesPercentage, sharePriceUsd = 10.0 } = body;

    if (!projectId || !investorId || fractionalSharesPercentage === undefined) {
      return NextResponse.json(
        { error: "projectId, investorId, and fractionalSharesPercentage are required" },
        { status: 400 }
      );
    }

    const { data, error } = await createFractionalListing({
      projectId,
      investorId,
      fractionalSharesPercentage: Number(fractionalSharesPercentage),
      sharePriceUsd: Number(sharePriceUsd),
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, fractionalized: data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get("projectId") || undefined;

    const { data, error } = await getZkIpExchanges(projectId);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, listings: data || [] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

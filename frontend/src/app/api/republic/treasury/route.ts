import { NextResponse } from "next/server";
import {
  getTreasuryLedger,
  fetchRepublicProposals,
} from "@/core/clients/republic-treasury";

export async function GET() {
  try {
    const [ledgerRes, proposalsRes] = await Promise.all([
      getTreasuryLedger(),
      fetchRepublicProposals(),
    ]);

    if (ledgerRes.error) {
      return NextResponse.json({ error: ledgerRes.error.message }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      ledger: ledgerRes.data,
      proposals: proposalsRes.data || [],
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Failed to retrieve republic treasury data" },
      { status: 500 }
    );
  }
}

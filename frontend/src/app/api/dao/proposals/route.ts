import { NextRequest, NextResponse } from "next/server";
import { getDaoProposals, createDaoProposal, DaoProposalStatus, DaoProposalCategory } from "@/core/clients/dao-governance";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const statusParam = searchParams.get("status") as DaoProposalStatus | null;

    const { data, error } = await getDaoProposals(statusParam || undefined);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, proposals: data || [] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { creatorId, title, description, category = "CANONICAL_ARC", targetProjectId, quorumThreshold = 50 } = body;

    if (!creatorId || !title || !description) {
      return NextResponse.json(
        { error: "creatorId, title, and description are required" },
        { status: 400 }
      );
    }

    const { data, error } = await createDaoProposal({
      creatorId,
      title,
      description,
      category: category as DaoProposalCategory,
      targetProjectId,
      quorumThreshold: Number(quorumThreshold),
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, proposal: data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

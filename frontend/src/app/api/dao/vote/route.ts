import { NextRequest, NextResponse } from "next/server";
import { castDaoVote } from "@/core/clients/dao-governance";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { proposalId, userId, voteChoice, votingPower = 1 } = body;

    if (!proposalId || !userId || !voteChoice) {
      return NextResponse.json(
        { error: "proposalId, userId, and voteChoice ('FOR' | 'AGAINST' | 'ABSTAIN') are required" },
        { status: 400 }
      );
    }

    if (!["FOR", "AGAINST", "ABSTAIN"].includes(voteChoice)) {
      return NextResponse.json(
        { error: "Invalid voteChoice. Must be 'FOR', 'AGAINST', or 'ABSTAIN'" },
        { status: 400 }
      );
    }

    const { data, error } = await castDaoVote({
      proposalId,
      userId,
      voteChoice,
      votingPower: Number(votingPower),
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, vote: data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Internal server error" }, { status: 500 });
  }
}

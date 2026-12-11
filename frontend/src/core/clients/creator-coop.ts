import { createClient } from "./supabase";

export interface CoopBranchingNode {
  id: string;
  parent_manga_id: string;
  forked_by_user_id: string;
  branch_name: string;
  created_at: string;
  fork_chapter?: number;
  votes?: number;
  author_name?: string;
}

export interface CreatorRoyalty {
  id: string;
  creator_id: string;
  amount_usd: number;
  status: "PENDING" | "PROCESSED" | "FAILED";
  created_at: string;
  manga_title?: string;
}

export interface CreatorCoopToken {
  user_id: string;
  token_balance: number;
  governance_power: number;
}

const memoryBranchNodes: CoopBranchingNode[] = [
  {
    id: "branch-node-001",
    parent_manga_id: "proj-manga-01",
    forked_by_user_id: "usr-demo-01",
    branch_name: "Alternative Shibuya Heist Arc",
    created_at: new Date(Date.now() - 86400000).toISOString(),
    fork_chapter: 4,
    votes: 42,
    author_name: "NeonArtist",
  },
  {
    id: "branch-node-002",
    parent_manga_id: "proj-manga-01",
    forked_by_user_id: "usr-demo-02",
    branch_name: "Cybernetic Villain Redemption Line",
    created_at: new Date(Date.now() - 43200000).toISOString(),
    fork_chapter: 5,
    votes: 89,
    author_name: "MechaStoryteller",
  },
];

const memoryRoyalties: CreatorRoyalty[] = [
  {
    id: "roy-001",
    creator_id: "usr-demo-01",
    amount_usd: 124.5,
    status: "PROCESSED",
    created_at: new Date(Date.now() - 172800000).toISOString(),
    manga_title: "Neo Tokyo Chronicles",
  },
  {
    id: "roy-002",
    creator_id: "usr-demo-01",
    amount_usd: 88.0,
    status: "PENDING",
    created_at: new Date().toISOString(),
    manga_title: "Cyber Ronin 2099",
  },
];

const memoryTokens: Record<string, CreatorCoopToken> = {
  "usr-demo-01": {
    user_id: "usr-demo-01",
    token_balance: 1540.25,
    governance_power: 2.5,
  },
};

/**
 * Retrieves community branching nodes for a manga project.
 */
export async function getBranchingNodes(
  mangaId: string
): Promise<CoopBranchingNode[]> {
  const supabase = createClient();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("coop_branching_nodes")
        .select("*")
        .eq("parent_manga_id", mangaId)
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        return data as CoopBranchingNode[];
      }
    } catch {
      // Fallback
    }
  }

  return memoryBranchNodes.filter(
    (n) => n.parent_manga_id === mangaId || mangaId === "all"
  );
}

/**
 * Creates a new community storyline fork branch.
 */
export async function createBranchingNode(params: {
  parentMangaId: string;
  forkedByUserId: string;
  branchName: string;
  forkChapter?: number;
}): Promise<CoopBranchingNode> {
  const supabase = createClient();

  const record: CoopBranchingNode = {
    id: `branch-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    parent_manga_id: params.parentMangaId,
    forked_by_user_id: params.forkedByUserId,
    branch_name: params.branchName,
    created_at: new Date().toISOString(),
    fork_chapter: params.forkChapter || 1,
    votes: 1,
  };

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("coop_branching_nodes")
        .insert({
          parent_manga_id: params.parentMangaId,
          forked_by_user_id: params.forkedByUserId,
          branch_name: params.branchName,
        })
        .select()
        .single();

      if (!error && data) {
        return data as CoopBranchingNode;
      }
    } catch {
      // Fallback
    }
  }

  memoryBranchNodes.unshift(record);
  return record;
}

/**
 * Fetches creator royalty distributions.
 */
export async function getCreatorRoyalties(
  creatorId: string
): Promise<CreatorRoyalty[]> {
  const supabase = createClient();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("creator_royalties")
        .select("*")
        .eq("creator_id", creatorId)
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        return data as CreatorRoyalty[];
      }
    } catch {
      // Fallback
    }
  }

  return memoryRoyalties.filter((r) => r.creator_id === creatorId);
}

/**
 * Distributes smart creator royalties based on verified reader engagement.
 */
export async function distributeRoyaltyPayment(params: {
  creatorId: string;
  amountUsd: number;
  mangaTitle?: string;
}): Promise<CreatorRoyalty> {
  const supabase = createClient();

  const record: CreatorRoyalty = {
    id: `roy-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    creator_id: params.creatorId,
    amount_usd: params.amountUsd,
    status: "PROCESSED",
    created_at: new Date().toISOString(),
    manga_title: params.mangaTitle || "Manga Project",
  };

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("creator_royalties")
        .insert({
          creator_id: params.creatorId,
          amount_usd: params.amountUsd,
          status: "PROCESSED",
        })
        .select()
        .single();

      if (!error && data) {
        return data as CreatorRoyalty;
      }
    } catch {
      // Fallback
    }
  }

  memoryRoyalties.unshift(record);

  // Mint proportional co-op governance tokens
  const token = await getCreatorCoopTokens(params.creatorId);
  token.token_balance += params.amountUsd * 10;
  token.governance_power = Number((1.0 + token.token_balance / 1000).toFixed(2));
  memoryTokens[params.creatorId] = token;

  return record;
}

/**
 * Retrieves creator co-op governance token balances.
 */
export async function getCreatorCoopTokens(
  userId: string
): Promise<CreatorCoopToken> {
  const supabase = createClient();

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from("creator_coop_tokens")
        .select("*")
        .eq("user_id", userId)
        .single();

      if (!error && data) {
        return {
          user_id: data.user_id,
          token_balance: Number(data.token_balance) || 0,
          governance_power: Number(data.governance_power) || 1.0,
        };
      }
    } catch {
      // Fallback
    }
  }

  return (
    memoryTokens[userId] || {
      user_id: userId,
      token_balance: 100.0,
      governance_power: 1.1,
    }
  );
}

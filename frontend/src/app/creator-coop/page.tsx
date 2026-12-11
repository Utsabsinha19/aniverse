import { Metadata } from "next";
import BranchingStoryGraph from "@/components/features/creator-coop/BranchingStoryGraph";
import {
  getBranchingNodes,
  getCreatorRoyalties,
  getCreatorCoopTokens,
} from "@/core/clients/creator-coop";
import { getShowrunnerSessions } from "@/core/clients/showrunner";
import { getUser } from "@/core/clients/supabase-server";
import {
  forkStorylineBranchAction,
  distributeCreatorRoyaltiesAction,
} from "@/app/actions/creator-coop";
import { approveShowrunnerSessionAction } from "@/app/actions/showrunner";

export const metadata: Metadata = {
  title: "AniCoop Studio • Decentralized Creator Co-Op & Showrunner AI",
  description:
    "Branching manga storylines, automated smart royalty distribution, community token governance, and Autonomous AI Showrunner swarms on AniVerse V17.",
};

export default async function CreatorCoopPage() {
  const user = await getUser();
  const userId = user?.id || "usr-demo-01";

  const mangaId = "proj-manga-01";
  const [branches, royalties, tokens, sessions] = await Promise.all([
    getBranchingNodes(mangaId),
    getCreatorRoyalties(userId),
    getCreatorCoopTokens(userId),
    getShowrunnerSessions(mangaId),
  ]);

  return (
    <main className="min-h-screen bg-void text-ink pb-20 pt-8">
      <div className="container-page space-y-10">
        {/* Hero Section */}
        <div className="relative rounded-3xl border border-line bg-gradient-to-r from-void via-panel/80 to-void p-8 backdrop-blur-xl overflow-hidden shadow-2xl">
          <div className="absolute -top-10 -right-10 h-72 w-72 bg-pink/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 h-72 w-72 bg-cyan/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-pink/30 bg-pink/10 px-3 py-1 text-xs font-mono font-bold text-pink mb-4">
              <span>✦</span> ANIVERSE V17 • ANICOOP STUDIO
            </div>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white">
              Decentralized Creator Co-Op & Autonomous AI Showrunner
            </h1>
            <p className="mt-3 text-sm md:text-base text-ink-dim leading-relaxed">
              Collaboratively author branching anime & manga universes. Fork storylines at key chapter nodes, vote with verified Creator Tokens, and receive automated smart royalty distributions from reader engagement.
            </p>

            {/* Co-Op Metrics Bar */}
            <div className="mt-6 flex flex-wrap items-center gap-4 text-xs font-mono">
              <div className="rounded-xl border border-line bg-void/80 px-4 py-2">
                <span className="text-ink-dim block">Co-Op Token Balance</span>
                <span className="font-bold text-cyan text-base">
                  {tokens.token_balance.toLocaleString()} $ANICOOP
                </span>
              </div>

              <div className="rounded-xl border border-line bg-void/80 px-4 py-2">
                <span className="text-ink-dim block">Governance Weight</span>
                <span className="font-bold text-pink text-base">
                  {tokens.governance_power}x Voting Power
                </span>
              </div>

              <div className="rounded-xl border border-line bg-void/80 px-4 py-2">
                <span className="text-ink-dim block">Disbursed Royalties</span>
                <span className="font-bold text-green-400 text-base">
                  ₹{royalties.reduce((acc, r) => acc + r.amount_usd, 0).toFixed(2)} INR
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive Visual Branching Story Graph */}
        <section aria-label="Branching Storyline Graph">
          <BranchingStoryGraph
            mangaId={mangaId}
            canonChapters={5}
            initialBranches={branches}
            initialShowrunnerSessions={sessions}
            onForkBranch={async (chapter, name) => {
              "use server";
              await forkStorylineBranchAction({
                parentMangaId: mangaId,
                branchName: name,
                forkChapter: chapter,
              });
            }}
            onApproveSession={async (sessionId) => {
              "use server";
              await approveShowrunnerSessionAction(sessionId, mangaId);
            }}
          />
        </section>

        {/* Creator Royalties & Automated Smart Distribution */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="rounded-3xl border border-line bg-panel/60 p-6 backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-line pb-4 mb-4">
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  Automated Smart Royalties
                </h3>
                <p className="text-xs text-ink-dim font-mono">
                  Programmatic payout distributions based on reader watch & read attestations
                </p>
              </div>
              <span className="rounded-lg bg-green-500/10 border border-green-500/30 px-2.5 py-1 text-xs font-mono font-bold text-green-400">
                100% RLS Secured
              </span>
            </div>

            <div className="space-y-3">
              {royalties.length === 0 ? (
                <p className="text-xs text-ink-faint font-mono py-4 text-center">
                  No royalty distributions recorded yet.
                </p>
              ) : (
                royalties.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between rounded-xl border border-line bg-void/80 p-3.5"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-white">
                        {r.manga_title || "Neo Tokyo Project"}
                      </h4>
                      <span className="text-[10px] font-mono text-ink-dim">
                        Disbursed: {new Date(r.created_at).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="text-right">
                      <span className="text-sm font-bold font-mono text-green-400">
                        +₹{r.amount_usd.toFixed(2)}
                      </span>
                      <span className="block text-[9px] font-mono text-ink-dim uppercase">
                        {r.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* IP Licensing & Smart Co-Op Terms */}
          <div className="rounded-3xl border border-line bg-panel/60 p-6 backdrop-blur-xl flex flex-col justify-between">
            <div>
              <div className="border-b border-line pb-4 mb-4">
                <h3 className="font-display text-lg font-bold text-white">
                  Smart IP Licensing & Forking Rules
                </h3>
                <p className="text-xs text-ink-dim font-mono">
                  Decentralized creative rights managed by AniVerse Creator Co-Op
                </p>
              </div>

              <div className="space-y-3 text-xs text-ink-dim leading-relaxed">
                <div className="rounded-xl border border-line bg-void/80 p-3.5">
                  <h4 className="font-bold text-pink mb-1">
                    1. Canonical Rights & Attribution
                  </h4>
                  <p>
                    Original creators maintain canon integrity and receive 40% of all secondary derivatives generated from their storylines.
                  </p>
                </div>

                <div className="rounded-xl border border-line bg-void/80 p-3.5">
                  <h4 className="font-bold text-cyan mb-1">
                    2. Community Branch Monetization
                  </h4>
                  <p>
                    Forks that gain &gt;50 community votes are eligible for AI video rendering via AniMotion AI and voice dubbing via AniVoice.
                  </p>
                </div>

                <div className="rounded-xl border border-line bg-void/80 p-3.5">
                  <h4 className="font-bold text-white mb-1">
                    3. Autonomous Showrunner Consensus
                  </h4>
                  <p>
                    Audience sentiment signals automatically calibrate narrative tension, preventing story stalling and creative fatigue.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-line text-center">
              <span className="font-mono text-[10px] text-ink-faint">
                Enforced by Supabase PostgreSQL 16 `public.ip_licensing_agreements`
              </span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

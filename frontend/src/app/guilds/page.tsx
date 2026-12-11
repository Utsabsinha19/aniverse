import { Metadata } from "next";
import Link from "next/link";
import { listGuilds } from "@/core/clients/guilds";
import GuildCard from "@/components/features/guilds/GuildCard";
import { createClient } from "@/core/clients/supabase-server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Anime Guilds — AniVerse",
  description: "Discover and join anime watch clubs, collaborate on seasonal watchlists, and chat with fellow otaku.",
};

export default async function GuildsPage() {
  let joinedGuilds: any[] = [];
  let user = null;

  try {
    const supabase = createClient();
    const userRes = await supabase.auth.getUser();
    user = userRes.data?.user ?? null;

    if (user) {
      const { data: memberships } = await supabase
        .from("guild_members")
        .select("guild_id, guilds(*)")
        .eq("user_id", user.id);

      joinedGuilds = (memberships ?? []).map((m: any) => m.guilds).filter(Boolean);
    }
  } catch (err) {
    console.warn("[guilds/page] Failed to retrieve user guild memberships:", err);
  }

  // Fetch public guilds with automatic seed fallback
  const publicGuilds = await listGuilds();

  // Create a set of joined guild IDs for efficient lookup
  const joinedIds = new Set(joinedGuilds.map((g: any) => g.id));


  return (
    <div className="container-page py-10">
      <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1.5 text-pink-400">Community Hub</p>
          <h1 className="font-display text-4xl tracking-wide text-ink font-extrabold">Anime Guilds</h1>
          <p className="mt-2 max-w-xl text-sm text-ink-dim">
            Join a guild to find your tribe, sync your watch progress, and discuss the latest episodes in real time.
          </p>
        </div>

        <Link
          href="/guilds/create"
          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 px-5 py-2.5 text-sm font-bold text-white transition-all hover:scale-105 active:scale-95 shadow-lg shadow-pink-600/30"
        >
          <span>+</span> Create Guild
        </Link>
      </div>

      <div className="space-y-12">
        {/* My Guilds */}
        {joinedGuilds.length > 0 && (
          <section>
            <h2 className="mb-6 font-display text-2xl tracking-tight text-ink">My Guilds</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {joinedGuilds.map((guild) => (
                <GuildCard key={guild.id} guild={guild} isMember={true} />
              ))}
            </div>
          </section>
        )}

        {/* Discover Public Guilds */}
        <section>
          <h2 className="mb-6 font-display text-2xl tracking-tight text-ink">
            {joinedGuilds.length > 0 ? "Discover More" : "Explore Guilds"}
          </h2>
          {publicGuilds.length === 0 ? (
            <div className="rounded-2xl border border-line bg-panel px-6 py-12 text-center">
              <p className="text-sm text-ink-dim">
                No public guilds found yet. Be the first to start one!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {publicGuilds.map((guild) => (
                <GuildCard
                  key={guild.id}
                  guild={guild}
                  isMember={joinedIds.has(guild.id)}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

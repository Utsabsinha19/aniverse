import { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getGuildDetails, getGuildMessages } from "@/core/clients/guilds";
import { createClient } from "@/core/clients/supabase-server";
import GuildChat from "@/components/features/guilds/GuildChat";
import { joinGuildAction, leaveGuildAction } from "@/app/actions/guild";

export const dynamic = "force-dynamic";

interface Props {
  params: { id: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guild = await getGuildDetails(params.id);
  if (!guild) {
    return { title: "Guild Not Found — AniVerse" };
  }
  return {
    title: `${guild.name} — Anime Guild — AniVerse`,
    description: guild.description || `Join ${guild.name} on AniVerse.`,
  };
}

export default async function GuildDetailPage({ params }: Props) {
  const guild = await getGuildDetails(params.id);
  if (!guild) notFound();

  let user = null;
  try {
    const supabase = createClient();
    const userRes = await supabase.auth.getUser();
    user = userRes.data?.user ?? null;
  } catch (err) {
    console.warn("[guilds/[id]] Failed to fetch auth user:", err);
  }

  const messages = await getGuildMessages(params.id, 50);


  return (
    <div className="container-page py-8">
      {/* Back button */}
      <Link
        href="/guilds"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-400 hover:text-cyan-300 mb-6 transition-colors"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back to Guilds
      </Link>

      {/* Hero Banner Header */}
      <div className="relative overflow-hidden rounded-3xl border border-slate-800/80 bg-slate-900/60 p-6 sm:p-8 backdrop-blur-xl shadow-2xl mb-8">
        {guild.banner_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={guild.banner_url}
            alt={guild.name}
            className="absolute inset-0 h-full w-full object-cover opacity-20"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-3xl">⚔️</span>
              <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-100">
                {guild.name}
              </h1>
              {guild.is_private ? (
                <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-semibold text-amber-300 border border-amber-500/30">
                  Private
                </span>
              ) : (
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 border border-emerald-500/30">
                  Public
                </span>
              )}
            </div>

            <p className="max-w-2xl text-sm text-slate-300">
              {guild.description || "Welcome to our anime guild! Discuss episodes, vote on collective watchlists, and connect with fellow members."}
            </p>

            <div className="mt-4 flex items-center gap-4 text-xs text-slate-400 font-medium">
              <span>👥 {guild.members.length} Members</span>
              <span>📅 Founded {new Date(guild.created_at).toLocaleDateString()}</span>
              {guild.currentUserRole && (
                <span className="rounded bg-pink-500/20 px-2 py-0.5 text-pink-300 font-semibold border border-pink-500/30">
                  Role: {guild.currentUserRole}
                </span>
              )}
            </div>
          </div>

          {/* Membership Actions */}
          <div className="flex items-center gap-3 shrink-0">
            {guild.isMember ? (
              <form
                action={async () => {
                  "use server";
                  await leaveGuildAction(guild.id);
                }}
              >
                <button
                  type="submit"
                  className="rounded-xl border border-rose-700/60 bg-rose-950/30 px-5 py-2.5 text-xs font-semibold text-rose-300 hover:bg-rose-900/40 transition-colors"
                >
                  Leave Guild
                </button>
              </form>
            ) : (
              <form
                action={async () => {
                  "use server";
                  await joinGuildAction(guild.id);
                }}
              >
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 px-6 py-2.5 text-xs font-bold text-white shadow-lg shadow-pink-600/30 hover:from-pink-500 hover:to-purple-500 transition-all active:scale-95"
                >
                  Join Guild
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Watchlist + Members */}
        <div className="lg:col-span-2 space-y-8">
          {/* Collaborative Watchlist */}
          <section className="rounded-3xl border border-slate-800/80 bg-slate-900/60 p-6 backdrop-blur-xl shadow-xl">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xl">📺</span>
                <h3 className="font-display text-lg font-bold text-slate-100">
                  Guild Watchlist
                </h3>
              </div>
              <span className="text-xs text-slate-400">
                {guild.watchlist.length} titles
              </span>
            </div>

            {guild.watchlist.length === 0 ? (
              <div className="rounded-2xl border border-slate-800/80 bg-slate-950/40 p-8 text-center text-slate-400 text-sm">
                No anime on the guild watchlist yet.
              </div>
            ) : (
              <div className="space-y-3">
                {guild.watchlist.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-slate-800/70 bg-slate-950/50 p-4 transition-all hover:border-pink-500/40"
                  >
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/anime/${item.mal_id}`}
                        className="font-medium text-sm text-slate-200 hover:text-pink-400 transition-colors"
                      >
                        Anime #{item.mal_id}
                      </Link>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-pink-950/50 px-3 py-1 text-xs font-bold text-pink-400 border border-pink-800/40">
                        ▲ {item.vote_count} votes
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Member Roster */}
          <section className="rounded-3xl border border-slate-800/80 bg-slate-900/60 p-6 backdrop-blur-xl shadow-xl">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xl">🛡️</span>
                <h3 className="font-display text-lg font-bold text-slate-100">
                  Member Roster
                </h3>
              </div>
              <span className="text-xs text-slate-400">
                {guild.members.length} members
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {guild.members.map((member) => (
                <div
                  key={member.user_id}
                  className="flex items-center gap-3 rounded-xl border border-slate-800/60 bg-slate-950/40 p-3"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-tr from-cyan-600 to-blue-600 text-xs font-bold text-white uppercase">
                    {(member.profile?.display_name || member.profile?.username || "U")[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-xs font-semibold text-slate-200">
                      {member.profile?.display_name || member.profile?.username || `User ${member.user_id.slice(0, 6)}`}
                    </p>
                    <p className="text-[10px] text-slate-500 uppercase font-mono">
                      {member.role}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right 1 Col: Live Lounge Chat */}
        <div className="lg:col-span-1">
          <GuildChat
            guildId={guild.id}
            initialMessages={messages}
            isMember={guild.isMember}
            currentUserId={user?.id}
          />
        </div>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import Link from "next/link";
import { joinGuildAction } from "@/app/actions/guild";
import type { Guild } from "@/core/clients/guilds";

interface GuildCardProps {
  guild: Guild;
  isMember?: boolean;
}

export function GuildCard({ guild, isMember = false }: GuildCardProps) {
  const [memberStatus, setMemberStatus] = useState<boolean>(isMember);
  const [memberCount, setMemberCount] = useState<number>(guild.member_count);
  const [joining, setJoining] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleJoin = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (memberStatus || joining) return;

    setJoining(true);
    setErrorMsg(null);
    try {
      const res = await joinGuildAction(guild.id);
      if (res.success) {
        setMemberStatus(true);
        if (!res.alreadyMember) {
          setMemberCount((c) => c + 1);
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to join guild");
    } finally {
      setJoining(false);
    }
  };

  return (
    <div
      data-testid={`guild-card-${guild.id}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/60 backdrop-blur-xl shadow-xl transition-all duration-300 hover:border-pink-500/50 hover:shadow-pink-500/10 hover:-translate-y-1"
    >
      {/* Banner / Header */}
      <div className="relative h-28 w-full overflow-hidden bg-gradient-to-r from-purple-900/60 via-pink-900/40 to-cyan-900/50">
        {guild.banner_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={guild.banner_url}
            alt={guild.name}
            className="h-full w-full object-cover opacity-60 transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center opacity-20 text-4xl select-none">
            ⚔️
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent" />

        {/* Badges */}
        <div className="absolute top-3 right-3 flex items-center gap-2">
          {guild.is_private ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-xs font-semibold text-amber-300 border border-amber-500/30">
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Private
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-semibold text-emerald-300 border border-emerald-500/30">
              Public
            </span>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-bold text-lg text-slate-100 group-hover:text-pink-400 transition-colors">
            {guild.name}
          </h3>
          <div className="flex items-center gap-1 text-xs text-slate-400 font-medium">
            <svg className="h-3.5 w-3.5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <span>{memberCount}</span>
          </div>
        </div>

        <p className="mt-2 flex-1 text-sm text-slate-400 line-clamp-2">
          {guild.description || "A guild for anime enthusiasts exploring together."}
        </p>

        {errorMsg && (
          <p className="mt-2 text-xs text-rose-400 bg-rose-950/40 p-1.5 rounded border border-rose-800/40">
            {errorMsg}
          </p>
        )}

        {/* Action button */}
        <div className="mt-5 flex items-center justify-between gap-3 pt-3 border-t border-slate-800/60">
          <Link
            href={`/guilds/${guild.id}`}
            className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-colors"
          >
            View Lounge
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </Link>

          {memberStatus ? (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400 bg-emerald-950/40 px-3 py-1.5 rounded-lg border border-emerald-800/40">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Member
            </span>
          ) : (
            <button
              type="button"
              onClick={handleJoin}
              disabled={joining}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-pink-600 to-purple-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-md shadow-pink-600/20 hover:from-pink-500 hover:to-purple-500 transition-all disabled:opacity-50"
            >
              {joining ? "Joining..." : "Join Guild"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default GuildCard;

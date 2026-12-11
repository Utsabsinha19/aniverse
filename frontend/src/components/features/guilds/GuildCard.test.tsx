// @vitest-environment jsdom
import React from "react";
import { describe, expect, it, vi, afterEach } from "vitest";
import { render, screen, fireEvent, cleanup } from "@testing-library/react";
import { GuildCard } from "./GuildCard";
import type { Guild } from "@/core/clients/guilds";

const mockJoinGuildAction = vi.fn().mockResolvedValue({ success: true, alreadyMember: false });

vi.mock("@/app/actions/guild", () => ({
  joinGuildAction: (...args: any[]) => mockJoinGuildAction(...args),
}));

const sampleGuild: Guild = {
  id: "guild-1",
  name: "Gotei 13",
  description: "Soul Reapers defending the spirit realm.",
  banner_url: null,
  leader_id: "user-boss",
  is_private: false,
  member_count: 13,
  created_at: new Date().toISOString(),
};

describe("GuildCard Component", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("renders guild name, description, and member count", () => {
    render(<GuildCard guild={sampleGuild} />);
    expect(screen.getByText("Gotei 13")).toBeDefined();
    expect(screen.getByText("Soul Reapers defending the spirit realm.")).toBeDefined();
    expect(screen.getByText("13")).toBeDefined();
    expect(screen.getByText("Public")).toBeDefined();
  });

  it("handles join guild button click", async () => {
    render(<GuildCard guild={sampleGuild} isMember={false} />);
    const joinBtn = screen.getByRole("button", { name: /Join Guild/i });
    fireEvent.click(joinBtn);

    expect(mockJoinGuildAction).toHaveBeenCalledWith("guild-1");
  });
});

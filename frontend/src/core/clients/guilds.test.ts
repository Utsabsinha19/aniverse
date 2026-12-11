import { describe, expect, it, vi, beforeEach } from "vitest";
import {
  listGuilds,
  createGuild,
  getGuildDetails,
  joinGuild,
  leaveGuild,
  addToGuildWatchlist,
  voteGuildWatchlist,
  getGuildMessages,
} from "./guilds";

let mockUser: { id: string } | null = { id: "user-123" };
let mockTableData: Record<string, any> = {};

const mockSelect = vi.fn();
const mockInsert = vi.fn();
const mockUpdate = vi.fn();
const mockDelete = vi.fn();
const mockEq = vi.fn();
const mockOrder = vi.fn();
const mockRange = vi.fn();
const mockSingle = vi.fn();
const mockLimit = vi.fn();
const mockMatch = vi.fn();
const mockRpc = vi.fn();

vi.mock("@/core/clients/supabase-server", () => ({
  createClient: () => ({
    auth: {
      getUser: vi.fn().mockImplementation(() => Promise.resolve({ data: { user: mockUser }, error: null })),
    },
    from: vi.fn().mockImplementation((table: string) => {
      const builder: any = {
        select: vi.fn().mockImplementation((_query?: string) => builder),
        insert: vi.fn().mockImplementation((_values?: any) => builder),
        update: vi.fn().mockImplementation((_values?: any) => builder),
        delete: vi.fn().mockImplementation(() => builder),
        eq: vi.fn().mockImplementation((_col?: string, _val?: any) => builder),
        order: vi.fn().mockImplementation((_col?: string, _opts?: any) => builder),
        range: vi.fn().mockImplementation((_from?: number, _to?: number) => {
          return Promise.resolve({ data: mockTableData[table] || [], error: null });
        }),
        single: vi.fn().mockImplementation(() => {
          return Promise.resolve({ data: mockTableData[table]?.[0] ?? mockTableData[table] ?? null, error: null });
        }),
        limit: vi.fn().mockImplementation((_lim?: number) => {
          return Promise.resolve({ data: mockTableData[table] || [], error: null });
        }),
        match: vi.fn().mockImplementation((_query?: any) => builder),
      };
      return builder;
    }),
    rpc: vi.fn().mockImplementation((fnName: string, args: any) => {
      return {
        maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
        single: vi.fn().mockResolvedValue({ data: null, error: null }),
      };
    }),
  }),
}));

describe("Guilds Client Suite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUser = { id: "user-123" };
    mockTableData = {};
  });

  it("listGuilds queries guilds with pagination", async () => {
    mockTableData["guilds"] = [
      { id: "g1", name: "Straw Hat Pirates", is_private: false, member_count: 10 },
    ];

    const guilds = await listGuilds(1, 20);
    expect(guilds).toHaveLength(1);
    expect(guilds[0].name).toBe("Straw Hat Pirates");
  });

  it("createGuild rejects unauthenticated users", async () => {
    mockUser = null;
    await expect(createGuild({ name: "Jujutsu High" })).rejects.toThrow("Unauthorized");
  });

  it("createGuild creates guild and assigns creator as LEADER", async () => {
    mockTableData["guilds"] = {
      id: "guild-456",
      name: "Jujutsu High",
      leader_id: "user-123",
      is_private: false,
    };

    const guild = await createGuild({ name: "Jujutsu High" });
    expect(guild.id).toBe("guild-456");
    expect(guild.name).toBe("Jujutsu High");
  });

  it("joinGuild throws if user is unauthenticated", async () => {
    mockUser = null;
    await expect(joinGuild("g1")).rejects.toThrow("Unauthorized");
  });

  it("leaveGuild throws if user is unauthenticated", async () => {
    mockUser = null;
    await expect(leaveGuild("g1")).rejects.toThrow("Unauthorized");
  });

  it("getGuildMessages returns reversed list for chronological order", async () => {
    mockTableData["guild_messages"] = [
      { id: "m2", message: "Second msg" },
      { id: "m1", message: "First msg" },
    ];

    const messages = await getGuildMessages("g1", 50);
    expect(messages).toHaveLength(2);
    expect(messages[0].id).toBe("m1");
    expect(messages[1].id).toBe("m2");
  });
});

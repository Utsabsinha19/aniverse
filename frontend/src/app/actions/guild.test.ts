import { describe, expect, it, vi, beforeEach } from "vitest";
import { sendGuildMessage, joinGuildAction, createGuildAction } from "./guild";

let mockUser: { id: string } | null = { id: "user-123" };
let mockMembership: { role: string } | null = { role: "MEMBER" };

const mockInsert = vi.fn().mockResolvedValue({ error: null });
const mockSelect = vi.fn();
const mockRevalidateTag = vi.fn();
const mockRevalidatePath = vi.fn();

vi.mock("next/cache", () => ({
  revalidateTag: (...args: any[]) => mockRevalidateTag(...args),
  revalidatePath: (...args: any[]) => mockRevalidatePath(...args),
}));

vi.mock("@/core/clients/supabase-server", () => ({
  createClient: () => ({
    auth: {
      getUser: vi.fn().mockImplementation(() => Promise.resolve({ data: { user: mockUser } })),
    },
    from: vi.fn().mockImplementation((table: string) => {
      if (table === "guild_members") {
        return {
          select: vi.fn().mockReturnValue({
            match: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({ data: mockMembership, error: mockMembership ? null : new Error("Not found") }),
              maybeSingle: vi.fn().mockResolvedValue({ data: mockMembership, error: null }),
            }),
          }),
          insert: mockInsert,
        };
      }
      if (table === "guild_messages") {
        return { insert: mockInsert };
      }
      if (table === "guilds") {
        return {
          insert: vi.fn().mockReturnValue({
            select: vi.fn().mockReturnValue({
              single: vi.fn().mockResolvedValue({
                data: { id: "guild-999", name: "Pirates" },
                error: null,
              }),
            }),
          }),
        };
      }
      return {};
    }),
  }),
}));

describe("sendGuildMessage Server Action (Blueprint 2)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUser = { id: "user-123" };
    mockMembership = { role: "MEMBER" };
  });

  it("throws Unauthorized if user is not authenticated", async () => {
    mockUser = null;
    await expect(sendGuildMessage("guild-1", "Hello")).rejects.toThrow("Unauthorized");
  });

  it("throws Forbidden if user is not a guild member", async () => {
    mockMembership = null;
    await expect(sendGuildMessage("guild-1", "Hello")).rejects.toThrow("Forbidden");
  });

  it("successfully sends message when user is a member", async () => {
    const res = await sendGuildMessage("guild-1", "Hello Nakama!");
    expect(res).toEqual({ success: true });
    expect(mockInsert).toHaveBeenCalledWith(
      expect.objectContaining({
        guild_id: "guild-1",
        user_id: "user-123",
        message: "Hello Nakama!",
      })
    );
  });
});

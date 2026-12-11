import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET, POST, DELETE } from "./route";

// Mock supabase-server getUser and createClient
vi.mock("@/core/clients/supabase-server", () => ({
  getUser: vi.fn().mockResolvedValue({ id: "test-user-uuid" }),
  createClient: vi.fn().mockReturnValue({
    from: vi.fn().mockReturnValue({
      update: vi.fn().mockReturnValue({
        eq: vi.fn().mockResolvedValue({ data: null, error: null }),
      }),
    }),
  }),
}));

describe("POST /api/notifications/push-subscription", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("registers a valid web push subscription", async () => {
    const req = new Request("http://localhost:3000/api/notifications/push-subscription", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        origin: "http://localhost:3000",
      },
      body: JSON.stringify({
        endpoint: "https://fcm.googleapis.com/fcm/send/sample-token",
        keys: {
          p256dh: "BM6h6m8d...",
          auth: "auth-secret...",
        },
      }),
    });

    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(200);
    expect(json.registered).toBe(true);
  });

  it("rejects invalid push subscription payloads", async () => {
    const req = new Request("http://localhost:3000/api/notifications/push-subscription", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        origin: "http://localhost:3000",
      },
      body: JSON.stringify({
        endpoint: "not-a-valid-url",
      }),
    });

    const res = await POST(req);
    const json = await res.json();

    expect(res.status).toBe(400);
    expect(json.code).toBe("VALIDATION_ERROR");
  });

  it("checks subscription status via GET and removes via DELETE", async () => {
    // 1. GET checks status
    const getRes = await GET(new Request("http://localhost:3000/api/notifications/push-subscription"));
    const getJson = await getRes.json();
    expect(getRes.status).toBe(200);
    expect(typeof getJson.active).toBe("boolean");

    // 2. DELETE unregisters
    const delReq = new Request("http://localhost:3000/api/notifications/push-subscription", {
      method: "DELETE",
      headers: { origin: "http://localhost:3000" },
    });
    const delRes = await DELETE(delReq);
    const delJson = await delRes.json();
    expect(delRes.status).toBe(200);
    expect(delJson.unregistered).toBe(true);
  });
});

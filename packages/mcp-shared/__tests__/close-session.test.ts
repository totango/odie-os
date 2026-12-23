import { describe, expect, it, vi } from "vitest";
import { McpClient } from "../src/client.js";

describe("McpClient.closeSession", () => {
  const endpoint = "https://jarvis.example.com/api/jarvis/product-feedback/mcp";

  it("sends no DELETE when the server never issued a session id", async () => {
    const transport = { fetch: vi.fn(async () => new Response(null, { status: 404 })) };
    await new McpClient(endpoint, async () => "token", null, { transport }).closeSession();
    expect(transport.fetch).not.toHaveBeenCalled();
  });

  it("tolerates a 404 from a server that has no session to delete", async () => {
    const transport = { fetch: vi.fn(async (_url: string, _init: RequestInit) => new Response("gone", { status: 404 })) };
    const client = new McpClient(endpoint, async () => "token", "session-1", { transport });
    await expect(client.closeSession()).resolves.toBeUndefined();
    expect(transport.fetch).toHaveBeenCalledOnce();
    expect(transport.fetch.mock.calls[0]![1].method).toBe("DELETE");
    expect(client.sessionId).toBeNull();
  });
});

import { describe, expect, it } from "vitest";
import { PricemendPolicyProvider } from "../policy/pricemend-policy.provider";
import { PricemendMcpClient, PricemendMcpSource, type McpFetch } from "./pricemend-mcp";

const sse = (payload: unknown) => `event: message\ndata: ${JSON.stringify(payload)}\n\n`;
const toolReply = (id: number, body: unknown, isError = false) => sse({ jsonrpc: "2.0", id, result: { content: [{ type: "text", text: JSON.stringify(body) }], isError } });

function fakeServer(tools: Record<string, (args: Record<string, unknown>) => { body: unknown; isError?: boolean }>) {
  const log: { method: string; tool?: string; auth: string | undefined }[] = [];
  const impl: McpFetch = async (_url, init) => {
    const msg = JSON.parse(init.body) as { id?: number; method: string; params?: { name: string; arguments: Record<string, unknown> } };
    log.push({ method: msg.method, tool: msg.params?.name, auth: init.headers.Authorization });
    if (msg.method === "initialize") return { ok: true, status: 200, text: async () => sse({ jsonrpc: "2.0", id: msg.id, result: { capabilities: {} } }) };
    if (msg.method === "notifications/initialized") return { ok: true, status: 202, text: async () => "" };
    const out = tools[msg.params!.name]!(msg.params!.arguments);
    return { ok: true, status: 200, text: async () => toolReply(msg.id!, out.body, out.isError) };
  };
  return { impl, log };
}

describe("Pricemend over MCP", () => {
  it("initializes once, then reads find_store and return_deadline with the bearer key", async () => {
    const { impl, log } = fakeServer({
      find_store: () => ({ body: { matches: [{ id: "target", name: "Target", country: "US" }] } }),
      return_deadline: () => ({ body: { name: "Target", applies: true, deadline: "2027-03-18", standard_deadline: "2027-03-18", window_days: 90, confidence: "sourced", season: null } }),
    });
    const provider = new PricemendPolicyProvider(new PricemendMcpSource(new PricemendMcpClient("pm_test", impl)));
    const policy = await provider.lookup("Target", "2026-12-18");
    expect(policy).toMatchObject({ windowDays: 90, deadline: "2027-03-18", source: "pricemend" });
    expect(log.map((l) => l.tool ?? l.method)).toEqual(["initialize", "notifications/initialized", "find_store", "return_deadline"]);
    expect(log.every((l) => l.auth === "Bearer pm_test")).toBe(true);
    await provider.lookup("Target", "2026-12-19");
    expect(log.filter((l) => l.method === "initialize")).toHaveLength(1);
  });

  it("throws the server's message when a tool answers isError", async () => {
    const { impl } = fakeServer({ find_store: () => ({ body: { error: "bad query" }, isError: true }) });
    await expect(new PricemendMcpClient("k", impl).callTool("find_store", { query: "x" })).rejects.toThrow(/bad query/);
  });

  it("surfaces an HTTP failure so the REST fallback can take over", async () => {
    const impl: McpFetch = async () => ({ ok: false, status: 401, text: async () => "" });
    await expect(new PricemendMcpClient("k", impl).callTool("find_store", {})).rejects.toThrow(/HTTP 401/);
  });

  it("reads a plain JSON reply as well as an SSE one", async () => {
    const impl: McpFetch = async (_u, init) => {
      const msg = JSON.parse(init.body) as { id?: number; method: string };
      const body = msg.method === "tools/call" ? { jsonrpc: "2.0", id: msg.id, result: { content: [{ type: "text", text: '{"ok":true}' }] } } : { jsonrpc: "2.0", id: msg.id, result: {} };
      return { ok: true, status: 200, text: async () => JSON.stringify(body) };
    };
    await expect(new PricemendMcpClient("k", impl).callTool("anything", {})).resolves.toEqual({ ok: true });
  });
});

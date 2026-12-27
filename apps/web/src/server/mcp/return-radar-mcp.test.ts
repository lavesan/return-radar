import { describe, expect, it } from "vitest";
import type { ReturnPolicy } from "@repo/shared";
import { handleMcpMessage } from "./return-radar-mcp";

const POLICY: ReturnPolicy = { windowDays: 90, deadline: "2027-03-18", source: "pricemend", confidence: "estimated", note: "n" };
const provider = { lookup: async () => POLICY };
const call = (args: Record<string, unknown>, p = provider) => handleMcpMessage({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "return_deadline", arguments: args } }, p) as Promise<{ result: { isError?: boolean; content: { text: string }[] } }>;

describe("Return Radar MCP server", () => {
  it("initializes, lists its tool, and ignores notifications", async () => {
    expect(await handleMcpMessage({ id: 1, method: "initialize" }, provider)).toMatchObject({ result: { serverInfo: { name: "return-radar" } } });
    expect(await handleMcpMessage({ id: 2, method: "tools/list" }, provider)).toMatchObject({ result: { tools: [{ name: "return_deadline" }] } });
    expect(await handleMcpMessage({ id: 3, method: "ping" }, provider)).toMatchObject({ result: {} });
    expect(await handleMcpMessage({ method: "notifications/initialized" }, provider)).toBeNull();
  });

  it("answers return_deadline with the provider's policy", async () => {
    const reply = await call({ store: "Target", purchased: "2026-12-18" });
    expect(JSON.parse(reply.result.content[0]!.text)).toEqual(POLICY);
  });

  it("reports bad input as a tool error and a provider failure as the statutory estimate", async () => {
    expect((await call({ store: "", purchased: "x" })).result.isError).toBe(true);
    const down = { lookup: async () => { throw new Error("x"); } };
    expect(JSON.parse((await call({ store: "Target", purchased: "2026-12-18" }, down)).result.content[0]!.text)).toMatchObject({ source: "statutory" });
  });

  it("rejects unknown tools and methods", async () => {
    expect(await handleMcpMessage({ id: 1, method: "tools/call", params: { name: "nope" } }, provider)).toMatchObject({ error: { code: -32602 } });
    expect(await handleMcpMessage({ id: 1, method: "resources/list" }, provider)).toMatchObject({ error: { code: -32601 } });
  });
});

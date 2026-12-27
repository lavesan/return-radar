import type { DeadlineResponse, PricemendSource, SearchResponse } from "../policy/pricemend-policy.provider";

const MCP_URL = "https://pricemend.com/mcp";
const TIMEOUT_MS = 10_000;
const PROTOCOL_VERSION = "2025-03-26";

export type McpFetch = (url: string, init: { method: string; headers: Record<string, string>; body: string; signal: AbortSignal }) => Promise<{
  ok: boolean;
  status: number;
  text(): Promise<string>;
}>;

interface JsonRpcReply {
  result?: { content?: { type: string; text?: string }[]; isError?: boolean };
  error?: { message: string };
}

/** Streamable-HTTP replies arrive as plain JSON or as one SSE `data:` event; both carry a single JSON-RPC message. */
function parseReply(raw: string): JsonRpcReply {
  const data = raw
    .split("\n")
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trim())
    .join("");
  return JSON.parse(data || raw) as JsonRpcReply;
}

/**
 * Minimal MCP client for Pricemend's remote server (https://pricemend.com/mcp, Streamable HTTP, bearer key): `initialize`,
 * the `initialized` notification, then `tools/call`. The server is stateless, so there is no session to keep.
 */
export class PricemendMcpClient {
  private ready: Promise<void> | undefined;

  constructor(
    private readonly apiKey: string,
    private readonly fetchImpl: McpFetch = (url, init) => fetch(url, init),
    private readonly url = MCP_URL,
  ) {}

  /** Calls a tool and returns its JSON result. A tool-level error (`isError`) throws with the server's message. */
  async callTool<T>(name: string, args: Record<string, unknown>): Promise<T> {
    await (this.ready ??= this.initialize().catch((error) => {
      this.ready = undefined;
      throw error;
    }));
    const reply = await this.rpc({ jsonrpc: "2.0", id: Date.now(), method: "tools/call", params: { name, arguments: args } });
    const text = reply.result?.content?.find((c) => c.type === "text")?.text ?? "";
    if (reply.error || reply.result?.isError) throw new Error(`Pricemend MCP ${name} failed: ${reply.error?.message ?? text}`);
    return JSON.parse(text) as T;
  }

  private async initialize(): Promise<void> {
    await this.rpc({ jsonrpc: "2.0", id: 0, method: "initialize", params: { protocolVersion: PROTOCOL_VERSION, capabilities: {}, clientInfo: { name: "return-radar", version: "0.2.0" } } });
    await this.rpc({ jsonrpc: "2.0", method: "notifications/initialized" }, false);
  }

  private async rpc(message: object, expectReply = true): Promise<JsonRpcReply> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await this.fetchImpl(this.url, {
        method: "POST",
        headers: { Authorization: `Bearer ${this.apiKey}`, "Content-Type": "application/json", Accept: "application/json, text/event-stream" },
        body: JSON.stringify(message),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`Pricemend MCP answered HTTP ${res.status}`);
      return expectReply ? parseReply(await res.text()) : {};
    } finally {
      clearTimeout(timer);
    }
  }
}

/** The adapter's two reads, answered by the MCP tools `find_store` and `return_deadline`. */
export class PricemendMcpSource implements PricemendSource {
  constructor(private readonly client: PricemendMcpClient) {}

  search(query: string) {
    return this.client.callTool<SearchResponse>("find_store", { query });
  }

  deadline(storeId: string, purchasedAt: string) {
    return this.client.callTool<DeadlineResponse>("return_deadline", { store: storeId, purchased: purchasedAt });
  }
}

import { policyRequestSchema, statutoryFallback } from "@repo/shared";
import type { PolicyProvider } from "../policy/policy.tokens";

const PROTOCOL_VERSION = "2025-03-26";

const TOOLS = [
  {
    name: "return_deadline",
    description: "Last day to return a purchase: the store's return window and the deadline for a purchase date, from Pricemend (falls back to the statutory estimate for stores it does not cover).",
    inputSchema: {
      type: "object",
      properties: {
        store: { type: "string", description: "Store name, e.g. Target" },
        purchased: { type: "string", description: "Purchase date, YYYY-MM-DD" },
      },
      required: ["store", "purchased"],
    },
  },
];

interface RpcRequest {
  jsonrpc?: string;
  id?: number | string | null;
  method?: string;
  params?: { name?: string; arguments?: Record<string, unknown> };
}

const ok = (id: RpcRequest["id"], result: unknown) => ({ jsonrpc: "2.0", id: id ?? null, result });
const fail = (id: RpcRequest["id"], code: number, message: string) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });

/**
 * Return Radar's own MCP server (Streamable HTTP, stateless, JSON replies): one tool, `return_deadline`, answered by the same
 * policy provider the app uses — which itself reads Pricemend through Pricemend's MCP server. Notifications get no reply (`null`).
 */
export async function handleMcpMessage(message: RpcRequest, provider: PolicyProvider): Promise<object | null> {
  const { id, method } = message;
  if (id === undefined) return null; // a notification, e.g. notifications/initialized
  switch (method) {
    case "initialize":
      return ok(id, { protocolVersion: PROTOCOL_VERSION, capabilities: { tools: { listChanged: false } }, serverInfo: { name: "return-radar", version: "0.2.0" } });
    case "ping":
      return ok(id, {});
    case "tools/list":
      return ok(id, { tools: TOOLS });
    case "tools/call": {
      if (message.params?.name !== "return_deadline") return fail(id, -32602, `Unknown tool: ${message.params?.name ?? ""}`);
      const parsed = policyRequestSchema.safeParse({ store: message.params.arguments?.store, purchasedAt: message.params.arguments?.purchased });
      if (!parsed.success) return ok(id, { isError: true, content: [{ type: "text", text: parsed.error.issues.map((i) => i.message).join("; ") }] });
      let policy;
      try {
        policy = await provider.lookup(parsed.data.store, parsed.data.purchasedAt);
      } catch {
        policy = { ...statutoryFallback(), note: "Policy service unavailable — statutory deadline estimated." };
      }
      return ok(id, { content: [{ type: "text", text: JSON.stringify(policy) }] });
    }
    default:
      return fail(id, -32601, `Method not found: ${method ?? ""}`);
  }
}

import { getPolicyProvider } from "@/server/policy";
import { handleMcpMessage } from "@/server/mcp/return-radar-mcp";
import { RateLimiter } from "@/server/rate-limit";

export const dynamic = "force-dynamic";

const limiter = new RateLimiter(30, 10 * 60_000);

/** Return Radar's MCP endpoint (Streamable HTTP). Shares the rate limit with `/api/policy`'s budget through the same provider. */
export async function POST(request: Request): Promise<Response> {
  const caller = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  if (!limiter.take(caller)) return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32000, message: "Too many requests" } }, { status: 429 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, { status: 400 });
  }
  const reply = await handleMcpMessage(body, getPolicyProvider());
  return reply ? Response.json(reply) : new Response(null, { status: 202 });
}

/** Streamable HTTP servers that do not stream answer GET with 405. */
export function GET(): Response {
  return new Response(null, { status: 405, headers: { Allow: "POST" } });
}

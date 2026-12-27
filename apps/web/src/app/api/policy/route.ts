import { policyRequestSchema, statutoryFallback } from "@repo/shared";
import { log } from "@/server/log";
import { getPolicyProvider } from "@/server/policy";
import { RateLimiter } from "@/server/rate-limit";

export const dynamic = "force-dynamic";

const limiter = new RateLimiter(30, 10 * 60_000);

function callerOf(request: Request): string {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

/**
 * Server-side policy lookup — the ONLY place the Pricemend key is used. The browser sends `{ store, purchasedAt }` and gets
 * back a `ReturnPolicy`; any upstream failure degrades to the statutory fallback so adding a receipt never fails.
 */
export async function POST(request: Request): Promise<Response> {
  if (!limiter.take(callerOf(request))) {
    return Response.json({ error: "Muitas consultas — tente de novo em alguns minutos." }, { status: 429 });
  }
  const parsed = policyRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues.map((i) => i.message).join("; ") }, { status: 400 });
  }
  try {
    return Response.json(await getPolicyProvider().lookup(parsed.data.store, parsed.data.purchasedAt));
  } catch (error) {
    log.warn(`Policy lookup failed for "${parsed.data.store}":`, error);
    return Response.json({ ...statutoryFallback(), note: "Serviço de políticas indisponível — prazo legal estimado." });
  }
}

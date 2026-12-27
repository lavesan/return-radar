import { z } from "zod";

const serverEnvSchema = z.object({
  /** Optional: without it the app uses the built-in demo policies instead of calling Pricemend. */
  PRICEMEND_API_KEY: z.string().trim().optional(),
});

/** Server-only. Read lazily so importing this module never throws during the build. */
export function readServerEnv(source: Record<string, string | undefined> = process.env) {
  const parsed = serverEnvSchema.parse({ PRICEMEND_API_KEY: source.PRICEMEND_API_KEY || undefined });
  return { pricemendKey: parsed.PRICEMEND_API_KEY };
}

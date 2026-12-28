import { z } from "zod";
import { parseIsoDate } from "./deadline";

const isoDate = z.string().refine((v) => parseIsoDate(v) !== null, "Invalid date (use YYYY-MM-DD)");

export const createReceiptSchema = z.object({
  store: z.string().trim().min(1, "Enter the store").max(80),
  purchasedAt: isoDate,
  /** Raw pasted receipt / order e-mail text. */
  text: z.string().trim().min(3, "Paste the receipt text").max(20_000),
});
export type CreateReceiptInput = z.infer<typeof createReceiptSchema>;

/** What the server route needs to look up a store's return policy. */
export const policyRequestSchema = createReceiptSchema.pick({ store: true, purchasedAt: true });
export type PolicyRequest = z.infer<typeof policyRequestSchema>;

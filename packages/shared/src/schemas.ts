import { z } from "zod";
import { parseIsoDate } from "./deadline";

const isoDate = z.string().refine((v) => parseIsoDate(v) !== null, "Data inválida (use AAAA-MM-DD)");

export const createReceiptSchema = z.object({
  store: z.string().trim().min(1, "Informe a loja").max(80),
  purchasedAt: isoDate,
  /** Raw pasted receipt / order e-mail text. */
  text: z.string().trim().min(3, "Cole o texto do recibo").max(20_000),
});
export type CreateReceiptInput = z.infer<typeof createReceiptSchema>;

/** What the server route needs to look up a store's return policy. */
export const policyRequestSchema = createReceiptSchema.pick({ store: true, purchasedAt: true });
export type PolicyRequest = z.infer<typeof policyRequestSchema>;

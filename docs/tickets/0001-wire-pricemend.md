# 0001 — Wire the Pricemend policy provider

**Status:** done 2026-12-25 — adapter wired and verified against the live API (`/v1/search`, `/v1/deadline`). Now lives in `apps/web/src/server/policy/` (called only from `POST /api/policy`). Open follow-ups: the store-id/policy cache is in-memory per server instance (resets on a cold start), and Pricemend has no BR coverage (Brazilian stores are answered by `documented-store-policy.provider.ts` or the statutory fallback).

## Context
Return windows come from `PolicyProvider` (`apps/api/src/policy/`). `MockPolicyProvider` serves demo fixtures; `PricemendPolicyProvider` is a stub that throws. **Nothing in this repo has ever called the Pricemend API** — its request/response shape is unverified.

## Do
1. Create the key at pricemend.com; read the API reference for the return-policy / return-deadline endpoint.
2. Implement `PricemendPolicyProvider.lookup(store)` with `fetch`; map the answer to `ReturnPolicy` (`source: "pricemend"`; `confidence` `confirmed` only when the API says the policy is confirmed, otherwise `estimated`; keep its note/provenance).
3. Tests with a fake `fetch` (success, unknown store, 4xx/5xx, timeout). Keep the fallback: errors → `statutoryFallback()` (already in `ReceiptsService`).
4. Set `POLICY_PROVIDER=pricemend` and `PRICEMEND_API_KEY` in `apps/api/.env` (never commit the key). Free tier is 200 calls / 14 days — cache per store.
5. Show provenance in `ItemPanel` (it already renders `policySource`/`policyConfidence`).

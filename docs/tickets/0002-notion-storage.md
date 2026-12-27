# 0002 — Optional: Notion as a shared store

**Status:** parked (decided 2026-12-27: public demo = `localStorage` only).

Why not now: a Notion database behind a public URL would be **shared by every visitor**, so one recruiter would see (and could delete) another's receipts — and the owner's real purchases. `localStorage` is per-visitor, free and needs no secrets.

If wanted later, for the owner's private use only: add a `NotionReceiptStore` behind the same `receiptStore` interface, talk to Notion from a server route (token server-only), and gate it behind a login or a secret path. Do NOT point the public deploy at the owner's workspace.

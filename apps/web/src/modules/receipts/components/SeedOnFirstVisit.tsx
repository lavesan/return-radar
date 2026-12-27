"use client";

import { useEffect } from "react";
import { seedIfFirstVisit } from "../lib/seed";

/** Mount once near the root: gives a first-time visitor the built-in recent purchases (turn off with NEXT_PUBLIC_DEMO_SEED=0). */
export function SeedOnFirstVisit() {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_DEMO_SEED !== "0") seedIfFirstVisit();
  }, []);
  return null;
}

import { Suspense } from "react";
import { DeadlinesScreen } from "@/modules/receipts";

export default function Page() {
  // `useSearchParams` (the filter lives in the URL) needs a Suspense boundary for static prerendering.
  return (
    <Suspense>
      <DeadlinesScreen />
    </Suspense>
  );
}

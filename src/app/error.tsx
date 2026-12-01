"use client";

import { useEffect } from "react";
import Link from "next/link";
import { reloadOnceForChunkError } from "@/src/utils/chunkErrorRecovery";

// Catches client errors in page content. Header and footer (root layout) stay
// on screen; errors in the layout itself are handled by global-error.tsx.
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
    reloadOnceForChunkError(error);
  }, [error]);

  return (
    <main className="my-32 flex w-full justify-center px-5">
      <div className="max-w-lg text-center">
        <h1 className="text-3xl font-bold text-dark dark:text-light">
          Something went wrong loading this page
        </h1>
        <p className="mt-4 text-dark/70 dark:text-light/70">
          Please try again. If it keeps happening, refresh the page.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded-full bg-dark px-6 py-2.5 text-sm font-semibold text-light transition hover:opacity-90 dark:bg-light dark:text-dark"
          >
            Try again
          </button>
          <Link
            href="/"
            className="rounded-full border border-dark/20 px-6 py-2.5 text-sm font-semibold text-dark transition hover:bg-dark/5 dark:border-light/20 dark:text-light dark:hover:bg-light/5"
          >
            Go to home
          </Link>
        </div>
      </div>
    </main>
  );
}

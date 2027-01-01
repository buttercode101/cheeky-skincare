"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCw, House } from "lucide-react";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Keep the console useful in dev; never send anything anywhere.
    console.error("Cheeky recovered from a render error:", error);
  }, [error]);

  return (
    <div className="flex min-h-[62vh] items-center justify-center py-10">
      <section className="glass card-pad relative w-full max-w-xl overflow-hidden text-center" data-reveal>
        <div
          className="pointer-events-none absolute -right-14 -top-16 h-48 w-48 rounded-full opacity-70"
          style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--accent) 24%, transparent), transparent 70%)" }}
          aria-hidden="true"
        />
        <span className="kicker">Plot twist</span>
        <h1 className="page-title mt-2 text-[1.9rem] sm:text-[2.3rem]">
          That bit <span className="gradient-text">tripped over itself.</span>
        </h1>
        <p className="page-sub mx-auto mt-2 max-w-md">
          Nothing you saved is lost — your check-ins, shelf and routine live safely on this device. Give it another go, or head back to Today.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <button type="button" className="btn btn-primary" onClick={reset}>
            <RefreshCw size={17} /> Try again
          </button>
          <Link href="/" className="btn">
            <House size={17} /> Back to Today
          </Link>
        </div>
        {error.digest && <p className="faint mt-4 text-[0.72rem]">Reference: {error.digest}</p>}
      </section>
    </div>
  );
}

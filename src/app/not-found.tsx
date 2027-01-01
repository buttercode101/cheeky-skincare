import Link from "next/link";
import { Compass, House, ScanFace } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[62vh] items-center justify-center py-10">
      <section className="glass card-pad relative w-full max-w-xl overflow-hidden text-center">
        <div
          className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full opacity-70"
          style={{ background: "radial-gradient(circle, color-mix(in srgb, var(--accent) 24%, transparent), transparent 70%)" }}
          aria-hidden="true"
        />
        <span className="chip chip-accent">
          <Compass size={13} /> 404
        </span>
        <h1 className="page-title mt-3 text-[1.9rem] sm:text-[2.3rem]">
          This page went <span className="gradient-text">off-routine.</span>
        </h1>
        <p className="page-sub mx-auto mt-2 max-w-md">
          Nothing lives at this address — but your check-ins, shelf and routine are right where you left them. Let&apos;s get you back.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <Link href="/" className="btn btn-primary">
            <House size={17} /> Back to Today
          </Link>
          <Link href="/scan" className="btn">
            <ScanFace size={17} /> Take a check-in
          </Link>
        </div>
      </section>
    </div>
  );
}

"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChartNoAxesColumnIncreasing,
  FlaskConical,
  House,
  ListChecks,
  ScanFace,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { Brand, ThemeToggle, Toasts } from "./ui";

const DOCK_LEFT = [
  { href: "/", label: "Today", icon: House },
  { href: "/progress", label: "Progress", icon: ChartNoAxesColumnIncreasing },
];
const DOCK_RIGHT = [
  { href: "/products", label: "Shelf", icon: FlaskConical },
  { href: "/routine", label: "Routine", icon: ListChecks },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/products") return pathname === "/products" || pathname.startsWith("/products/");
  return pathname === href || pathname.startsWith(href + "/");
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      const onLoad = () => {
        navigator.serviceWorker.register("/sw.js").catch(() => undefined);
      };
      if (document.readyState === "complete") onLoad();
      else window.addEventListener("load", onLoad, { once: true });
      return () => window.removeEventListener("load", onLoad);
    }
  }, []);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-white focus:px-4 focus:py-2 focus:text-black"
      >
        Skip to content
      </a>
      <div className="page-wrap">
        <header className="topbar-glass glass">
          <Link href="/" aria-label="Cheeky home" className="flex items-center">
            <Brand />
          </Link>
          <div className="flex items-center gap-1.5">
            <span className="hidden items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[0.68rem] font-semibold sm:inline-flex" style={{ background: "var(--chip)", color: "var(--muted)", border: "1px solid var(--chip-border)" }} title="Your data lives on this device">
              <ShieldCheck size={13} style={{ color: "var(--mint)" }} />
              On-device
            </span>
            <ThemeToggle />
            <Link
              href="/settings"
              className="btn btn-icon btn-ghost"
              aria-label="Settings"
              aria-current={isActive(pathname, "/settings") ? "page" : undefined}
              style={isActive(pathname, "/settings") ? { background: "var(--chip)" } : undefined}
            >
              <Settings size={19} />
            </Link>
          </div>
        </header>
        <main id="main" className="app-main" style={{ paddingTop: 0 }}>
          <div key={pathname} className="rise">
            {children}
          </div>
        </main>
      </div>

      <nav className="dock-wrap" aria-label="Primary">
        <div className="dock">
          {DOCK_LEFT.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);
            return (
              <Link key={item.href} href={item.href} className="dock-item" data-active={active} aria-current={active ? "page" : undefined}>
                <Icon size={21} strokeWidth={active ? 2.2 : 1.8} />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <div className="dock-fab-wrap">
            <Link href="/scan" className="dock-fab" aria-label="New skin check-in" aria-current={isActive(pathname, "/scan") ? "page" : undefined}>
              <ScanFace size={28} strokeWidth={2} />
            </Link>
            <span className="dock-fab-label">Check-in</span>
          </div>
          {DOCK_RIGHT.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);
            return (
              <Link key={item.href} href={item.href} className="dock-item" data-active={active} aria-current={active ? "page" : undefined}>
                <Icon size={21} strokeWidth={active ? 2.2 : 1.8} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
      <Toasts />
    </>
  );
}

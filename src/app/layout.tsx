import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/components/AppProvider";
import AppShell from "@/components/AppShell";
import { Aurora } from "@/components/ui";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const body = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Cheeky — Skincare, clearly free.",
    template: "%s · Cheeky",
  },
  description:
    "Cheeky is a 100% free-forever, no-forced-login skincare companion: on-device photo check-ins, product & ingredient scanning, a personalised routine and progress tracking. Your data stays on your device — sync is optional and encrypted.",
  applicationName: "Cheeky",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Cheeky",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: ["/icons/icon-192.png"],
  },
  keywords: [
    "skincare",
    "skincare tracker",
    "routine builder",
    "ingredient checker",
    "free skincare app",
    "privacy",
    "no account",
    "on-device",
  ],
  openGraph: {
    title: "Cheeky — Skincare, clearly free.",
    description:
      "Free forever. No account. No nonsense. On-device skin check-ins, ingredient clarity and a routine that respects your brain (and your wallet).",
    type: "website",
    siteName: "Cheeky",
  },
  twitter: {
    card: "summary_large_image",
    title: "Cheeky — Skincare, clearly free.",
    description: "Free forever. No account. No nonsense.",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0912",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  maximumScale: 5,
};

const themeScript = `
(function(){
  try {
    var pref = localStorage.getItem('cheeky.theme') || 'dark';
    var light = pref === 'light' || (pref === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches);
    if (!light) document.documentElement.classList.add('dark');
    document.documentElement.style.colorScheme = light ? 'light' : 'dark';
  } catch (e) { document.documentElement.classList.add('dark'); }
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${display.variable} ${body.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Aurora />
        <AppProvider>
          <AppShell>{children}</AppShell>
        </AppProvider>
      </body>
    </html>
  );
}

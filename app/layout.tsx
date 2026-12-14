// app/layout.tsx  <- REPLACE
import type { Metadata, Viewport } from "next";
import "./globals.css";
import CommandPalette from "@/app/components/CommandPalette";
import Analytics from "@/app/components/Analytics";

export const metadata: Metadata = {
  title: "LearnOS: NCERT lessons and an AI tutor that shows its sources",
  description:
    "NCERT Mathematics for Classes 6 to 12, topic by topic, with figures you can change. Upload your own notes and study them with a tutor that cites where each answer comes from.",
  manifest: "/manifest.json",
};

// Fix: themeColor and viewport must be in generateViewport in Next.js 15+
export const viewport: Viewport = {
  themeColor: "#0f1e19",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Runs synchronously before React hydrates.
// Sets data-theme and data-dyslexia from localStorage so the correct
// theme is applied on first paint with no flash.
const themeScript = `(function(){try{
  var t=localStorage.getItem('learnos-theme')||'dark';
  var d=localStorage.getItem('learnos-dyslexia')==='true';
  document.documentElement.setAttribute('data-theme',t);
  document.documentElement.setAttribute('data-dyslexia',d?'true':'false');
}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // suppressHydrationWarning is intentional and correct here.
    // The inline script above changes data-theme/data-dyslexia before React
    // hydrates, so the client value will differ from the server-rendered default.
    // suppressHydrationWarning tells React to ignore this specific mismatch
    // on the root element only. This is the official Next.js pattern for themes.
    // See: https://nextjs.org/docs/app/building-your-application/styling/css-in-js
    <html
      lang="en"
      data-theme="dark"
      data-dyslexia="false"
      suppressHydrationWarning
    >
      <head>
        {/* The interface fonts are self-hosted in public/fonts (see app/globals.css). */}
        <link rel="preload" href="/fonts/anek-latin-var.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        {children}
        <CommandPalette />
        <Analytics />
      </body>
    </html>
  );
}

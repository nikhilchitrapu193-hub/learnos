import type { Metadata, Viewport } from "next";
import "./globals.css";
import CommandPalette from "@/app/components/CommandPalette";
import Analytics from "@/app/components/Analytics";

export const metadata: Metadata = {
  title: "LearnOS - AI Learning Platform",
  description: "Upload any study material and learn with an AI tutor that adapts to you",
  manifest: "/manifest.json",
};

// Fix: themeColor and viewport must be in generateViewport in Next.js 15+
export const viewport: Viewport = {
  themeColor: "#0d1117",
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
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link href="https://fonts.cdnfonts.com/css/opendyslexic" rel="stylesheet" />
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

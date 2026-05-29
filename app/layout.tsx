import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LearnOS - AI Learning Platform",
  description: "Upload any study material and learn with an AI tutor that adapts to you",
  manifest: "/manifest.json",
  themeColor: "#0d1117",
  viewport: "width=device-width, initial-scale=1, viewport-fit=cover",
};

// Script that runs BEFORE React hydration to prevent flash of wrong theme
// Reads from localStorage and applies data-theme + data-dyslexia to <html>
const themeScript = `
(function() {
  try {
    var theme = localStorage.getItem('learnos-theme') || 'dark';
    var dyslexia = localStorage.getItem('learnos-dyslexia') === 'true';
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-dyslexia', dyslexia ? 'true' : 'false');
  } catch(e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" data-dyslexia="false">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        {/* OpenDyslexic for dyslexia mode */}
        <link
          href="https://fonts.cdnfonts.com/css/opendyslexic"
          rel="stylesheet"
        />
        {/* Apply theme before paint to prevent flash */}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
        {children}
      </body>
    </html>
  );
}

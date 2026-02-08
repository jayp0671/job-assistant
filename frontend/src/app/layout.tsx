// frontend/src/app/layout.tsx
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Job Assistant",
  description: "AI-powered Job Application Assistant",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-black text-white">
        {/* Background layers */}
        <div className="fixed inset-0 bg-gradient-to-b from-zinc-950 via-black to-zinc-950" />
        <div className="fixed inset-0 bg-grid opacity-40" />

        {/* App content */}
        <div className="relative">{children}</div>
      </body>
    </html>
  );
}


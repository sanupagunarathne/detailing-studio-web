import type { Metadata } from "next";
import { Hanken_Grotesk } from "next/font/google";
import "../[lang]/globals.css";

const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", display: "swap" });

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

/** The admin pages have their own root layout: English only, no site header, never indexed. */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={hanken.variable}>
      <body className="min-h-svh bg-ink font-sans text-paper antialiased">{children}</body>
    </html>
  );
}

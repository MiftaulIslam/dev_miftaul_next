import type { Metadata, Viewport } from "next";
import { Geist_Mono, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "@/lib/seo";

const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"], display: "swap" });

// Only small labels use it, so it does not compete with the hero for bandwidth.
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap", preload: false });

export const metadata: Metadata = {
  // Resolves relative canonical, og:url and og:image paths against production.
  metadataBase: new URL(SITE_URL),
  title: { default: "Miftaul Islam Shuvro, Full Stack AI Engineer", template: `%s | ${SITE_NAME}` },
  description:
    "Full stack AI engineer in Dhaka building SaaS and AI products with React, Next.js, Node.js, NestJS, GraphQL and AWS.",
  applicationName: SITE_NAME,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f5f8" },
    { media: "(prefers-color-scheme: dark)", color: "#0c0f14" },
  ],
  viewportFit: "cover",
};

/** Applies a saved theme before first paint, so a reload never flashes the other one. */
const THEME_SCRIPT = `try{var t=localStorage.theme;if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // data-scroll-behavior lets Next turn smooth scrolling off during route changes.
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning className={`${spaceGrotesk.variable} ${geistMono.variable} antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh bg-page text-ink">{children}</body>
    </html>
  );
}

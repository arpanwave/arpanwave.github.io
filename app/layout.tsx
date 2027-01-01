import "@fontsource-variable/red-hat-display";
import "@fontsource-variable/red-hat-mono";
import "./globals.css";

import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata, Viewport } from "next";

import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import PersonSchema from "@/components/ui/PersonSchema";
import { site } from "@/lib/site";

const title = "Arpan Verma | Full-stack developer";
const image = { url: "/images/og-image.jpg", width: 1200, height: 630, alt: "Arpan Verma, full-stack developer" };

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: title, template: "%s | Arpan Verma" },
  description: site.description,
  openGraph: { title, description: site.description, type: "website", locale: "en_US", images: [image] },
  twitter: { card: "summary_large_image", title, description: site.description, images: [image.url] },
};

export const viewport: Viewport = { themeColor: "#060814" };

// The Resume link appears on its own once public/resume.pdf exists at build time.
const hasResume = existsSync(join(process.cwd(), "public", "resume.pdf"));

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a href="#main" className="sr-only z-[60] bg-ink p-4 font-semibold text-night focus:not-sr-only focus:fixed">Skip to content</a>
        <PersonSchema />
        <Navbar resumeHref={hasResume ? "/resume.pdf" : undefined} />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}

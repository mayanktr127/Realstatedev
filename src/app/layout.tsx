import type { Metadata } from "next";
import "./globals.css";
import { SmoothScroll } from "@/components/SmoothScroll";
import { ResidenceConfigProvider } from "@/components/ResidenceConfigProvider";

export const metadata: Metadata = {
  title: "MAREN — Four Lagoon Residences",
  description:
    "Lagoon waterfront residential showcase pairing exterior architectural films, interior video walkthroughs, stone materiality, and an interactive 3D daylight explorer.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[var(--bg-limewash)] text-[var(--ink-primary)] antialiased">
        <ResidenceConfigProvider>
          <SmoothScroll>{children}</SmoothScroll>
        </ResidenceConfigProvider>
      </body>
    </html>
  );
}


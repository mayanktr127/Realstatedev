import type { Metadata } from "next";
import { Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/SmoothScroll";
import { ResidenceConfigProvider } from "@/components/ResidenceConfigProvider";
import { ThemeProvider } from "@/components/ThemeProvider";

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-luxury",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MAREN — Four Lagoon Residences",
  description:
    "Lagoon waterfront residential showcase pairing exterior architectural films, interior video walkthroughs, stone materiality, and an interactive 3D daylight explorer.",
};

const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem("maren-theme");var d=s==="dark"||(s!=="light"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light";}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cormorantGaramond.variable}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-[var(--surface-primary)] text-[var(--ink-primary)] antialiased transition-colors duration-300">
        <ThemeProvider>
          <ResidenceConfigProvider>
            <SmoothScroll>{children}</SmoothScroll>
          </ResidenceConfigProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}


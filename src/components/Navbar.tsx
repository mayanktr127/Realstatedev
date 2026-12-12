"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { SITE_INFO } from "@/data/properties";
import {
  buildExplorerHref,
  useResidenceConfig,
} from "@/components/ResidenceConfigProvider";
import { useTheme } from "@/components/ThemeProvider";
import { handleHomeSectionClick } from "@/lib/navigation";

interface NavItem {
  label: string;
  sectionId?: string;
  isExplorer?: boolean;
}

const NAV_LINKS: NavItem[] = [
  { sectionId: "#arrival", label: "Walkthrough" },
  { isExplorer: true, label: "3D Model" },
  { sectionId: "#materials", label: "Materials" },
  { sectionId: "#interiors", label: "Interiors" },
  { sectionId: "#residences", label: "Residences" },
];

export function Navbar() {
  const pathname = usePathname();
  const isExplorerRoute = pathname === "/3d-model";
  const { selectedUnitId, wallFinishId, timberFinishId } = useResidenceConfig();
  const { theme, mounted, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const explorerHref = buildExplorerHref({
    unitId: selectedUnitId,
    wallFinishId,
    timberFinishId,
  });

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleHashClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    sectionId: string,
  ) => {
    handleHomeSectionClick(e, pathname, sectionId, () => setMenuOpen(false));
  };

  const isLightScrolled = scrolled;
  const isDark = mounted && theme === "dark";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,color,backdrop-filter] duration-300 ${
        isLightScrolled
          ? "border-b border-[#16171A]/12 bg-[#F4F0E8]/95 text-[#16171A] backdrop-blur-xl dark:border-white/10 dark:bg-[#0E0F12]/90 dark:text-[#F3EFE7]"
          : "border-b border-transparent bg-gradient-to-b from-[#16171A]/68 via-[#16171A]/28 to-transparent text-[#F4F0E8]"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-6 md:px-10">
        {/* Left: Architectural Wordmark + Location */}
        <div className="flex items-center gap-3.5">
          <Link
            href="/"
            onClick={(e) => handleHashClick(e, "#arrival")}
            className="font-display text-xl tracking-[-0.02em] transition-opacity duration-200 hover:opacity-80"
          >
            {SITE_INFO.brand}
          </Link>
          <span
            aria-hidden="true"
            className={`hidden h-3.5 w-px sm:inline-block ${
              isLightScrolled
                ? "bg-[#16171A]/20 dark:bg-white/20"
                : "bg-[#F4F0E8]/28"
            }`}
          />
          <span
            className={`hidden text-xs sm:inline ${
              isLightScrolled
                ? "text-[#4B4A46] dark:text-[#B4AFA3]"
                : "text-[#EAE4D8]/90"
            }`}
          >
            {SITE_INFO.location}
          </span>
        </div>

        {/* Center: Floating Glass Navigation Pill */}
        <nav
          aria-label="Primary navigation"
          className={`hidden items-center gap-1 rounded-full border p-1 backdrop-blur-md transition-colors duration-300 md:flex ${
            isLightScrolled
              ? "border-[#16171A]/10 bg-[#16171A]/[0.04] dark:border-white/12 dark:bg-white/[0.05]"
              : "border-white/15 bg-[#16171A]/48"
          }`}
        >
          {NAV_LINKS.map((link) => {
            if (link.isExplorer) {
              return (
                <Link
                  key="explorer"
                  href={explorerHref}
                  aria-current={isExplorerRoute ? "page" : undefined}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-200 lg:text-sm ${
                    isExplorerRoute
                      ? isLightScrolled
                        ? "bg-[#16171A] text-[#F4F0E8] dark:bg-[#E09338] dark:text-[#16171A]"
                        : "bg-[#E09338] text-[#16171A]"
                      : isLightScrolled
                        ? "text-[#16171A]/85 hover:bg-[#16171A]/8 hover:text-[#16171A] dark:text-[#EAE4D8]/85 dark:hover:bg-white/10 dark:hover:text-white"
                        : "text-[#EAE4D8]/90 hover:bg-white/12 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            }

            const sectionId = link.sectionId ?? "#arrival";
            return (
              <Link
                key={sectionId}
                href={`/${sectionId}`}
                onClick={(e) => handleHashClick(e, sectionId)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors duration-200 lg:text-sm ${
                  isLightScrolled
                    ? "text-[#16171A]/85 hover:bg-[#16171A]/8 hover:text-[#16171A] dark:text-[#EAE4D8]/85 dark:hover:bg-white/10 dark:hover:text-white"
                    : "text-[#EAE4D8]/90 hover:bg-white/12 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Theme Toggle, Primary Viewing CTA & Mobile Toggle */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            aria-pressed={isDark}
            title={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition-colors duration-200 active:scale-[0.97] ${
              isLightScrolled
                ? "border-[#16171A]/15 bg-[#16171A]/[0.04] text-[#16171A] hover:border-[#B86B1B] hover:text-[#B86B1B] dark:border-white/15 dark:bg-white/[0.06] dark:text-[#F3EFE7] dark:hover:border-[#E09338] dark:hover:text-[#E09338]"
                : "border-white/20 bg-[#16171A]/48 text-[#F4F0E8] hover:border-[#E09338] hover:text-[#E09338]"
            }`}
          >
            {isDark ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <Link
            href="/#booking"
            onClick={(e) => handleHashClick(e, "#booking")}
            className={`hidden items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-colors duration-200 active:scale-[0.98] md:inline-flex lg:text-sm ${
              isLightScrolled
                ? "border border-[#16171A]/15 bg-[#16171A] text-[#F4F0E8] hover:bg-[#B86B1B] dark:border-transparent dark:bg-[#E09338] dark:text-[#16171A] dark:hover:bg-[#EEA64F]"
                : "bg-[#F4F0E8] text-[#16171A] hover:bg-[#E09338]"
            }`}
          >
            <span>Book Viewing</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition-colors duration-200 md:hidden ${
              isLightScrolled
                ? "border-[#16171A]/20 bg-[#F4F0E8]/80 text-[#16171A] dark:border-white/15 dark:bg-[#15171C]/85 dark:text-[#F3EFE7]"
                : "border-white/25 bg-[#16171A]/48 text-[#F4F0E8]"
            }`}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="mx-4 mt-1 rounded-2xl border border-[#16171A]/14 bg-[#F4F0E8]/96 p-5 text-[#16171A] shadow-xl backdrop-blur-xl md:hidden dark:border-white/12 dark:bg-[#15171C]/96 dark:text-[#F3EFE7]"
        >
          <ul className="flex flex-col gap-3">
            {NAV_LINKS.map((link) => {
              if (link.isExplorer) {
                return (
                  <li key="explorer">
                    <Link
                      href={explorerHref}
                      aria-current={isExplorerRoute ? "page" : undefined}
                      onClick={() => setMenuOpen(false)}
                      className={`block rounded-lg px-3 py-2 text-base font-medium transition-colors ${
                        isExplorerRoute
                          ? "bg-[#16171A] text-[#F4F0E8] dark:bg-[#E09338] dark:text-[#16171A]"
                          : "hover:bg-[#16171A]/8 dark:hover:bg-white/10"
                      }`}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              }

              const sectionId = link.sectionId ?? "#arrival";
              return (
                <li key={sectionId}>
                  <Link
                    href={`/${sectionId}`}
                    onClick={(e) => handleHashClick(e, sectionId)}
                    className="block rounded-lg px-3 py-2 text-base font-medium transition-colors hover:bg-[#16171A]/8 dark:hover:bg-white/10"
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
            <li className="pt-2">
              <Link
                href="/#booking"
                onClick={(e) => handleHashClick(e, "#booking")}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#16171A] px-5 py-2.5 text-sm font-medium text-[#F4F0E8] dark:bg-[#E09338] dark:text-[#16171A]"
              >
                <span>Book Viewing</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

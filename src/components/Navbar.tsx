"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { SITE_INFO } from "@/data/properties";
import {
  buildExplorerHref,
  useResidenceConfig,
} from "@/components/ResidenceConfigProvider";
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

  const useLightHeader = isExplorerRoute || scrolled;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 border-b transition-colors duration-150 ${
        useLightHeader
          ? "border-[#16171A]/15 bg-[#F4F0E8]/95 text-[#16171A] backdrop-blur-md"
          : "border-white/15 bg-[#16171A]/55 text-[#F4F0E8] backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6 md:px-10">
        <div className="flex items-baseline gap-4">
          <Link
            href="/"
            onClick={(e) => handleHashClick(e, "#arrival")}
            className="font-display text-xl tracking-[-0.02em]"
          >
            {SITE_INFO.brand}
          </Link>
          <span
            className={`hidden text-xs sm:inline ${
              useLightHeader ? "text-[#4B4A46]" : "text-[#EAE4D8]/85"
            }`}
          >
            {SITE_INFO.location}
          </span>
        </div>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => {
            if (link.isExplorer) {
              return (
                <Link
                  key="explorer"
                  href={explorerHref}
                  aria-current={isExplorerRoute ? "page" : undefined}
                  className={`text-sm font-medium transition-opacity duration-200 hover:opacity-75 ${
                    isExplorerRoute
                      ? "underline decoration-[#B86B1B] decoration-2 underline-offset-8"
                      : ""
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
                className="text-sm font-medium transition-opacity duration-200 hover:opacity-70"
              >
                {link.label}
              </Link>
            );
          })}
          <Link
            href="/#booking"
            onClick={(e) => handleHashClick(e, "#booking")}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-transform duration-150 active:scale-[0.98] ${
              useLightHeader
                ? "bg-[#16171A] text-[#F4F0E8] hover:bg-[#B86B1B]"
                : "bg-[#E09338] text-[#16171A] hover:bg-[#F2AA52]"
            }`}
          >
            Book Viewing
          </Link>
        </nav>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-current/25 md:hidden"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-[#16171A]/15 bg-[#F4F0E8] px-6 py-5 text-[#16171A] md:hidden"
        >
          <ul className="flex flex-col gap-4">
            {NAV_LINKS.map((link) => {
              if (link.isExplorer) {
                return (
                  <li key="explorer">
                    <Link
                      href={explorerHref}
                      aria-current={isExplorerRoute ? "page" : undefined}
                      onClick={() => setMenuOpen(false)}
                      className={`block text-base font-medium ${
                        isExplorerRoute ? "text-[#B86B1B]" : ""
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
                    className="block text-base font-medium"
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link
                href="/#booking"
                onClick={(e) => handleHashClick(e, "#booking")}
                className="inline-flex rounded-full bg-[#16171A] px-5 py-2.5 text-sm font-medium text-[#F4F0E8]"
              >
                Book Viewing
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}

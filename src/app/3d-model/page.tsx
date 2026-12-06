import type { Metadata } from "next";
import { ExplorerPageClient } from "@/components/pages/ExplorerPageClient";

export const metadata: Metadata = {
  title: "3D Architectural Explorer — MAREN",
  description:
    "Interactive 3D architectural daylight explorer for the MAREN lagoon villa: inspect openings, toggle the roof cutaway, scrub coastal sun angles, and compare exterior finishes.",
};

export default function ThreeDModelPage() {
  return <ExplorerPageClient />;
}


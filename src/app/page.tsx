"use client";

import { Navbar } from "@/components/Navbar";
import { HeroScrollFilm } from "@/components/sections/HeroScrollFilm";
import { MaterialsBand } from "@/components/sections/MaterialsBand";
import { RoomsWalkthrough } from "@/components/sections/RoomsWalkthrough";
import { ResidencesTable } from "@/components/sections/ResidencesTable";
import { BookingSection } from "@/components/sections/BookingSection";
import { Footer } from "@/components/Footer";
import { useResidenceConfig } from "@/components/ResidenceConfigProvider";

export default function HomePage() {
  const {
    selectedUnitId,
    setSelectedUnitId,
    wallFinishId,
    setWallFinishId,
    timberFinishId,
    setTimberFinishId,
  } = useResidenceConfig();

  const scrollToSection = (selector: string) => {
    const el = document.querySelector<HTMLElement>(selector);
    if (!el) return;
    if (window.__marenLenis) {
      window.__marenLenis.scrollTo(el, { offset: -64 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleBookUnit = (unitId: string) => {
    setSelectedUnitId(unitId);
    scrollToSection("#booking");
  };

  return (
    <>
      <Navbar />
      <main>
        <HeroScrollFilm />
        <MaterialsBand
          selectedUnitId={selectedUnitId}
          wallFinishId={wallFinishId}
          timberFinishId={timberFinishId}
          onChangeWallFinish={setWallFinishId}
          onChangeTimberFinish={setTimberFinishId}
        />
        <RoomsWalkthrough />
        <ResidencesTable
          selectedUnitId={selectedUnitId}
          wallFinishId={wallFinishId}
          timberFinishId={timberFinishId}
          onSelectUnit={setSelectedUnitId}
          onBookUnit={handleBookUnit}
        />
        <BookingSection
          selectedUnitId={selectedUnitId}
          onSelectUnit={setSelectedUnitId}
        />
      </main>
      <Footer />
    </>
  );
}

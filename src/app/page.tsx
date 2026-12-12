"use client";

import { Navbar } from "@/components/Navbar";
import { HeroScrollFilm } from "@/components/sections/HeroScrollFilm";
import { MaterialsBand } from "@/components/sections/MaterialsBand";
import { StoryManifestoSection } from "@/components/sections/StoryManifestoSection";
import { RoomsWalkthrough } from "@/components/sections/RoomsWalkthrough";
import { NeighbourhoodHighlights } from "@/components/sections/NeighbourhoodHighlights";
import { EngineeringJournalSection } from "@/components/sections/EngineeringJournalSection";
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
    currency,
    setCurrency,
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
        <StoryManifestoSection />
        <RoomsWalkthrough />
        <NeighbourhoodHighlights />
        <EngineeringJournalSection />
        <ResidencesTable
          selectedUnitId={selectedUnitId}
          wallFinishId={wallFinishId}
          timberFinishId={timberFinishId}
          currency={currency}
          onChangeCurrency={setCurrency}
          onSelectUnit={setSelectedUnitId}
          onBookUnit={handleBookUnit}
        />
        <BookingSection
          selectedUnitId={selectedUnitId}
          wallFinishId={wallFinishId}
          timberFinishId={timberFinishId}
          currency={currency}
          onSelectUnit={setSelectedUnitId}
        />
      </main>
      <Footer />
    </>
  );
}

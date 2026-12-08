"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  TIMBER_FINISHES,
  VILLA_UNITS,
  WALL_FINISHES,
  type CurrencyCode,
} from "@/data/properties";

export interface ResidenceConfigState {
  selectedUnitId: string;
  wallFinishId: string;
  timberFinishId: string;
  currency: CurrencyCode;
  setSelectedUnitId: (id: string) => void;
  setWallFinishId: (id: string) => void;
  setTimberFinishId: (id: string) => void;
  setCurrency: (currency: CurrencyCode) => void;
  applyConfigFromParams: (params: URLSearchParams) => string | null;
}

const ResidenceConfigContext = createContext<ResidenceConfigState | null>(null);

export function buildExplorerHref(options?: {
  unitId?: string;
  wallFinishId?: string;
  timberFinishId?: string;
  hotspotId?: string;
}): string {
  const qs = new URLSearchParams();
  if (options?.unitId) qs.set("unit", options.unitId);
  if (options?.wallFinishId) qs.set("wall", options.wallFinishId);
  if (options?.timberFinishId) qs.set("timber", options.timberFinishId);
  if (options?.hotspotId) qs.set("hotspot", options.hotspotId);
  const query = qs.toString();
  return query ? `/3d-model?${query}` : "/3d-model";
}

export function ResidenceConfigProvider({ children }: { children: ReactNode }) {
  const [selectedUnitId, setSelectedUnitId] = useState("villa-4");
  const [wallFinishId, setWallFinishId] = useState("limewash");
  const [timberFinishId, setTimberFinishId] = useState("oiled-teak");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");

  const applyConfigFromParams = useCallback((params: URLSearchParams) => {
    const unit = params.get("unit");
    if (unit && VILLA_UNITS.some((u) => u.id === unit)) {
      setSelectedUnitId(unit);
    }

    const wall = params.get("wall");
    if (wall && WALL_FINISHES.some((w) => w.id === wall)) {
      setWallFinishId(wall);
    }

    const timber = params.get("timber");
    if (timber && TIMBER_FINISHES.some((t) => t.id === timber)) {
      setTimberFinishId(timber);
    }

    return params.get("hotspot");
  }, []);

  const value = useMemo(
    () => ({
      selectedUnitId,
      wallFinishId,
      timberFinishId,
      currency,
      setSelectedUnitId,
      setWallFinishId,
      setTimberFinishId,
      setCurrency,
      applyConfigFromParams,
    }),
    [
      selectedUnitId,
      wallFinishId,
      timberFinishId,
      currency,
      applyConfigFromParams,
    ],
  );

  return (
    <ResidenceConfigContext.Provider value={value}>
      {children}
    </ResidenceConfigContext.Provider>
  );
}

export function useResidenceConfig() {
  const ctx = useContext(ResidenceConfigContext);
  if (!ctx) {
    throw new Error(
      "useResidenceConfig must be used within ResidenceConfigProvider",
    );
  }
  return ctx;
}


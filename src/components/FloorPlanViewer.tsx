"use client";

import { useState } from "react";
import { Compass, Download, Layers } from "lucide-react";
import {
  TIMBER_FINISHES,
  VILLA_FLOOR_PLANS,
  VILLA_UNITS,
  WALL_FINISHES,
  type CurrencyCode,
  type FloorPlanRoom,
} from "@/data/properties";
import { downloadVillaBrochurePdf } from "@/lib/brochurePdf";

interface FloorPlanViewerProps {
  unitId: string;
  wallFinishId?: string;
  timberFinishId?: string;
  currency?: CurrencyCode;
  onSelectUnit?: (unitId: string) => void;
}

function getRoomFill(kind: FloorPlanRoom["kind"]) {
  switch (kind) {
    case "water":
      return { fill: "rgba(42, 92, 122, 0.42)", stroke: "#7CE8FF" };
    case "deck":
      return { fill: "rgba(184, 107, 27, 0.24)", stroke: "#E09338" };
    case "stair":
      return { fill: "rgba(224, 147, 56, 0.16)", stroke: "#F6BA6F" };
    case "suite":
      return { fill: "rgba(244, 240, 232, 0.14)", stroke: "#F4F0E8" };
    case "living":
    case "dining":
    default:
      return { fill: "rgba(234, 228, 216, 0.09)", stroke: "#D5CEC0" };
  }
}

export function FloorPlanViewer({
  unitId,
  wallFinishId = WALL_FINISHES[0].id,
  timberFinishId = TIMBER_FINISHES[0].id,
  currency = "USD",
  onSelectUnit,
}: FloorPlanViewerProps) {
  const [level, setLevel] = useState<"ground" | "upper">("ground");
  const [hoveredRoomId, setHoveredRoomId] = useState<string | null>(null);

  const unit = VILLA_UNITS.find((u) => u.id === unitId) ?? VILLA_UNITS[3];
  const spec = VILLA_FLOOR_PLANS[unit.id] ?? VILLA_FLOOR_PLANS["villa-4"];
  const rooms = level === "ground" ? spec.groundRooms : spec.upperRooms;
  const activeRoom = rooms.find((r) => r.id === hoveredRoomId) ?? rooms[0];

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5 rounded-2xl border border-white/14 bg-[#141519] p-4 text-[#F4F0E8] shadow-2xl sm:p-6">
      {/* Top Header & Level Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-4">
        <div>
          <p className="font-mono-tabular text-xs text-[#E09338]">
            {unit.name} · {spec.plotDims} Plot · Azimuth {unit.azimuthDeg}° W
          </p>
          <h3 className="font-display text-xl sm:text-2xl">
            Measured Architectural Floor Plans
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onSelectUnit && (
            <div className="inline-flex items-center gap-1 rounded-full border border-white/12 bg-black/35 p-1">
              {VILLA_UNITS.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => onSelectUnit(u.id)}
                  className={`rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                    u.id === unit.id
                      ? "bg-[#F4F0E8] text-[#16171A]"
                      : "text-[#EAE4D8]/80 hover:text-white"
                  }`}
                >
                  {u.name}
                </button>
              ))}
            </div>
          )}

          <div
            role="tablist"
            aria-label="Select floor plan level"
            className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/40 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={level === "ground"}
              onClick={() => setLevel("ground")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                level === "ground"
                  ? "bg-[#E09338] text-[#16171A]"
                  : "text-[#EAE4D8]/85 hover:text-white"
              }`}
            >
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ground ({spec.groundTotalSqm} m²)</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={level === "upper"}
              onClick={() => setLevel("upper")}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                level === "upper"
                  ? "bg-[#E09338] text-[#16171A]"
                  : "text-[#EAE4D8]/85 hover:text-white"
              }`}
            >
              <span>Upper ({spec.upperTotalSqm} m²)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: SVG Blueprint Canvas + Schedule Sidebar */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="relative overflow-hidden rounded-xl border border-white/12 bg-[#0D1117] p-3 lg:col-span-8">
          <svg
            viewBox="0 0 430 345"
            role="img"
            aria-label={`${unit.name} ${level} architectural floor plan with room dimensions`}
            className="h-auto w-full"
          >
            {/* Subtle Architectural Grid Lines */}
            <defs>
              <pattern
                id="fp-grid"
                width="24"
                height="24"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 24 0 L 0 0 0 24"
                  fill="none"
                  stroke="rgba(234,228,216,0.06)"
                  strokeWidth="0.7"
                />
              </pattern>
            </defs>
            <rect width="430" height="345" fill="url(#fp-grid)" />

            {/* West Lagoon Water Margin at bottom */}
            <rect
              x="28"
              y="265"
              width="374"
              height="68"
              rx="6"
              fill="rgba(20, 66, 87, 0.35)"
              stroke="rgba(124, 232, 255, 0.25)"
              strokeDasharray="4 4"
            />
            <text
              x="215"
              y="324"
              textAnchor="middle"
              fill="#7CE8FF"
              fontSize="9"
              fontFamily="monospace"
            >
              WEST PENINSULA LAGOON · {unit.azimuthDeg}° SUNSET AXIS
            </text>

            {/* Outer Property Boundary Envelope */}
            <rect
              x="40"
              y="88"
              width="350"
              height="182"
              fill="none"
              stroke="rgba(244,240,232,0.28)"
              strokeWidth="1.2"
              strokeDasharray="5 3"
            />

            {/* Individual Architectural Rooms */}
            {rooms.map((room) => {
              const style = getRoomFill(room.kind);
              const isSelected = activeRoom?.id === room.id;
              return (
                <g
                  key={room.id}
                  onMouseEnter={() => setHoveredRoomId(room.id)}
                  onClick={() => setHoveredRoomId(room.id)}
                  className="cursor-pointer"
                >
                  <rect
                    x={room.x}
                    y={room.y}
                    width={room.w}
                    height={room.h}
                    rx="3"
                    fill={style.fill}
                    stroke={isSelected ? "#E09338" : style.stroke}
                    strokeWidth={isSelected ? 2 : 1.1}
                  />
                  <text
                    x={room.x + room.w / 2}
                    y={room.y + room.h / 2 - 4}
                    textAnchor="middle"
                    fill="#F4F0E8"
                    fontSize="7.4"
                    fontWeight="600"
                  >
                    {room.label}
                  </text>
                  <text
                    x={room.x + room.w / 2}
                    y={room.y + room.h / 2 + 8}
                    textAnchor="middle"
                    fill="#E09338"
                    fontSize="7"
                    fontFamily="monospace"
                  >
                    {room.dims} · {room.areaSqm}m²
                  </text>
                </g>
              );
            })}

            {/* North + Sunset Compass Rose */}
            <g transform="translate(384, 44)">
              <circle
                cx="0"
                cy="0"
                r="20"
                fill="rgba(22,23,26,0.85)"
                stroke="rgba(234,228,216,0.25)"
              />
              <line
                x1="0"
                y1="-15"
                x2="0"
                y2="12"
                stroke="#EAE4D8"
                strokeWidth="1"
              />
              <polygon points="0,-17 -3,-10 3,-10" fill="#E09338" />
              <text
                x="0"
                y="-23"
                textAnchor="middle"
                fill="#EAE4D8"
                fontSize="7.5"
                fontFamily="monospace"
              >
                N
              </text>
              <line
                x1="0"
                y1="0"
                x2="-13"
                y2="10"
                stroke="#E09338"
                strokeWidth="1.5"
                strokeDasharray="2 2"
              />
              <text
                x="-16"
                y="19"
                textAnchor="middle"
                fill="#E09338"
                fontSize="6.8"
                fontFamily="monospace"
              >
                {unit.azimuthDeg}°W
              </text>
            </g>

            {/* Plan Title Key */}
            <text
              x="40"
              y="38"
              fill="#F4F0E8"
              fontSize="11.5"
              fontWeight="600"
            >
              {unit.name.toUpperCase()} —{" "}
              {level === "ground" ? "GROUND PAVILION" : "UPPER SUITE"}
            </text>
            <text
              x="40"
              y="54"
              fill="#B8B2A6"
              fontSize="8"
              fontFamily="monospace"
            >
              1:100 SCHEMATIC · BUILT {unit.builtSqm} m² · DECK {spec.terraceTotalSqm} m²
            </text>
          </svg>
        </div>

        {/* Room Schedule & Download Column */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-4">
          <div className="space-y-3">
            {activeRoom && (
              <div className="rounded-xl border border-[#E09338]/40 bg-[#1B1D24] p-4">
                <span className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#E09338]">
                  Selected Zone
                </span>
                <h4 className="font-display mt-1 text-lg text-[#F4F0E8]">
                  {activeRoom.label}
                </h4>
                <p className="font-mono-tabular mt-1 text-xs text-[#EAE4D8]">
                  Dimensions: {activeRoom.dims} · Area: {activeRoom.areaSqm} m²
                </p>
              </div>
            )}

            <ul className="divide-y divide-white/10 rounded-xl border border-white/12 bg-white/[0.02]">
              {rooms.map((r) => {
                const isSel = activeRoom?.id === r.id;
                return (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => setHoveredRoomId(r.id)}
                      className={`flex w-full items-center justify-between gap-2 px-3.5 py-2.5 text-left text-xs transition-colors ${
                        isSel
                          ? "bg-[#E09338]/15 text-[#F4F0E8]"
                          : "text-[#EAE4D8]/85 hover:bg-white/[0.04]"
                      }`}
                    >
                      <span className="font-medium">{r.label}</span>
                      <span className="font-mono-tabular text-[#E09338]">
                        {r.areaSqm} m²
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="space-y-2.5 border-t border-white/12 pt-3">
            <div className="font-mono-tabular flex items-center justify-between text-xs text-[#B8B2A6]">
              <span className="inline-flex items-center gap-1.5">
                <Compass className="h-3.5 w-3.5 text-[#E09338]" aria-hidden="true" />
                <span>Total Terrace &amp; Pool</span>
              </span>
              <span className="text-[#F4F0E8]">{spec.terraceTotalSqm} m²</span>
            </div>

            <button
              type="button"
              onClick={() =>
                downloadVillaBrochurePdf({
                  unit,
                  currency,
                  wallFinishId,
                  timberFinishId,
                })
              }
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#E09338] px-4 py-2.5 text-xs font-semibold text-[#16171A] transition-colors hover:bg-[#EEA64F]"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export {unit.name} Floor Plan PDF</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


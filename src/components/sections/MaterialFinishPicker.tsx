"use client";

import { TIMBER_FINISHES, WALL_FINISHES } from "@/data/properties";

interface MaterialFinishPickerProps {
  wallFinishId: string;
  timberFinishId: string;
  onChangeWallFinish: (id: string) => void;
  onChangeTimberFinish: (id: string) => void;
}

export function MaterialFinishPicker({
  wallFinishId,
  timberFinishId,
  onChangeWallFinish,
  onChangeTimberFinish,
}: MaterialFinishPickerProps) {
  const activeWall =
    WALL_FINISHES.find((w) => w.id === wallFinishId) ?? WALL_FINISHES[0];
  const activeTimber =
    TIMBER_FINISHES.find((t) => t.id === timberFinishId) ?? TIMBER_FINISHES[0];

  return (
    <div className="space-y-10">
      <div>
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="text-lg font-semibold tracking-[-0.01em]">
            Envelope Stone &amp; Plaster
          </h3>
          <span className="font-mono-tabular text-xs text-[var(--ink-secondary)]">
            Roughness {activeWall.roughness.toFixed(2)}
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {WALL_FINISHES.map((finish) => {
            const selected = finish.id === wallFinishId;
            return (
              <button
                key={finish.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onChangeWallFinish(finish.id)}
                className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors ${
                  selected
                    ? "border-[var(--ink-primary)] bg-[var(--surface-elevated)] dark:border-[var(--sun-amber-bright)]"
                    : "border-[var(--hairline-dark)] bg-transparent hover:bg-[var(--surface-elevated)]/60"
                }`}
              >
                <span
                  className="h-8 w-8 rounded-full border border-[var(--hairline-strong)]"
                  style={{ backgroundColor: finish.swatchHex }}
                  aria-hidden="true"
                />
                <span className="mt-3 text-sm font-semibold">{finish.name}</span>
                <span className="mt-1 text-xs text-[var(--ink-secondary)]">
                  {finish.origin}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
          {activeWall.description}
        </p>
      </div>

      <div className="border-t border-[var(--hairline-dark)] pt-8">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="text-lg font-semibold tracking-[-0.01em]">
            Decking &amp; Vertical Timber Louvers
          </h3>
          <span className="font-mono-tabular text-xs text-[var(--ink-secondary)]">
            Roughness {activeTimber.roughness.toFixed(2)}
          </span>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {TIMBER_FINISHES.map((finish) => {
            const selected = finish.id === timberFinishId;
            return (
              <button
                key={finish.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onChangeTimberFinish(finish.id)}
                className={`flex items-start gap-3.5 rounded-xl border p-4 text-left transition-colors ${
                  selected
                    ? "border-[var(--ink-primary)] bg-[var(--surface-elevated)] dark:border-[var(--sun-amber-bright)]"
                    : "border-[var(--hairline-dark)] bg-transparent hover:bg-[var(--surface-elevated)]/60"
                }`}
              >
                <span
                  className="mt-0.5 h-8 w-8 shrink-0 rounded-full border border-[var(--hairline-strong)]"
                  style={{ backgroundColor: finish.swatchHex }}
                  aria-hidden="true"
                />
                <div>
                  <span className="block text-sm font-semibold">
                    {finish.name}
                  </span>
                  <span className="mt-0.5 block text-xs text-[var(--ink-secondary)]">
                    {finish.origin}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-secondary)]">
          {activeTimber.description}
        </p>
      </div>
    </div>
  );
}


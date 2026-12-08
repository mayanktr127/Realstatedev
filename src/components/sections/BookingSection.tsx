"use client";

import { useMemo, useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import {
  SITE_INFO,
  VIEWING_DAYS,
  VIEWING_SLOTS,
  VILLA_UNITS,
} from "@/data/properties";

interface BookingSectionProps {
  selectedUnitId: string;
  onSelectUnit: (unitId: string) => void;
}

export function BookingSection({
  selectedUnitId,
  onSelectUnit,
}: BookingSectionProps) {
  const [selectedDay, setSelectedDay] = useState<string>(VIEWING_DAYS[0]);
  const [selectedSlotId, setSelectedSlotId] = useState<string>(
    VIEWING_SLOTS[1].id,
  );
  const [visitorName, setVisitorName] = useState("");
  const [copied, setCopied] = useState(false);

  const selectedUnit = useMemo(
    () => VILLA_UNITS.find((u) => u.id === selectedUnitId) ?? VILLA_UNITS[3],
    [selectedUnitId],
  );

  const selectedSlot = useMemo(
    () =>
      VIEWING_SLOTS.find((s) => s.id === selectedSlotId) ?? VIEWING_SLOTS[1],
    [selectedSlotId],
  );

  const draftedMessage = useMemo(() => {
    const greeting = visitorName.trim()
      ? `Hello, my name is ${visitorName.trim()}.`
      : "Hello MAREN Residences team,";
    const intent =
      selectedUnit.status === "Available"
        ? `I would like to schedule a private viewing for ${selectedUnit.name} (${selectedUnit.orientation})`
        : `I would like to register interest / waitlist information for ${selectedUnit.name} (currently ${selectedUnit.status})`;
    return `${greeting} ${intent} on ${selectedDay} during the ${selectedSlot.label} window.`;
  }, [visitorName, selectedUnit, selectedDay, selectedSlot]);

  const whatsappHref = useMemo(
    () =>
      `https://wa.me/${SITE_INFO.whatsappNumber}?text=${encodeURIComponent(
        draftedMessage,
      )}`,
    [draftedMessage],
  );

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(draftedMessage);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="booking"
      className="border-t border-[var(--hairline-dark)] bg-[var(--surface-primary)] py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl leading-[1.12] tracking-[-0.02em] sm:text-5xl">
              Visit During the Last Hours of Light
            </h2>
            <p className="mt-4 max-w-[55ch] text-base leading-relaxed text-[var(--ink-secondary)]">
              Private lagoon tours run Friday through Sunday so visitors experience the sun descending across the water terrace and interior travertine walls firsthand.
            </p>
            <p className="mt-6 rounded-xl border border-[var(--hairline-dark)] bg-[var(--surface-secondary)] p-4 text-xs leading-relaxed text-[var(--ink-secondary)]">
              Demonstration Note: Sales WhatsApp number, availability statuses, and guide prices shown on this showcase are illustrative placeholders ready to be linked to live project inventory.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--hairline-dark)] bg-[var(--surface-secondary)] p-6 sm:p-8 lg:col-span-7">
            <div className="space-y-7">
              {/* Step 1: Select Residence */}
              <div>
                <span className="block text-sm font-semibold text-[var(--ink-primary)]">
                  Select Residence
                </span>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-4">
                  {VILLA_UNITS.map((unit) => {
                    const active = unit.id === selectedUnit.id;
                    return (
                      <button
                        key={unit.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => onSelectUnit(unit.id)}
                        className={`rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                          active
                            ? "border-[#16171A] bg-[#16171A] text-[#F4F0E8] dark:border-[#E09338] dark:bg-[#241E15] dark:text-[#F3EFE7]"
                            : "border-[var(--hairline-dark)] bg-[var(--surface-elevated)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)]/45"
                        }`}
                      >
                        <span className="block text-sm font-semibold">
                          {unit.name}
                        </span>
                        <span
                          className={`mt-0.5 block text-xs ${
                            active
                              ? "text-[var(--sun-amber-bright)]"
                              : "text-[var(--ink-secondary)]"
                          }`}
                        >
                          {unit.status}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Preferred Day */}
              <div>
                <span className="block text-sm font-semibold text-[var(--ink-primary)]">
                  Preferred Viewing Day
                </span>
                <div className="mt-3 flex flex-wrap gap-2.5">
                  {VIEWING_DAYS.map((day) => {
                    const active = day === selectedDay;
                    return (
                      <button
                        key={day}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedDay(day)}
                        className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                          active
                            ? "border-[#16171A] bg-[#16171A] text-[#F4F0E8] dark:border-[#E09338] dark:bg-[#241E15] dark:text-[#F3EFE7]"
                            : "border-[var(--hairline-dark)] bg-[var(--surface-elevated)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)]/45"
                        }`}
                      >
                        {day}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Solar Light Window */}
              <div>
                <span className="block text-sm font-semibold text-[var(--ink-primary)]">
                  Preferred Light Window
                </span>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-3">
                  {VIEWING_SLOTS.map((slot) => {
                    const active = slot.id === selectedSlotId;
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setSelectedSlotId(slot.id)}
                        className={`rounded-lg border p-3 text-left transition-colors ${
                          active
                            ? "border-[#16171A] bg-[#16171A] text-[#F4F0E8] dark:border-[#E09338] dark:bg-[#241E15] dark:text-[#F3EFE7]"
                            : "border-[var(--hairline-dark)] bg-[var(--surface-elevated)] text-[var(--ink-primary)] hover:border-[var(--ink-primary)]/45"
                        }`}
                      >
                        <span className="font-mono-tabular block text-xs font-medium">
                          {slot.label}
                        </span>
                        <span
                          className={`mt-1 block text-xs ${
                            active
                              ? "text-[#B8B2A6] dark:text-[#CFC8BC]"
                              : "text-[var(--ink-secondary)]"
                          }`}
                        >
                          {slot.solarNote}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Name */}
              <div>
                <label
                  htmlFor="visitor-name-input"
                  className="block text-sm font-semibold text-[var(--ink-primary)]"
                >
                  Your Name (optional)
                </label>
                <input
                  id="visitor-name-input"
                  type="text"
                  value={visitorName}
                  onChange={(e) => setVisitorName(e.target.value)}
                  placeholder="Enter your name to personalize the message"
                  className="mt-2 w-full rounded-lg border border-[var(--hairline-dark)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)]/65"
                />
              </div>

              {/* Live Drafted Message Preview + WhatsApp Launch */}
              <div className="rounded-lg border border-[var(--hairline-dark)] bg-[var(--surface-elevated)] p-4">
                <span className="block text-xs font-medium text-[var(--ink-secondary)]">
                  Prepared WhatsApp Message
                </span>
                <p
                  aria-live="polite"
                  className="mt-2 text-sm leading-relaxed text-[var(--ink-primary)]"
                >
                  {draftedMessage}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-5 py-3 text-sm font-medium text-[var(--btn-primary-fg)] transition-colors hover:bg-[var(--btn-primary-hover-bg)]"
                >
                  <span>Send Viewing Request on WhatsApp</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={copyMessage}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--hairline-dark)] bg-[var(--surface-elevated)] px-4 py-3 text-sm font-medium text-[var(--ink-primary)] hover:border-[var(--ink-primary)]"
                >
                  {copied ? (
                    <>
                      <Check
                        className="h-4 w-4 text-[var(--sun-amber)]"
                        aria-hidden="true"
                      />
                      <span>Copied Message</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>Copy Inquiry</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}


"use client";

import { useMemo, useState, type FormEvent } from "react";
import {
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Send,
} from "lucide-react";
import {
  formatGuidePrice,
  SITE_INFO,
  TIMBER_FINISHES,
  VIEWING_SLOTS,
  VILLA_UNITS,
  WALL_FINISHES,
  type CurrencyCode,
} from "@/data/properties";
import { downloadVillaBrochurePdf } from "@/lib/brochurePdf";

interface BookingSectionProps {
  selectedUnitId: string;
  wallFinishId: string;
  timberFinishId: string;
  currency: CurrencyCode;
  onSelectUnit: (unitId: string) => void;
}

function getDefaultDateValue(): string {
  const target = new Date();
  target.setDate(target.getDate() + 3);
  return target.toISOString().split("T")[0];
}

export function BookingSection({
  selectedUnitId,
  wallFinishId,
  timberFinishId,
  currency,
  onSelectUnit,
}: BookingSectionProps) {
  const [preferredDate, setPreferredDate] = useState<string>(
    getDefaultDateValue,
  );
  const [selectedSlotId, setSelectedSlotId] = useState<string>(
    VIEWING_SLOTS[1].id,
  );
  const [visitorName, setVisitorName] = useState("");
  const [visitorEmail, setVisitorEmail] = useState("");
  const [visitorPhone, setVisitorPhone] = useState("");
  const [visitorNotes, setVisitorNotes] = useState("");
  const [copied, setCopied] = useState(false);
  const [downloadedBrochure, setDownloadedBrochure] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const selectedUnit = useMemo(
    () => VILLA_UNITS.find((u) => u.id === selectedUnitId) ?? VILLA_UNITS[3],
    [selectedUnitId],
  );

  const selectedSlot = useMemo(
    () =>
      VIEWING_SLOTS.find((s) => s.id === selectedSlotId) ?? VIEWING_SLOTS[1],
    [selectedSlotId],
  );

  const activeWall =
    WALL_FINISHES.find((w) => w.id === wallFinishId) ?? WALL_FINISHES[0];
  const activeTimber =
    TIMBER_FINISHES.find((t) => t.id === timberFinishId) ?? TIMBER_FINISHES[0];

  const draftedMessage = useMemo(() => {
    const greeting = visitorName.trim()
      ? `Hello, my name is ${visitorName.trim()}.`
      : "Hello MAREN Residences team,";
    const intent =
      selectedUnit.status === "Available"
        ? `I would like to schedule a private viewing for ${selectedUnit.name} (${selectedUnit.orientation}, ${formatGuidePrice(selectedUnit.priceUsd, currency)})`
        : `I would like to register interest / waitlist information for ${selectedUnit.name} (currently ${selectedUnit.status})`;
    const datePart = preferredDate ? `on ${preferredDate}` : "this weekend";
    const contactPart = visitorEmail.trim()
      ? ` Reply to ${visitorEmail.trim()}${visitorPhone.trim() ? ` / ${visitorPhone.trim()}` : ""}.`
      : "";
    return `${greeting} ${intent} ${datePart} during the ${selectedSlot.label} window (Envelope: ${activeWall.name} + ${activeTimber.name}).${contactPart}`;
  }, [
    visitorName,
    visitorEmail,
    visitorPhone,
    selectedUnit,
    currency,
    preferredDate,
    selectedSlot,
    activeWall.name,
    activeTimber.name,
  ]);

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

  const handleDownloadBrochure = () => {
    downloadVillaBrochurePdf({
      unit: selectedUnit,
      currency,
      wallFinishId,
      timberFinishId,
    });
    setDownloadedBrochure(true);
    window.setTimeout(() => setDownloadedBrochure(false), 3000);
  };

  const handleSubmitInquiry = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setFormError(null);

    const nameTrimmed = visitorName.trim();
    const emailTrimmed = visitorEmail.trim();
    if (!nameTrimmed) {
      setFormError("Please enter your full name to register your viewing request.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      setFormError("Please enter a valid email address so we can send the dossier.");
      return;
    }

    const code = `MRN-${selectedUnit.id.replace("villa-", "V")}-${Math.floor(1000 + Math.random() * 9000)}`;
    setSubmittedRef(code);
  };

  return (
    <section
      id="booking"
      className="border-t border-[var(--hairline-dark)] bg-[var(--surface-primary)] py-20 md:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-6 md:px-10">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left: Narrative + Instant PDF Brochure & Floor Plan Card */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-3xl leading-[1.12] tracking-[-0.02em] sm:text-5xl">
              Visit During the Last Hours of Light
            </h2>
            <p className="mt-4 max-w-[55ch] text-base leading-relaxed text-[var(--ink-secondary)]">
              Private lagoon tours run daily by appointment so visitors experience the sun descending across the water terrace and interior travertine walls firsthand.
            </p>

            {/* Instant Floor Plan & Brochure Download Card */}
            <div className="mt-8 rounded-xl border border-[var(--hairline-dark)] bg-[var(--surface-secondary)] p-5">
              <div className="flex items-start gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--hairline-dark)] bg-[var(--surface-elevated)] text-[var(--sun-amber)]">
                  <FileText className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                    {selectedUnit.name} Architectural Dossier &amp; Floor Plan
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    Includes ground floor schematic, infinity pool layout,{" "}
                    {activeWall.name} + {activeTimber.name} finishes, and{" "}
                    {currency} pricing.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleDownloadBrochure}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-[var(--ink-primary)]/25 bg-[var(--surface-elevated)] px-4 py-2.5 text-xs font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--sun-amber)] sm:text-sm"
              >
                {downloadedBrochure ? (
                  <>
                    <Check
                      className="h-4 w-4 text-[var(--sun-amber)]"
                      aria-hidden="true"
                    />
                    <span>Downloaded {selectedUnit.name} PDF Brochure</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" aria-hidden="true" />
                    <span>
                      Download {selectedUnit.name} Floor Plan &amp; Brochure (PDF)
                    </span>
                  </>
                )}
              </button>
            </div>

            <p className="mt-4 rounded-xl border border-[var(--hairline-dark)] bg-[var(--surface-secondary)] p-4 text-xs leading-relaxed text-[var(--ink-secondary)]">
              Demonstration Note: Availability statuses, guide prices ({currency}), and booking submissions are client-side showcase previews ready to connect to your CRM webhook.
            </p>
          </div>

          {/* Right: Structured Viewing & Inquiry Form + WhatsApp Launch */}
          <div className="rounded-xl border border-[var(--hairline-dark)] bg-[var(--surface-secondary)] p-6 sm:p-8 lg:col-span-7">
            <form onSubmit={handleSubmitInquiry} noValidate className="space-y-6">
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
                        onClick={() => {
                          onSelectUnit(unit.id);
                          setSubmittedRef(null);
                        }}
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

              {/* Step 2: Calendar Date & Contact Details */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="visitor-name-input"
                    className="block text-sm font-semibold text-[var(--ink-primary)]"
                  >
                    Full Name <span className="text-[var(--sun-amber)]">*</span>
                  </label>
                  <input
                    id="visitor-name-input"
                    type="text"
                    required
                    value={visitorName}
                    onChange={(e) => setVisitorName(e.target.value)}
                    placeholder="e.g. Aarav Mehta"
                    className="mt-2 w-full rounded-lg border border-[var(--hairline-dark)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)]/65"
                  />
                </div>

                <div>
                  <label
                    htmlFor="visitor-email-input"
                    className="block text-sm font-semibold text-[var(--ink-primary)]"
                  >
                    Email Address{" "}
                    <span className="text-[var(--sun-amber)]">*</span>
                  </label>
                  <input
                    id="visitor-email-input"
                    type="email"
                    required
                    value={visitorEmail}
                    onChange={(e) => setVisitorEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="mt-2 w-full rounded-lg border border-[var(--hairline-dark)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)]/65"
                  />
                </div>

                <div>
                  <label
                    htmlFor="visitor-phone-input"
                    className="block text-sm font-semibold text-[var(--ink-primary)]"
                  >
                    Phone / WhatsApp (optional)
                  </label>
                  <input
                    id="visitor-phone-input"
                    type="tel"
                    value={visitorPhone}
                    onChange={(e) => setVisitorPhone(e.target.value)}
                    placeholder="+971 50 000 0000"
                    className="mt-2 w-full rounded-lg border border-[var(--hairline-dark)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)]/65"
                  />
                </div>

                <div>
                  <label
                    htmlFor="preferred-date-input"
                    className="block text-sm font-semibold text-[var(--ink-primary)]"
                  >
                    Preferred Viewing Date
                  </label>
                  <div className="relative mt-2">
                    <Calendar
                      className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--sun-amber)]"
                      aria-hidden="true"
                    />
                    <input
                      id="preferred-date-input"
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="font-mono-tabular w-full rounded-lg border border-[var(--hairline-dark)] bg-[var(--surface-elevated)] py-2.5 pr-3.5 pl-10 text-sm text-[var(--ink-primary)]"
                    />
                  </div>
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

              {/* Optional Inquiry Notes */}
              <div>
                <label
                  htmlFor="visitor-notes-input"
                  className="block text-sm font-semibold text-[var(--ink-primary)]"
                >
                  Notes or Questions (optional)
                </label>
                <textarea
                  id="visitor-notes-input"
                  rows={2}
                  value={visitorNotes}
                  onChange={(e) => setVisitorNotes(e.target.value)}
                  placeholder="Request floor plan walkthrough, finish samples, or virtual tour link..."
                  className="mt-2 w-full rounded-lg border border-[var(--hairline-dark)] bg-[var(--surface-elevated)] px-3.5 py-2.5 text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-secondary)]/65"
                />
              </div>

              {formError && (
                <p
                  role="alert"
                  className="rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300"
                >
                  {formError}
                </p>
              )}

              {submittedRef && (
                <div
                  role="status"
                  className="rounded-lg border border-[var(--sun-amber)]/55 bg-[var(--surface-elevated)] p-4"
                >
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--sun-amber)]"
                      aria-hidden="true"
                    />
                    <div className="text-xs leading-relaxed">
                      <p className="font-semibold text-[var(--ink-primary)]">
                        Inquiry Registered · Reference{" "}
                        <span className="font-mono-tabular text-[var(--sun-amber)]">
                          {submittedRef}
                        </span>
                      </p>
                      <p className="mt-1 text-[var(--ink-secondary)]">
                        {selectedUnit.name} viewing on{" "}
                        <span className="font-mono-tabular">
                          {preferredDate || "upcoming weekend"}
                        </span>{" "}
                        ({selectedSlot.label}) prepared for {visitorName.trim()} (
                        {visitorEmail.trim()}). You may also download the PDF
                        dossier or send directly on WhatsApp below.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Live Drafted Message Preview */}
              <div className="rounded-lg border border-[var(--hairline-dark)] bg-[var(--surface-elevated)] p-4">
                <span className="block text-xs font-medium text-[var(--ink-secondary)]">
                  Prepared Inquiry Summary
                </span>
                <p
                  aria-live="polite"
                  className="mt-1.5 text-xs leading-relaxed text-[var(--ink-primary)] sm:text-sm"
                >
                  {draftedMessage}
                </p>
              </div>

              {/* Actions: Direct Lead Submit + WhatsApp + Copy */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--btn-primary-bg)] px-5 py-3 text-sm font-medium text-[var(--btn-primary-fg)] transition-colors hover:bg-[var(--btn-primary-hover-bg)]"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Submit Viewing Request</span>
                </button>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--hairline-dark)] bg-[var(--surface-elevated)] px-4 py-3 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--sun-amber)]"
                >
                  <span>WhatsApp Concierge</span>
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
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

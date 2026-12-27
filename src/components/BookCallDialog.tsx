"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

const WEEKDAYS = ["S", "M", "T", "W", "T", "F", "S"] as const;
const TIME_SLOTS = ["10:00 AM", "12:30 PM", "4:00 PM", "6:30 PM", "8:30 PM"] as const;

const SLOT_MINUTES: Record<string, number> = {
  "10:00 AM": 10 * 60,
  "12:30 PM": 12 * 60 + 30,
  "4:00 PM": 16 * 60,
  "6:30 PM": 18 * 60 + 30,
  "8:30 PM": 20 * 60 + 30,
};

const COUNTRY_CODES = [
  { code: "+91", label: "IN +91" },
  { code: "+1", label: "US +1" },
  { code: "+44", label: "UK +44" },
  { code: "+61", label: "AU +61" },
  { code: "+971", label: "AE +971" },
  { code: "+65", label: "SG +65" },
  { code: "+49", label: "DE +49" },
  { code: "+33", label: "FR +33" },
  { code: "+81", label: "JP +81" },
  { code: "+86", label: "CN +86" },
  { code: "+55", label: "BR +55" },
] as const;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ReservedSlot {
  date: string;
  time: string;
}

interface BookCallDialogProps {
  open: boolean;
  onClose: () => void;
  isLight: boolean;
}

function getIstNow(): { date: Date; dateStr: string; minutes: number } {
  const istMs = Date.now() + 330 * 60 * 1000;
  const ist = new Date(istMs);
  const year = ist.getUTCFullYear();
  const month = ist.getUTCMonth();
  const day = ist.getUTCDate();
  const minutes = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  const date = new Date(year, month, day);
  const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return { date, dateStr, minutes };
}

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatMonthYear(date: Date): string {
  return date.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function formatSelectedDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function BookCallDialog({ open, onClose, isLight }: BookCallDialogProps) {
  const istNow = useMemo(() => getIstNow(), []);
  const defaultSelected = useMemo(() => {
    const tomorrow = new Date(istNow.date);
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow;
  }, [istNow.date]);

  const [viewMonth, setViewMonth] = useState<Date>(
    () => new Date(defaultSelected.getFullYear(), defaultSelected.getMonth(), 1)
  );
  const [selectedDate, setSelectedDate] = useState<Date | null>(defaultSelected);
  const [selectedSlot, setSelectedSlot] = useState<string | null>("6:30 PM");
  const [reservedSlots, setReservedSlots] = useState<ReservedSlot[]>([]);
  const [step, setStep] = useState<"pick" | "details" | "success">("pick");

  // Step 2 details (preserved when navigating back and forth)
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [countryCode, setCountryCode] = useState("+91");
  const [phone, setPhone] = useState("");
  const [discussion, setDiscussion] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);

  const reservedSet = useMemo(() => {
    const set = new Set<string>();
    for (const s of reservedSlots) {
      set.add(`${s.date}|${s.time}`);
    }
    return set;
  }, [reservedSlots]);

  const isSlotUnavailable = useCallback(
    (date: Date, slot: string): boolean => {
      const iso = toIsoDate(date);
      if (iso < istNow.dateStr) return true;
      if (iso === istNow.dateStr) {
        const currentIst = getIstNow();
        const mins = SLOT_MINUTES[slot] ?? 0;
        if (mins <= currentIst.minutes) return true;
      }
      return reservedSet.has(`${iso}|${slot}`);
    },
    [istNow.dateStr, reservedSet]
  );

  const isDayFullyUnavailable = useCallback(
    (date: Date): boolean => {
      if (toIsoDate(date) < istNow.dateStr) return true;
      return TIME_SLOTS.every((slot) => isSlotUnavailable(date, slot));
    },
    [istNow.dateStr, isSlotUnavailable]
  );

  // Fetch reserved slots whenever the modal opens
  useEffect(() => {
    if (!open) return;
    let active = true;

    fetch("/api/book-call", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { reservedSlots?: ReservedSlot[] } | null) => {
        if (!active || !data?.reservedSlots) return;
        const nextReserved = data.reservedSlots;
        setReservedSlots(nextReserved);
        if (selectedDate && selectedSlot) {
          const dateIso = toIsoDate(selectedDate);
          const isTaken = (slot: string) =>
            nextReserved.some((r) => r.date === dateIso && r.time === slot);
          if (isTaken(selectedSlot)) {
            const firstAvailable = TIME_SLOTS.find((slot) => !isTaken(slot));
            setSelectedSlot(firstAvailable ?? null);
          }
        }
      })
      .catch(() => {
        // Keep calendar usable if availability fetch fails
      });

    return () => {
      active = false;
    };
  }, [open, selectedDate, selectedSlot]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (open && step === "details") {
      const timer = window.setTimeout(() => {
        nameInputRef.current?.focus();
      }, 60);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [open, step]);

  const canGoPrevMonth =
    viewMonth.getFullYear() > istNow.date.getFullYear() ||
    (viewMonth.getFullYear() === istNow.date.getFullYear() &&
      viewMonth.getMonth() > istNow.date.getMonth());

  const calendarDays = useMemo(() => {
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const cells: Array<Date | null> = Array<null>(firstWeekday).fill(null);
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push(new Date(year, month, day));
    }
    return cells;
  }, [viewMonth]);

  const handlePrevMonth = () => {
    if (!canGoPrevMonth) return;
    setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setViewMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const canContinue = Boolean(
    selectedDate && selectedSlot && !isSlotUnavailable(selectedDate, selectedSlot)
  );

  const summaryText =
    selectedDate && selectedSlot
      ? `${formatSelectedDate(selectedDate)} · ${selectedSlot}`
      : selectedDate
      ? `${formatSelectedDate(selectedDate)} · Select a slot`
      : "Select a date & slot";

  const handleDone = () => {
    setStep("pick");
    setError(null);
    onClose();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || !selectedDate || !selectedSlot) return;

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const digitsOnly = phone.replace(/\D/g, "");
    const fullPhone = `${countryCode}${digitsOnly}`;
    const trimmedDiscussion = discussion.trim();

    if (!trimmedName) {
      setError("Please enter your full name.");
      nameInputRef.current?.focus();
      return;
    }

    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    const totalDigits = fullPhone.replace(/\D/g, "").length;
    if (!digitsOnly || totalDigits < 7 || totalDigits > 15) {
      setError("Please enter a valid phone number.");
      return;
    }

    setError(null);
    setSubmitting(true);

    try {
      const bookingDateIso = toIsoDate(selectedDate);
      const response = await fetch("/api/book-call", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          phone: `${countryCode} ${phone.trim()}`,
          discussion: trimmedDiscussion,
          booking_date: bookingDateIso,
          booking_time: selectedSlot,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        if (response.status === 409) {
          setReservedSlots((prev) => [
            ...prev,
            { date: bookingDateIso, time: selectedSlot },
          ]);
        }
        setError(data.error ?? "Could not request call. Please try again.");
        return;
      }

      setReservedSlots((prev) => [
        ...prev,
        { date: bookingDateIso, time: selectedSlot },
      ]);
      setName("");
      setEmail("");
      setPhone("");
      setDiscussion("");
      setStep("success");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const inputClassName = isLight
    ? "w-full rounded-[10px] border border-black/12 bg-black/[0.03] px-3.5 py-2 text-[13px] text-[#171717] placeholder:text-black/40 outline-none transition-colors focus:border-black/55 focus:bg-black/[0.04]"
    : "w-full rounded-[10px] border border-white/[0.12] bg-white/[0.03] px-3.5 py-2 text-[13px] text-white placeholder:text-white/40 outline-none transition-colors focus:border-white/75 focus:bg-white/[0.05]";

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.div
            key="book-call-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="fixed inset-0 z-[38] bg-black/25 backdrop-blur-[1px]"
            aria-hidden="true"
          />

          <motion.div
            key="book-call-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="book-call-title"
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 380, damping: 30, mass: 0.8 }}
            className={`fixed bottom-[4px] left-1/2 z-[39] w-[min(450px,calc(100vw-24px))] -translate-x-1/2 origin-bottom rounded-[24px] px-5 pt-5 pb-[80px] backdrop-blur-2xl ${
              isLight
                ? "border border-black/12 bg-white/92 text-[#171717] shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_24px_60px_rgba(0,0,0,0.16)]"
                : "border border-white/[0.12] bg-[#0a0a0c]/88 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.16),0_24px_60px_rgba(0,0,0,0.82)]"
            }`}
          >
            <AnimatePresence mode="wait">
              {step === "pick" ? (
                <motion.div
                  key="step-pick"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.16 }}
                >
                  <h2
                    id="book-call-title"
                    className={`font-title text-[24px] font-medium leading-tight tracking-tight ${
                      isLight ? "text-[#171717]" : "text-[#f5f0e6]"
                    }`}
                  >
                    Book a call
                  </h2>
                  <p
                    className={`mt-1 text-[13px] ${
                      isLight ? "text-black/60" : "text-white/60"
                    }`}
                  >
                    Pick a day and a slot (IST). I&apos;ll confirm with a calendar invite.
                  </p>

                  {/* Month header */}
                  <div className="mt-4 flex items-center justify-between">
                    <span
                      className={`text-[14px] font-semibold tracking-tight ${
                        isLight ? "text-[#171717]" : "text-white"
                      }`}
                    >
                      {formatMonthYear(viewMonth)}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={handlePrevMonth}
                        disabled={!canGoPrevMonth}
                        aria-label="Previous month"
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-lg transition ${
                          canGoPrevMonth
                            ? isLight
                              ? "text-black/70 hover:bg-black/5 hover:text-black"
                              : "text-white/70 hover:bg-white/10 hover:text-white"
                            : isLight
                            ? "cursor-not-allowed text-black/20"
                            : "cursor-not-allowed text-white/20"
                        }`}
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNextMonth}
                        aria-label="Next month"
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-lg transition ${
                          isLight
                            ? "text-black/70 hover:bg-black/5 hover:text-black"
                            : "text-white/70 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Weekday labels */}
                  <div className="mt-3 grid grid-cols-7 text-center text-[11px] font-medium tracking-wider">
                    {WEEKDAYS.map((day, idx) => (
                      <span
                        key={`${day}-${idx}`}
                        className={isLight ? "text-black/40" : "text-white/40"}
                      >
                        {day}
                      </span>
                    ))}
                  </div>

                  {/* Calendar days */}
                  <div className="mt-1.5 grid grid-cols-7 gap-y-1 text-center">
                    {calendarDays.map((date, idx) => {
                      if (!date) {
                        return <span key={`empty-${idx}`} className="h-8" />;
                      }

                      const isDisabled = isDayFullyUnavailable(date);
                      const isToday = isSameDay(date, istNow.date);
                      const isSelected = Boolean(selectedDate && isSameDay(date, selectedDate));

                      return (
                        <div key={date.toISOString()} className="flex items-center justify-center">
                          <button
                            type="button"
                            disabled={isDisabled}
                            onClick={() => {
                              setSelectedDate(date);
                              if (!selectedSlot || isSlotUnavailable(date, selectedSlot)) {
                                const firstOpen = TIME_SLOTS.find(
                                  (slot) => !isSlotUnavailable(date, slot)
                                );
                                setSelectedSlot(firstOpen ?? null);
                              }
                            }}
                            aria-label={date.toDateString()}
                            aria-pressed={isSelected}
                            className={`inline-flex h-8 w-11 items-center justify-center rounded-lg text-[13px] tabular-nums transition ${
                              isSelected
                                ? isLight
                                  ? "bg-[#171717] font-semibold text-white shadow-sm"
                                  : "bg-[#f3efe6] font-semibold text-[#171717] shadow-sm"
                                : isDisabled
                                ? isLight
                                  ? "cursor-not-allowed text-black/25"
                                  : "cursor-not-allowed text-white/25"
                                : isToday
                                ? isLight
                                  ? "border border-black/15 bg-black/[0.04] font-medium text-[#171717] hover:bg-black/10"
                                  : "border border-white/15 bg-white/[0.04] font-medium text-white hover:bg-white/10"
                                : isLight
                                ? "text-[#171717]/85 hover:bg-black/5"
                                : "text-white/85 hover:bg-white/10"
                            }`}
                          >
                            {date.getDate()}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Time slots */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-1.5">
                    {TIME_SLOTS.map((slot) => {
                      const disabled = !selectedDate || isSlotUnavailable(selectedDate, slot);
                      const active = selectedSlot === slot && !disabled;
                      return (
                        <button
                          key={slot}
                          type="button"
                          disabled={disabled}
                          onClick={() => setSelectedSlot(slot)}
                          aria-pressed={active}
                          className={`rounded-full border px-3 py-1.5 text-[11.5px] font-medium tabular-nums transition ${
                            disabled
                              ? isLight
                                ? "cursor-not-allowed border-black/8 text-black/25 line-through"
                                : "cursor-not-allowed border-white/8 text-white/25 line-through"
                              : active
                              ? isLight
                                ? "border-[#171717] bg-black/[0.06] text-[#171717]"
                                : "border-white/80 bg-white/[0.08] text-white"
                              : isLight
                              ? "border-black/12 bg-black/[0.02] text-black/65 hover:border-black/30 hover:text-black"
                              : "border-white/12 bg-white/[0.02] text-white/65 hover:border-white/30 hover:text-white"
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>

                  {/* Footer row */}
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <span
                      className={`text-[12px] tabular-nums ${
                        isLight ? "text-black/60" : "text-white/60"
                      }`}
                    >
                      {summaryText}
                    </span>

                    <button
                      type="button"
                      disabled={!canContinue}
                      onClick={() => {
                        if (!canContinue) return;
                        setError(null);
                        setStep("details");
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-[12px] font-medium transition ${
                        !canContinue
                          ? "cursor-not-allowed opacity-40"
                          : isLight
                          ? "border-black/15 bg-black/5 text-[#171717] hover:border-black/30 hover:bg-black/10"
                          : "border-white/20 bg-white/[0.08] text-white hover:border-white/35 hover:bg-white/[0.14]"
                      }`}
                    >
                      <span>Continue</span>
                      <span aria-hidden="true">→</span>
                    </button>
                  </div>
                </motion.div>
              ) : step === "details" ? (
                <motion.div
                  key="step-details"
                  initial={{ opacity: 0, x: 8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  transition={{ duration: 0.16 }}
                >
                  <h2
                    id="book-call-title"
                    className={`font-title text-[24px] font-medium leading-tight tracking-tight ${
                      isLight ? "text-[#171717]" : "text-[#f5f0e6]"
                    }`}
                  >
                    Your details
                  </h2>
                  <p
                    className={`mt-1 text-[13px] ${
                      isLight ? "text-black/60" : "text-white/60"
                    }`}
                  >
                    Tell me how I can reach you.
                  </p>

                  <form onSubmit={handleSubmit} className="mt-4 space-y-2.5" noValidate>
                    <div
                      className={`flex items-center justify-between rounded-xl border px-3.5 py-2 text-[12px] ${
                        isLight
                          ? "border-black/12 bg-black/[0.03] text-[#171717]"
                          : "border-white/12 bg-white/[0.04] text-white"
                      }`}
                    >
                      <span className="font-medium tabular-nums">{summaryText} IST</span>
                      <button
                        type="button"
                        onClick={() => {
                          setError(null);
                          setStep("pick");
                        }}
                        className={`text-[11px] underline underline-offset-2 ${
                          isLight ? "text-black/60 hover:text-black" : "text-white/60 hover:text-white"
                        }`}
                      >
                        Change
                      </button>
                    </div>

                    <input
                      ref={nameInputRef}
                      type="text"
                      name="name"
                      autoComplete="name"
                      required
                      placeholder="Full name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (error) setError(null);
                      }}
                      maxLength={100}
                      className={inputClassName}
                    />

                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      required
                      placeholder="Email address"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError(null);
                      }}
                      maxLength={160}
                      className={inputClassName}
                    />

                    <div className="flex gap-2">
                      <select
                        aria-label="Country code"
                        value={countryCode}
                        onChange={(e) => {
                          setCountryCode(e.target.value);
                          if (error) setError(null);
                        }}
                        className={`shrink-0 rounded-[10px] border px-2.5 py-2 text-[12.5px] outline-none transition-colors ${
                          isLight
                            ? "border-black/12 bg-black/[0.03] text-[#171717] focus:border-black/55"
                            : "border-white/[0.12] bg-[#141417] text-white focus:border-white/75"
                        }`}
                      >
                        {COUNTRY_CODES.map((c) => (
                          <option key={c.code} value={c.code}>
                            {c.label}
                          </option>
                        ))}
                      </select>

                      <input
                        type="tel"
                        name="phone"
                        autoComplete="tel-national"
                        required
                        placeholder="Phone number"
                        value={phone}
                        onChange={(e) => {
                          setPhone(e.target.value);
                          if (error) setError(null);
                        }}
                        maxLength={20}
                        className={inputClassName}
                      />
                    </div>

                    <textarea
                      name="discussion"
                      rows={3}
                      placeholder="What would you like to discuss?"
                      value={discussion}
                      onChange={(e) => {
                        setDiscussion(e.target.value);
                        if (error) setError(null);
                      }}
                      maxLength={2000}
                      className={`${inputClassName} resize-none`}
                    />

                    <p
                      className={`text-[11px] ${
                        isLight ? "text-black/50" : "text-white/50"
                      }`}
                    >
                      I&apos;ll only use your number to contact you about this call.
                    </p>

                    {error ? (
                      <p role="alert" className="text-[12px] text-red-500">
                        {error}
                      </p>
                    ) : null}

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => {
                          setError(null);
                          setStep("pick");
                        }}
                        className={`rounded-full border px-4 py-1.5 text-[12px] font-medium transition ${
                          isLight
                            ? "border-black/15 text-black/70 hover:border-black/30 hover:text-black"
                            : "border-white/15 text-white/70 hover:border-white/30 hover:text-white"
                        }`}
                      >
                        Back
                      </button>

                      <button
                        type="submit"
                        disabled={submitting}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-[12px] font-medium transition ${
                          submitting
                            ? "cursor-not-allowed opacity-60"
                            : isLight
                            ? "border-black/15 bg-[#171717] text-white hover:bg-black/85"
                            : "border-white/20 bg-[#f3efe6] text-[#171717] hover:bg-white"
                        }`}
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            <span>Sending...</span>
                          </>
                        ) : (
                          <>
                            <span>Request call</span>
                            <span aria-hidden="true">→</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </motion.div>
              ) : (
                <motion.div
                  key="step-success"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.16 }}
                  className="py-4 text-center"
                >
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
                    <Check className="h-5 w-5" />
                  </div>
                  <h2
                    id="book-call-title"
                    className={`mt-3 font-title text-[22px] font-medium leading-tight ${
                      isLight ? "text-[#171717]" : "text-[#f5f0e6]"
                    }`}
                  >
                    Call request received!
                  </h2>
                  <p
                    className={`mx-auto mt-1.5 max-w-xs text-[13px] leading-relaxed ${
                      isLight ? "text-black/60" : "text-white/60"
                    }`}
                  >
                    I&apos;ll review your request and confirm the meeting via email shortly.
                  </p>
                  <button
                    type="button"
                    onClick={handleDone}
                    className={`mt-5 inline-flex items-center justify-center rounded-full border px-6 py-1.5 text-[12px] font-medium transition ${
                      isLight
                        ? "border-black/15 bg-[#171717] text-white hover:bg-black/85"
                        : "border-white/20 bg-[#f3efe6] text-[#171717] hover:bg-white"
                    }`}
                  >
                    Done
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </>
      ) : null}
    </AnimatePresence>
  );
}

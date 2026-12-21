"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "../ui/button";
import type { CalendarSubmitData } from "./interfaces";
import { MobileTimes } from "./MobileTimes";
import { NextButton } from "../landing/components/NextFormButton";
import { phAttrs, phSlug } from "../../lib/posthog";

const hhmm = (iso: string) => new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
// SPA-782: the text of a time slot button, for PostHog.
export const slotText = (slot: { start: string; end: string }) => `${hhmm(slot.start)} - ${hhmm(slot.end)}`;
// SPA-782: the text of a day button, for PostHog.
const dayText = (day: Date) => `${day.toLocaleDateString(undefined, { weekday: "short" })} ${day.getDate()}`;

export type Slot = {
  start: string;
  end: string;
  available: boolean;
};
// The site is in English: keep day and month names in English whatever the browser language.
const DATE_LOCALE = "en-US";

type AvailabilityDayMap = Record<string, Slot[]>;

type CalendlyBookingProps = Readonly<{
  onSubmit: (data: CalendarSubmitData) => void;
  onBack?: () => void;
  submitting: boolean;
  availability: AvailabilityDayMap;
}>;

export default function CalendlyBooking({
  onSubmit,
  onBack,
  submitting,
  availability,
}: CalendlyBookingProps) {
  const [availableSlots, setAvailableSlots] = useState(availability);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  const slots = (selectedDate ? availableSlots[selectedDate] : undefined) ?? [];

  useEffect(() => {
    if (!selectedDate && availableSlots) {
      const firstDayWithSlots = Object.keys(availableSlots).find(
        (day) => availableSlots[day]?.length > 0,
      );

      if (firstDayWithSlots) {
        setSelectedDate(firstDayWithSlots);
      }
    }
  }, [availableSlots, selectedDate]);

  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);
  const [dayOffset, setDayOffset] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [loadingTimes, setLoadingTimes] = useState(false);

  // 👇 6 days (for mobile 2 rows of 3)
  const nextDays = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + dayOffset + i);
    return d;
  });

  const toDayKey = (date: Date) => date.toISOString().split("T")[0];

  // Month(s) the visible days fall in, e.g. "December 2026" or "December 2026 – January 2027".
  const monthLabel = (days: Date[]) => {
    const fmt = (d: Date) => d.toLocaleDateString(DATE_LOCALE, { month: "long", year: "numeric" });
    const first = fmt(days[0]);
    const last = fmt(days[days.length - 1]);
    return first === last ? first : `${first} – ${last}`;
  };

  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const timeZoneName =
    new Intl.DateTimeFormat(DATE_LOCALE, { timeZoneName: "short" })
      .formatToParts(new Date())
      .find((part) => part.type === "timeZoneName")?.value ?? "";

  const dayName = (day: Date) => {
    const full = day.toLocaleDateString(DATE_LOCALE, {
      weekday: "long",
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    const daySlots = availableSlots?.[toDayKey(day)];
    return daySlots && daySlots.length === 0 ? `${full}, no times available` : full;
  };

  const timeLabel = (slot: Slot) =>
    `${new Date(slot.start).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })} - ${new Date(slot.end).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false })}`;

  const dayButton = (day: Date) => {
    const key = toDayKey(day);
    const selected = selectedDate === key;
    return (
      <button
        key={key}
        type="button"
        aria-pressed={selected}
        aria-label={dayName(day)}
        onClick={() => setSelectedDate(key)}
        className={choiceClass(selected)}
      >
        <div className="font-semibold" aria-hidden="true">
          {day.toLocaleDateString(DATE_LOCALE, { weekday: "short" })}
        </div>
        <div className="text-body" aria-hidden="true">{day.getDate()}</div>
      </button>
    );
  };

  const fetchAvailabilityRange = async (offset: number) => {
    try {
      setLoadingTimes(true);
      setSelectedDate(null);
      setSelectedSlot(null);

      const startDate = new Date();
      startDate.setDate(startDate.getDate() + offset);
      startDate.setHours(0, 0, 0, 0);

      const endDate = new Date(startDate);
      endDate.setDate(endDate.getDate() + 4);
      endDate.setHours(23, 59, 59, 999);

      const res = await fetch(
        `/api/calendly/availability?` +
          new URLSearchParams({
            eventSlug: "discovery",
            start: startDate.toISOString(),
            end: endDate.toISOString(),
          }),
      );

      if (!res.ok) throw new Error("Failed to load availability");

      const data = await res.json();
      setAvailableSlots(data?.days);
    } catch (err) {
      console.error(err);
      setError("Failed to load availability");
    } finally {
      setLoadingTimes(false);
    }
  };

  const canSubmit = Boolean(selectedDate && selectedSlot);

  const choiceClass = (selected: boolean) =>
    [
      "border-2 px-4 py-3 text-smalltext font-body transition-colors",
      selected
        ? "border-accentThree bg-accentThree font-semibold text-neutralOne"
        : "border-accentThree/70 text-text hover:border-accentThree hover:bg-accentThree hover:text-neutralOne hover:font-semibold",
    ].join(" ");

  return (
    <div className="space-y-10 text-text">
      <header className="space-y-3">
        <p className="text-sm uppercase tracking-[0.2em]">Discovery call</p>
        <h1 className="text-heading1 font-display font-bold leading-tight tracking-tight text-text">
          Schedule a discovery call
        </h1>
        <p className="text-body text-text/75">Pick a day and time that works for you.</p>
      </header>

      {/* STEP 1 - SELECT DAY */}
      <section aria-labelledby="booking-day-heading">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="booking-day-heading" className="text-body font-semibold text-text">Select a day</h2>
          <p className="text-smalltext text-text/75" aria-live="polite">
            <span className="hidden md:inline">{monthLabel(nextDays.slice(0, 5))}</span>
            <span className="md:hidden">{monthLabel(nextDays)}</span>
          </p>
        </div>

        {/* DESKTOP (unchanged layout) */}
        <div className="hidden md:flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            disabled={dayOffset <= 1 || loadingTimes}
            aria-label="Previous days"
            className="rounded-none border-2 border-text bg-transparent text-text shadow-none hover:border-accentOne hover:bg-transparent hover:text-neutralOne"
            onClick={() => {
              const newOffset = Math.max(1, dayOffset - 5);
              setDayOffset(newOffset);
              fetchAvailabilityRange(newOffset);
            }}
            {...phAttrs("landing-calendar-days-prev", "Previous days", "calendar")}
          >
            <span aria-hidden="true">&lt;</span>
          </Button>

          <div className="grid grid-cols-5 gap-3 flex-1">
            {nextDays.slice(0, 5).map((day) => {
              const key = toDayKey(day);

              return (
                <button
                  key={key}
                  onClick={() => setSelectedDate(key)}
                  {...phAttrs(`landing-calendar-day-${key}`, dayText(day), "calendar")}
                  className={choiceClass(selectedDate === key)}
                >
                  <div className="font-semibold">
                    {day.toLocaleDateString(undefined, {
                      weekday: "short",
                    })}
                  </div>
                  <div className="text-body">{day.getDate()}</div>
                </button>
              );
            })}
          </div>

          <Button
            variant="outline"
            size="icon"
            disabled={loadingTimes}
            aria-label="Next days"
            className="rounded-none border-2 border-text bg-transparent text-text shadow-none hover:border-accentOne hover:bg-transparent hover:text-neutralOne"
            onClick={() => {
              const newOffset = dayOffset + 5;
              setDayOffset(newOffset);
              fetchAvailabilityRange(newOffset);
            }}
            {...phAttrs("landing-calendar-days-next", "Next days", "calendar")}
          >
            <span aria-hidden="true">&gt;</span>
          </Button>
        </div>

        {/* MOBILE (new layout) */}
        <div className="flex flex-col gap-4 md:hidden">
          <div className="grid grid-cols-3 gap-3">
            {nextDays.map((day) => {
              const key = toDayKey(day);

              return (
                <button
                  key={key}
                  onClick={() => setSelectedDate(key)}
                  {...phAttrs(`landing-calendar-day-${key}-mobile`, dayText(day), "calendar")}
                  className={choiceClass(selectedDate === key)}
                >
                  <div className="font-semibold">
                    {day.toLocaleDateString(undefined, {
                      weekday: "short",
                    })}
                  </div>
                  <div className="text-body">{day.getDate()}</div>
                </button>
              );
            })}
          </div>

          <div className="flex justify-between">
            <Button
              variant="outline"
              size="icon"
              disabled={dayOffset <= 1 || loadingTimes}
              aria-label="Previous days"
              className="rounded-none border-2 border-text bg-transparent text-text shadow-none hover:border-accentOne hover:bg-transparent hover:text-neutralOne"
              onClick={() => {
                const newOffset = Math.max(1, dayOffset - 6);
                setDayOffset(newOffset);
                fetchAvailabilityRange(newOffset);
              }}
              {...phAttrs("landing-calendar-days-prev-mobile", "Previous days", "calendar")}
            >
              <span aria-hidden="true">&lt;</span>
            </Button>

            <Button
              variant="outline"
              size="icon"
              disabled={loadingTimes}
              aria-label="Next days"
              className="rounded-none border-2 border-text bg-transparent text-text shadow-none hover:border-accentOne hover:bg-transparent hover:text-neutralOne"
              onClick={() => {
                const newOffset = dayOffset + 6;
                setDayOffset(newOffset);
                fetchAvailabilityRange(newOffset);
              }}
              {...phAttrs("landing-calendar-days-next-mobile", "Next days", "calendar")}
            >
              <span aria-hidden="true">&gt;</span>
            </Button>
          </div>
        </div>
      </section>

      {/* TIMES */}
      {availableSlots && selectedDate && (
        <section aria-labelledby="booking-time-heading">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="booking-time-heading" className="text-body font-semibold text-text">Available times</h2>
            <p className="text-smalltext text-text/75">
              Times in your time zone: {timeZone.replace(/_/g, " ")}{timeZoneName ? ` (${timeZoneName})` : ""}
            </p>
          </div>

          {slots.length ? (
            <>
              <div className="hidden md:grid grid-cols-3 gap-3" role="group" aria-labelledby="booking-time-heading">
                {slots.map((slot) => (
                  <button
                    key={slot.start}
                    type="button"
                    aria-pressed={selectedSlot?.start === slot.start}
                    onClick={() => setSelectedSlot(slot)}
                    className={choiceClass(selectedSlot?.start === slot.start)}
                    {...phAttrs(`landing-calendar-time-${phSlug(slot.start)}`, slotText(slot), "calendar")}
                  >
                    {timeLabel(slot)}
                  </button>
                ))}
              </div>

              <MobileTimes
                slots={slots}
                selectedSlot={selectedSlot}
                setSelectedSlot={setSelectedSlot}
              />
            </>
          ) : (
            <p className="text-muted-foreground">
              No availability for this day
            </p>
          )}
        </section>
      )}

      {!selectedDate && (
        <section>
          <h2 className="mb-4 text-body font-semibold text-text">Available times</h2>
          <div className="flex h-32 items-center justify-center border-2 border-text/20 text-smalltext text-text/75">
            Select a date to see available time slots
          </div>
        </section>
      )}

      <NextButton
        onBack={onBack}
        onClick={() =>
          onSubmit({
            selectedDate: selectedDate!,
            selectedTime: selectedSlot!.start,
            selectedStartTime: selectedSlot!.start,
            selectedEndTime: selectedSlot!.end,
            scheduling_url: "https://cal.com/kabir-malkani-glnivq/15min",
          })
        }
        disabled={!canSubmit}
        loading={submitting}
        text="Confirm Meeting"
        phStep="calendar"
        phId="landing-calendar"
      />
      {error && (
        <p role="alert" className="text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

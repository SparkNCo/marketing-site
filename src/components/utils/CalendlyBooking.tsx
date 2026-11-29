"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "../ui/button";
import type { CalendarSubmitData } from "./interfaces";
import { MobileTimes } from "./MobileTimes";
import { NextButton } from "../landing/components/NextFormButton";

export type Slot = {
  start: string;
  end: string;
  available: boolean;
};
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
        ? "border-primary bg-primary font-semibold text-black"
        : "border-foreground/30 text-foreground hover:border-primary hover:text-primary",
    ].join(" ");

  return (
    <div className="space-y-10 text-foreground">
      <header className="space-y-3">
        <p className="text-sm uppercase tracking-[0.2em] text-primary">Discovery call</p>
        <h1 className="text-heading1 font-bold leading-tight text-foreground md:text-[48px]">
          Schedule a discovery call
        </h1>
        <p className="text-body text-foreground/85">Pick a day and time that works for you.</p>
      </header>

      {/* STEP 1 - SELECT DAY */}
      <section>
        <h2 className="mb-4 text-body font-semibold text-foreground">Select a day</h2>

        {/* DESKTOP (unchanged layout) */}
        <div className="hidden md:flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            disabled={dayOffset <= 1 || loadingTimes}
            className="rounded-none border-2 border-foreground bg-transparent text-foreground shadow-none hover:border-primary hover:bg-transparent hover:text-primary"
            onClick={() => {
              const newOffset = Math.max(1, dayOffset - 5);
              setDayOffset(newOffset);
              fetchAvailabilityRange(newOffset);
            }}
          >
            &lt;
          </Button>

          <div className="grid grid-cols-5 gap-3 flex-1">
            {nextDays.slice(0, 5).map((day) => {
              const key = toDayKey(day);

              return (
                <button
                  key={key}
                  onClick={() => setSelectedDate(key)}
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
            className="rounded-none border-2 border-foreground bg-transparent text-foreground shadow-none hover:border-primary hover:bg-transparent hover:text-primary"
            onClick={() => {
              const newOffset = dayOffset + 5;
              setDayOffset(newOffset);
              fetchAvailabilityRange(newOffset);
            }}
          >
            &gt;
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
              className="rounded-none border-2 border-foreground bg-transparent text-foreground shadow-none hover:border-primary hover:bg-transparent hover:text-primary"
              onClick={() => {
                const newOffset = Math.max(1, dayOffset - 6);
                setDayOffset(newOffset);
                fetchAvailabilityRange(newOffset);
              }}
            >
              &lt;
            </Button>

            <Button
              variant="outline"
              size="icon"
              disabled={loadingTimes}
              className="rounded-none border-2 border-foreground bg-transparent text-foreground shadow-none hover:border-primary hover:bg-transparent hover:text-primary"
              onClick={() => {
                const newOffset = dayOffset + 6;
                setDayOffset(newOffset);
                fetchAvailabilityRange(newOffset);
              }}
            >
              &gt;
            </Button>
          </div>
        </div>
      </section>

      {/* TIMES */}
      {availableSlots && selectedDate && (
        <section>
          <h2 className="mb-4 text-body font-semibold text-foreground">Available times</h2>

          {slots.length ? (
            <>
              <div className="hidden md:grid grid-cols-3 gap-3">
                {slots.map((slot) => (
                  <button
                    key={slot.start}
                    onClick={() => setSelectedSlot(slot)}
                    className={choiceClass(selectedSlot?.start === slot.start)}
                  >
                    {new Date(slot.start).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false,
                    })}{" "}
                    -{" "}
                    {new Date(slot.end).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false,
                    })}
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
          <h2 className="mb-4 text-body font-semibold text-foreground">Available times</h2>
          <div className="flex h-32 items-center justify-center border-2 border-foreground/20 text-smalltext text-foreground/70">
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
      />
      {error && <p className="text-red-500">{error}</p>}
    </div>
  );
}

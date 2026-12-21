import { useState } from "react";
import { Button } from "../ui/button";
import { slotText, type Slot } from "./CalendlyBooking";
import { phAttrs, phSlug } from "../../lib/posthog";

export const MobileTimes = ({
  slots,
  selectedSlot,
  setSelectedSlot,
}: {
  slots: Slot[];
  selectedSlot: Slot | null;
  setSelectedSlot: (slot: Slot) => void;
}) => {
  const [timeOffset, setTimeOffset] = useState(0);

  const visibleSlots = slots.slice(timeOffset, timeOffset + 6);

  const canGoPrev = timeOffset > 0;
  const canGoNext = timeOffset + 6 < slots.length;

  return (
    <div className="flex flex-col gap-4 md:hidden">
      {/* GRID 2 rows */}
      <div className="grid grid-cols-3 gap-3" role="group" aria-labelledby="booking-time-heading">
        {visibleSlots.map((slot) => (
          <button
            key={slot.start}
            type="button"
            aria-pressed={selectedSlot?.start === slot.start}
            onClick={() => setSelectedSlot(slot)}
            {...phAttrs(`landing-calendar-time-${phSlug(slot.start)}-mobile`, slotText(slot), "calendar")}
            className={`border-2 px-3 py-3 text-smalltext font-body transition-colors ${
              selectedSlot?.start === slot.start
                ? "border-accentThree bg-accentThree font-semibold text-neutralOne"
                : "border-accentThree/70 text-text hover:border-accentOne hover:text-neutralOne"
            }`}
          >
            {new Date(slot.start).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
            })}
            {" - "}
            {new Date(slot.end).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
              hour12: false,
            })}
          </button>
        ))}
      </div>

      {/* ARROWS */}
      <div className="flex justify-between">
        <Button
          variant="outline"
          size="icon"
          className="rounded-none border-2 border-text bg-transparent text-text shadow-none hover:border-accentOne hover:bg-transparent hover:text-neutralOne"
          disabled={!canGoPrev}
          aria-label="Earlier times"
          onClick={() => setTimeOffset((prev) => Math.max(0, prev - 6))}
          {...phAttrs("landing-calendar-times-prev-mobile", "Previous times", "calendar")}
        >
          <span aria-hidden="true">&lt;</span>
        </Button>

        <Button
          variant="outline"
          size="icon"
          className="rounded-none border-2 border-text bg-transparent text-text shadow-none hover:border-accentOne hover:bg-transparent hover:text-neutralOne"
          disabled={!canGoNext}
          aria-label="Later times"
          onClick={() =>
            setTimeOffset((prev) => (prev + 6 < slots.length ? prev + 6 : prev))
          }
          {...phAttrs("landing-calendar-times-next-mobile", "Next times", "calendar")}
        >
          <span aria-hidden="true">&gt;</span>
        </Button>
      </div>
    </div>
  );
};

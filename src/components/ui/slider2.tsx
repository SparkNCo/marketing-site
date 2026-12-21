"use client";

import * as React from "react";
import * as SliderPrimitive from "@radix-ui/react-slider";

import { cn } from "../../../lib/utils";

type SliderProps = Omit<
  React.ComponentProps<typeof SliderPrimitive.Root>,
  "value" | "defaultValue"
> & {
  value?: readonly number[];
  defaultValue?: readonly number[];
  // Accessible name per thumb, e.g. ["Minimum budget", "Maximum budget"].
  thumbLabels?: readonly string[];
  // Spoken value with units, e.g. (v) => `$${v} per month`.
  formatValue?: (value: number) => string;
};

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  sharp = false,
  thumbLabels,
  formatValue,
  ...props
}: SliderProps & { sharp?: boolean }) {
  const _values = React.useMemo<number[]>(() => {
    if (Array.isArray(value)) return [...value];
    if (Array.isArray(defaultValue)) return [...defaultValue];
    return [min, max];
  }, [value, defaultValue, min, max]);

  /* data-[disabled]:opacity-50 */
  return (
    <SliderPrimitive.Root
      data-slot="slider"
      value={value ? [...value] : undefined}
      defaultValue={defaultValue ? [...defaultValue] : undefined}
      min={min}
      max={max}
      className={cn(
        "relative flex w-full touch-none items-center select-none  data-[orientation=vertical]:h-full data-[orientation=vertical]:min-h-44 data-[orientation=vertical]:w-auto data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    >
      {/* TRACK */}
      <SliderPrimitive.Track
        data-slot="slider-base"
        className={
          sharp
            ? "relative h-1.5 w-full grow overflow-hidden bg-text/10"
            : "relative grow overflow-hidden rounded-full bg-text data-[orientation=horizontal]:h-2 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-2"
        }
      >
        {/* RANGE */}
        <SliderPrimitive.Range
          data-slot="slider-range"
          className="
            bg-accentOne
            absolute
            data-[orientation=horizontal]:h-full
            data-[orientation=vertical]:w-full
          "
        />
      </SliderPrimitive.Track>

      {/* THUMB(S) */}
      {Array.from({ length: _values.length }, (_, index) => (
        <SliderPrimitive.Thumb
          data-slot="slider-thumb"
          key={index}
          aria-label={thumbLabels?.[index]}
          aria-valuetext={formatValue ? formatValue(_values[index]) : undefined}
          className={
            sharp
              ? "block size-4 shrink-0 border-2 border-accentOne bg-accentOne focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accentThree/60 disabled:pointer-events-none disabled:opacity-50"
              : "block size-5 shrink-0 rounded-full border-2 border-accentOne bg-text shadow-sm transition-[color,box-shadow] hover:ring-4 hover:ring-accentThree/40 focus-visible:ring-4 focus-visible:ring-accentThree/60 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50"
          }
        />
      ))}
    </SliderPrimitive.Root>
  );
}

export { Slider };

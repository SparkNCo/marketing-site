"use client";

import { Slider } from "../ui/slider2";

type Props = {
  title: string;
  min: number;
  max: number;
  step: number;
  value: [number, number];
  onChange: (value: [number, number]) => void;
  format?: (val: number) => string;
  readOnly?: boolean;
};

export function RangeSliderSection({
  title,
  min,
  max,
  step,
  value,
  onChange,
  format = (v) => v.toString(),
  readOnly = false,
}: Readonly<Props>) {
  return (
    <fieldset className="space-y-3">
      <legend className="text-body font-semibold text-foreground">{title}</legend>

      <Slider
        sharp
        min={min}
        max={max}
        step={step}
        value={value}
        onValueChange={(v) => onChange([v[0], v[1]])}
        disabled={readOnly}
      />

      <div className="flex items-center justify-between text-smalltext">
        <span className="font-bold text-primary">{format(value[0])}</span>
        <span className="text-foreground/60">to</span>
        <span className="font-bold text-primary">
          {format(value[1])}
          {value[1] >= max ? "+" : ""}
        </span>
      </div>
    </fieldset>
  );
}

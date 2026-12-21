import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import {
  ENGAGEMENT_PATHS,
  isEngagementPath,
  type EngagementPath,
} from "./engagementPath";

export default function ProcessHeading({
  value,
  onChange,
  className,
}: Readonly<{
  value: EngagementPath;
  onChange: (path: EngagementPath) => void;
  className?: string;
}>) {
  return (
    <h2 className={`font-display text-largeBody md:text-heading1 text-center tracking-tight text-text leading-tight flex flex-wrap items-center mt-8gap-x-[0.35em] ${className ?? ""}`}>      
      <Select
        value={value}
        onValueChange={(next) => {
          if (isEngagementPath(next)) onChange(next);
        }}
      >
        <SelectTrigger
          aria-label="Engagement"
          className="h-auto w-auto rounded-none border-4 border-accentOne bg-transparent px-[0.25em] py-[0.05em] text-[length:inherit] leading-[inherit] font-[inherit] text-inherit shadow-none focus-visible:border-accentOne focus-visible:ring-0 data-[size=default]:h-auto [&_svg]:hidden"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent
          position="popper"
          className="z-[60] min-w-[10rem] rounded-none border-2 border-text bg-base text-text shadow-none"
        >
          {ENGAGEMENT_PATHS.map((path) => (
            <SelectItem
              key={path}
              value={path}
              className="cursor-pointer rounded-none font-title text-body focus:bg-text focus:text-base"
            >
              {path}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <span className="ml-2">with Spark & Co.</span>
    </h2>
  );
}

import { useState, useRef, useEffect } from "react";
import { MapPin, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";

const CITIES = [
  "New York, NY",
  "Los Angeles, CA",
  "Chicago, IL",
  "San Francisco, CA",
  "Portland, OR",
  "Austin, TX",
  "Denver, CO",
  "Seattle, WA",
  "Miami, FL",
  "Brooklyn, NY",
];

interface LocationFilterProps {
  value: string;
  onChange: (val: string) => void;
}

const LocationFilter = ({ value, onChange }: LocationFilterProps) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = CITIES.filter((c) =>
    c.toLowerCase().includes(value.toLowerCase())
  );

  return (
    <div ref={ref} className="relative">
      <div
        className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[hsl(0,0%,14%)] border border-[hsl(0,0%,22%)] cursor-pointer hover:border-[hsl(0,0%,35%)] transition-colors min-w-[180px]"
        onClick={() => setOpen(!open)}
      >
        <MapPin size={14} className="text-[hsl(0,0%,50%)] shrink-0" />
        <input
          className="bg-transparent text-sm text-[hsl(0,0%,85%)] placeholder:text-[hsl(0,0%,45%)] outline-none w-full"
          placeholder="Location"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
          }}
          onClick={(e) => {
            e.stopPropagation();
            setOpen(true);
          }}
        />
        <ChevronDown size={14} className="text-[hsl(0,0%,50%)] shrink-0" />
      </div>
      {open && (
        <div className="absolute top-full mt-1 left-0 right-0 z-50 bg-[hsl(0,0%,12%)] border border-[hsl(0,0%,22%)] rounded-lg shadow-xl max-h-48 overflow-y-auto">
          {value && (
            <button
              className="w-full text-left px-3 py-2 text-xs text-[hsl(0,0%,50%)] hover:bg-[hsl(0,0%,18%)] transition-colors"
              onClick={() => {
                onChange("");
                setOpen(false);
              }}
            >
              Clear filter
            </button>
          )}
          {filtered.map((city) => (
            <button
              key={city}
              className="w-full text-left px-3 py-2 text-sm text-[hsl(0,0%,80%)] hover:bg-[hsl(0,0%,18%)] transition-colors"
              onClick={() => {
                onChange(city);
                setOpen(false);
              }}
            >
              {city}
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="px-3 py-2 text-xs text-[hsl(0,0%,45%)]">No matches</div>
          )}
        </div>
      )}
    </div>
  );
};

export default LocationFilter;

import { NICHE_TAGS, getNicheColor } from "@/lib/nicheColors";
import { cn } from "@/lib/utils";

interface NicheFilterProps {
  selected: string[];
  onToggle: (niche: string) => void;
}

const NicheFilter = ({ selected, onToggle }: NicheFilterProps) => {
  return (
    <div className="flex flex-wrap gap-2">
      {NICHE_TAGS.map((tag) => {
        const colors = getNicheColor(tag);
        const isActive = selected.includes(tag);
        return (
          <button
            key={tag}
            onClick={() => onToggle(tag)}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-medium border transition-all duration-200",
              isActive
                ? `${colors.bg} ${colors.text} ${colors.border} shadow-lg shadow-${colors.text}/10`
                : "bg-[hsl(0,0%,18%)] text-[hsl(0,0%,55%)] border-[hsl(0,0%,25%)] hover:border-[hsl(0,0%,40%)]"
            )}
          >
            {tag}
          </button>
        );
      })}
    </div>
  );
};

export default NicheFilter;

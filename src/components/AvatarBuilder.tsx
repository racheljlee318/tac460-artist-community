import { useState, useRef } from "react";
import { ChevronLeft, ChevronRight, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import AvatarRenderer, { AvatarConfig, DEFAULT_AVATAR } from "./AvatarRenderer";

const HEAD_OPTIONS = ["circle", "oval", "square", "diamond", "triangle", "star", "hexagon", "heart"];
const BODY_OPTIONS = ["rounded", "trapezoid", "rectangle", "hourglass", "vShape", "wide", "slim", "athletic"];
const PATTERN_OPTIONS = ["solid", "stripes", "dots", "checkers", "zigzag", "crosshatch", "plaid", "waves", "diamonds"];
const COLOR_SWATCHES = [
  "#9CA3AF", "#6B7280", "#4B5563", "#374151", "#1F2937",
  "#EF4444", "#F97316", "#EAB308", "#22C55E", "#14B8A6",
  "#3B82F6", "#6366F1", "#8B5CF6", "#EC4899", "#F43F5E",
  "#A78BFA", "#67E8F9", "#FDE68A", "#FBBF24", "#A3E635",
];

// Simple shape previews for selectors
const headPreviews: Record<string, JSX.Element> = {
  circle: <circle cx="24" cy="24" r="18" fill="currentColor" />,
  oval: <ellipse cx="24" cy="24" rx="14" ry="20" fill="currentColor" />,
  square: <rect x="6" y="6" width="36" height="36" rx="3" fill="currentColor" />,
  diamond: <polygon points="24,4 44,24 24,44 4,24" fill="currentColor" />,
  triangle: <polygon points="24,4 44,44 4,44" fill="currentColor" />,
  star: <polygon points="24,4 28,18 44,18 32,27 36,42 24,33 12,42 16,27 4,18 20,18" fill="currentColor" />,
  hexagon: <polygon points="24,4 42,14 42,34 24,44 6,34 6,14" fill="currentColor" />,
  heart: <path d="M24,40 C14,30 4,20 12,12 C18,6 24,14 24,14 C24,14 30,6 36,12 C44,20 34,30 24,40Z" fill="currentColor" />,
};

const bodyPreviews: Record<string, JSX.Element> = {
  rounded: <path d="M10,20 Q10,12 18,10 Q24,8 30,10 Q38,12 38,20 L38,42 Q38,46 34,46 L14,46 Q10,46 10,42 Z" fill="currentColor" />,
  trapezoid: <polygon points="14,10 34,10 40,46 8,46" fill="currentColor" />,
  rectangle: <rect x="10" y="10" width="28" height="36" rx="2" fill="currentColor" />,
  hourglass: <path d="M12,10 L36,10 L28,28 L36,46 L12,46 L20,28 Z" fill="currentColor" />,
  vShape: <polygon points="10,10 38,10 30,46 18,46" fill="currentColor" />,
  wide: <rect x="6" y="10" width="36" height="36" rx="4" fill="currentColor" />,
  slim: <rect x="16" y="10" width="16" height="36" rx="4" fill="currentColor" />,
  athletic: <path d="M12,10 L36,10 L38,26 L32,30 L34,46 L14,46 L16,30 L10,26 Z" fill="currentColor" />,
};

const patternPreviews: Record<string, JSX.Element> = {
  solid: <rect x="4" y="4" width="40" height="40" rx="4" fill="currentColor" />,
  stripes: (
    <>
      <rect x="4" y="4" width="40" height="40" rx="4" fill="currentColor" />
      <line x1="12" y1="4" x2="12" y2="44" stroke="white" strokeWidth="2" opacity="0.4" />
      <line x1="20" y1="4" x2="20" y2="44" stroke="white" strokeWidth="2" opacity="0.4" />
      <line x1="28" y1="4" x2="28" y2="44" stroke="white" strokeWidth="2" opacity="0.4" />
      <line x1="36" y1="4" x2="36" y2="44" stroke="white" strokeWidth="2" opacity="0.4" />
    </>
  ),
  dots: (
    <>
      <rect x="4" y="4" width="40" height="40" rx="4" fill="currentColor" />
      <circle cx="16" cy="16" r="3" fill="white" opacity="0.5" />
      <circle cx="32" cy="16" r="3" fill="white" opacity="0.5" />
      <circle cx="16" cy="32" r="3" fill="white" opacity="0.5" />
      <circle cx="32" cy="32" r="3" fill="white" opacity="0.5" />
    </>
  ),
  checkers: (
    <>
      <rect x="4" y="4" width="40" height="40" rx="4" fill="currentColor" />
      <rect x="4" y="4" width="20" height="20" fill="white" opacity="0.25" />
      <rect x="24" y="24" width="20" height="20" fill="white" opacity="0.25" />
    </>
  ),
  zigzag: (
    <>
      <rect x="4" y="4" width="40" height="40" rx="4" fill="currentColor" />
      <polyline points="4,20 12,12 20,20 28,12 36,20 44,12" fill="none" stroke="white" strokeWidth="2" opacity="0.4" />
      <polyline points="4,36 12,28 20,36 28,28 36,36 44,28" fill="none" stroke="white" strokeWidth="2" opacity="0.4" />
    </>
  ),
  crosshatch: (
    <>
      <rect x="4" y="4" width="40" height="40" rx="4" fill="currentColor" />
      <line x1="4" y1="4" x2="44" y2="44" stroke="white" strokeWidth="1.5" opacity="0.3" />
      <line x1="44" y1="4" x2="4" y2="44" stroke="white" strokeWidth="1.5" opacity="0.3" />
      <line x1="24" y1="4" x2="44" y2="24" stroke="white" strokeWidth="1.5" opacity="0.2" />
      <line x1="4" y1="24" x2="24" y2="44" stroke="white" strokeWidth="1.5" opacity="0.2" />
    </>
  ),
  plaid: (
    <>
      <rect x="4" y="4" width="40" height="40" rx="4" fill="currentColor" />
      <rect x="4" y="4" width="20" height="40" fill="white" opacity="0.1" />
      <rect x="4" y="4" width="40" height="20" fill="white" opacity="0.1" />
    </>
  ),
  waves: (
    <>
      <rect x="4" y="4" width="40" height="40" rx="4" fill="currentColor" />
      <path d="M4,16 Q14,8 24,16 Q34,24 44,16" fill="none" stroke="white" strokeWidth="2" opacity="0.4" />
      <path d="M4,32 Q14,24 24,32 Q34,40 44,32" fill="none" stroke="white" strokeWidth="2" opacity="0.4" />
    </>
  ),
  diamonds: (
    <>
      <rect x="4" y="4" width="40" height="40" rx="4" fill="currentColor" />
      <polygon points="24,8 36,24 24,40 12,24" fill="white" opacity="0.2" />
    </>
  ),
};

interface OptionCarouselProps {
  label: string;
  options: string[];
  selected: string;
  onSelect: (val: string) => void;
  previews: Record<string, JSX.Element>;
  color?: string;
  extra?: JSX.Element;
}

const OptionCarousel = ({ label, options, selected, onSelect, previews, color, extra }: OptionCarouselProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const scroll = (dir: number) => {
    scrollRef.current?.scrollBy({ left: dir * 200, behavior: "smooth" });
  };

  return (
    <div className="mb-5">
      <h3 className="text-sm font-medium mb-2 text-foreground">{label}</h3>
      <div className="flex items-center gap-2">
        <button onClick={() => scroll(-1)} className="p-1 hover:bg-secondary rounded transition-colors shrink-0">
          <ChevronLeft size={18} className="text-muted-foreground" />
        </button>
        <div ref={scrollRef} className="flex gap-3 overflow-x-auto scrollbar-hide py-1 flex-1">
          {options.map((opt) => (
            <button
              key={opt}
              onClick={() => onSelect(opt)}
              className={`shrink-0 w-14 h-14 rounded-lg border-2 flex items-center justify-center transition-all ${
                selected === opt ? "border-foreground shadow-md scale-105" : "border-border hover:border-muted-foreground"
              }`}
              title={opt}
            >
              <svg viewBox="0 0 48 48" width="40" height="40" style={{ color: color || "#9CA3AF" }}>
                {previews[opt]}
              </svg>
            </button>
          ))}
          {extra}
        </div>
        <button onClick={() => scroll(1)} className="p-1 hover:bg-secondary rounded transition-colors shrink-0">
          <ChevronRight size={18} className="text-muted-foreground" />
        </button>
      </div>
    </div>
  );
};

interface AvatarBuilderProps {
  initialConfig?: AvatarConfig;
  onSave: (config: AvatarConfig) => void;
  onSkip?: () => void;
  saving?: boolean;
}

const AvatarBuilder = ({ initialConfig, onSave, onSkip, saving = false }: AvatarBuilderProps) => {
  const [config, setConfig] = useState<AvatarConfig>(initialConfig || DEFAULT_AVATAR);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const updateConfig = (key: keyof AvatarConfig, value: string) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handlePatternUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Only JPG, PNG, or WebP images allowed");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Pattern image must be under 2MB");
      return;
    }

    setUploading(true);
    try {
      const { data: userData } = await supabase.auth.getUser();
      const userId = userData.user?.id;
      if (!userId) throw new Error("Not authenticated");

      const ext = file.name.split(".").pop();
      const path = `${userId}/${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from("avatar-patterns").upload(path, file);
      if (error) throw error;

      const { data: urlData } = supabase.storage.from("avatar-patterns").getPublicUrl(path);
      setConfig((prev) => ({ ...prev, pattern: "custom", patternUrl: urlData.publicUrl }));
      toast.success("Pattern uploaded!");
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-8 w-full">
      {/* Preview */}
      <div className="flex flex-col items-center gap-4 md:w-1/3">
        <div className="bg-secondary rounded-xl p-6 flex items-center justify-center w-full aspect-square max-w-[280px]">
          <AvatarRenderer config={config} size={220} />
        </div>
      </div>

      {/* Options */}
      <div className="flex-1 md:w-2/3">
        <OptionCarousel
          label="Head"
          options={HEAD_OPTIONS}
          selected={config.head}
          onSelect={(v) => updateConfig("head", v)}
          previews={headPreviews}
          color={config.color}
        />

        <OptionCarousel
          label="Body"
          options={BODY_OPTIONS}
          selected={config.body}
          onSelect={(v) => updateConfig("body", v)}
          previews={bodyPreviews}
          color={config.color}
        />

        <OptionCarousel
          label="Pattern"
          options={PATTERN_OPTIONS}
          selected={config.pattern}
          onSelect={(v) => {
            if (v !== "custom") updateConfig("pattern", v);
          }}
          previews={patternPreviews}
          color={config.color}
          extra={
            <>
              <button
                onClick={() => fileRef.current?.click()}
                className={`shrink-0 w-14 h-14 rounded-lg border-2 flex flex-col items-center justify-center text-muted-foreground transition-all ${
                  config.pattern === "custom" ? "border-foreground shadow-md" : "border-border hover:border-muted-foreground"
                }`}
                disabled={uploading}
              >
                <Upload size={16} />
                <span className="text-[9px] mt-0.5">{uploading ? "..." : "upload"}</span>
              </button>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePatternUpload} />
            </>
          }
        />

        {/* Color swatches */}
        <div className="mb-5">
          <h3 className="text-sm font-medium mb-2 text-foreground">Color</h3>
          <div className="flex flex-wrap gap-2">
            {COLOR_SWATCHES.map((c) => (
              <button
                key={c}
                onClick={() => updateConfig("color", c)}
                className={`w-8 h-8 rounded-full border-2 transition-all ${
                  config.color === c ? "border-foreground scale-110 shadow-md" : "border-transparent hover:scale-105"
                }`}
                style={{ backgroundColor: c }}
                title={c}
              />
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-2">
          <button
            onClick={() => onSave(config)}
            disabled={saving}
            className="bg-foreground text-background px-6 py-2 rounded-full text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Avatar"}
          </button>
          {onSkip && (
            <button
              onClick={onSkip}
              className="border border-border px-6 py-2 rounded-full text-sm font-medium hover:bg-secondary transition-colors"
            >
              Skip for now
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default AvatarBuilder;

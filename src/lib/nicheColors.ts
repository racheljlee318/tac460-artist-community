export const NICHE_TAGS = [
  "Photography",
  "Video",
  "Ceramics",
  "Woodworking",
  "Painting",
  "Street Art",
  "Graffiti",
  "Portfolio",
  "Networking",
  "Digital Art",
  "3D Modeling",
] as const;

export const NICHE_COLOR_MAP: Record<string, { bg: string; text: string; border: string }> = {
  Photography: { bg: "bg-amber-500/20", text: "text-amber-300", border: "border-amber-500/30" },
  Video: { bg: "bg-rose-500/20", text: "text-rose-300", border: "border-rose-500/30" },
  Ceramics: { bg: "bg-orange-500/20", text: "text-orange-300", border: "border-orange-500/30" },
  Woodworking: { bg: "bg-yellow-700/20", text: "text-yellow-400", border: "border-yellow-700/30" },
  Painting: { bg: "bg-violet-500/20", text: "text-violet-300", border: "border-violet-500/30" },
  "Street Art": { bg: "bg-emerald-500/20", text: "text-emerald-300", border: "border-emerald-500/30" },
  Graffiti: { bg: "bg-pink-500/20", text: "text-pink-300", border: "border-pink-500/30" },
  Portfolio: { bg: "bg-sky-500/20", text: "text-sky-300", border: "border-sky-500/30" },
  Networking: { bg: "bg-teal-500/20", text: "text-teal-300", border: "border-teal-500/30" },
  "Digital Art": { bg: "bg-indigo-500/20", text: "text-indigo-300", border: "border-indigo-500/30" },
  "3D Modeling": { bg: "bg-cyan-500/20", text: "text-cyan-300", border: "border-cyan-500/30" },
};

export function getNicheColor(tag: string) {
  return NICHE_COLOR_MAP[tag] ?? { bg: "bg-gray-500/20", text: "text-gray-300", border: "border-gray-500/30" };
}

import { useMemo } from "react";

export interface AvatarConfig {
  head: string;
  body: string;
  color: string;
  pattern: string;
  patternUrl?: string;
}

export const DEFAULT_AVATAR: AvatarConfig = {
  head: "circle",
  body: "rounded",
  color: "#9CA3AF",
  pattern: "solid",
};

const headShapes: Record<string, (color: string, patternFill: string) => JSX.Element> = {
  circle: (color, pf) => <circle cx="100" cy="60" r="40" fill={pf || color} stroke={color} strokeWidth="2" />,
  oval: (color, pf) => <ellipse cx="100" cy="60" rx="35" ry="45" fill={pf || color} stroke={color} strokeWidth="2" />,
  square: (color, pf) => <rect x="65" y="20" width="70" height="70" rx="6" fill={pf || color} stroke={color} strokeWidth="2" />,
  diamond: (color, pf) => <polygon points="100,15 140,60 100,105 60,60" fill={pf || color} stroke={color} strokeWidth="2" />,
  triangle: (color, pf) => <polygon points="100,15 145,95 55,95" fill={pf || color} stroke={color} strokeWidth="2" />,
  star: (color, pf) => <polygon points="100,15 112,50 150,50 120,72 130,108 100,88 70,108 80,72 50,50 88,50" fill={pf || color} stroke={color} strokeWidth="2" />,
  hexagon: (color, pf) => <polygon points="100,15 140,35 140,80 100,100 60,80 60,35" fill={pf || color} stroke={color} strokeWidth="2" />,
  heart: (color, pf) => (
    <path d="M100,95 C60,70 40,40 65,25 C85,12 100,30 100,30 C100,30 115,12 135,25 C160,40 140,70 100,95Z" fill={pf || color} stroke={color} strokeWidth="2" />
  ),
};

const bodyShapes: Record<string, (color: string, patternFill: string) => JSX.Element> = {
  rounded: (color, pf) => (
    <path d="M50,130 Q50,110 70,105 Q100,95 130,105 Q150,110 150,130 L150,185 Q150,195 140,195 L60,195 Q50,195 50,185 Z" fill={pf || color} stroke={color} strokeWidth="2" />
  ),
  trapezoid: (color, pf) => <polygon points="65,105 135,105 155,195 45,195" fill={pf || color} stroke={color} strokeWidth="2" />,
  rectangle: (color, pf) => <rect x="55" y="105" width="90" height="90" rx="4" fill={pf || color} stroke={color} strokeWidth="2" />,
  hourglass: (color, pf) => (
    <path d="M60,105 L140,105 L115,150 L140,195 L60,195 L85,150 Z" fill={pf || color} stroke={color} strokeWidth="2" />
  ),
  vShape: (color, pf) => <polygon points="55,105 145,105 115,195 85,195" fill={pf || color} stroke={color} strokeWidth="2" />,
  wide: (color, pf) => (
    <path d="M40,115 Q40,105 55,105 L145,105 Q160,105 160,115 L160,185 Q160,195 145,195 L55,195 Q40,195 40,185 Z" fill={pf || color} stroke={color} strokeWidth="2" />
  ),
  slim: (color, pf) => <rect x="70" y="105" width="60" height="90" rx="8" fill={pf || color} stroke={color} strokeWidth="2" />,
  athletic: (color, pf) => (
    <path d="M60,105 L140,105 L145,140 L130,150 L135,195 L65,195 L70,150 L55,140 Z" fill={pf || color} stroke={color} strokeWidth="2" />
  ),
};

interface PatternDefsProps {
  pattern: string;
  color: string;
  patternUrl?: string;
}

const PatternDefs = ({ pattern, color, patternUrl }: PatternDefsProps) => {
  if (pattern === "solid" || !pattern) return null;

  if (pattern === "custom" && patternUrl) {
    return (
      <defs>
        <pattern id="avatar-pattern" patternUnits="userSpaceOnUse" width="60" height="60">
          <image href={patternUrl} width="60" height="60" preserveAspectRatio="xMidYMid slice" />
        </pattern>
      </defs>
    );
  }

  const patternMap: Record<string, JSX.Element> = {
    stripes: (
      <pattern id="avatar-pattern" patternUnits="userSpaceOnUse" width="10" height="10" patternTransform="rotate(45)">
        <rect width="5" height="10" fill={color} />
        <rect x="5" width="5" height="10" fill="white" opacity="0.3" />
      </pattern>
    ),
    dots: (
      <pattern id="avatar-pattern" patternUnits="userSpaceOnUse" width="12" height="12">
        <rect width="12" height="12" fill={color} />
        <circle cx="6" cy="6" r="2.5" fill="white" opacity="0.4" />
      </pattern>
    ),
    checkers: (
      <pattern id="avatar-pattern" patternUnits="userSpaceOnUse" width="14" height="14">
        <rect width="14" height="14" fill={color} />
        <rect width="7" height="7" fill="white" opacity="0.25" />
        <rect x="7" y="7" width="7" height="7" fill="white" opacity="0.25" />
      </pattern>
    ),
    zigzag: (
      <pattern id="avatar-pattern" patternUnits="userSpaceOnUse" width="16" height="10">
        <rect width="16" height="10" fill={color} />
        <polyline points="0,5 4,0 8,5 12,0 16,5" fill="none" stroke="white" strokeWidth="1.5" opacity="0.4" />
      </pattern>
    ),
    crosshatch: (
      <pattern id="avatar-pattern" patternUnits="userSpaceOnUse" width="10" height="10">
        <rect width="10" height="10" fill={color} />
        <line x1="0" y1="0" x2="10" y2="10" stroke="white" strokeWidth="1" opacity="0.3" />
        <line x1="10" y1="0" x2="0" y2="10" stroke="white" strokeWidth="1" opacity="0.3" />
      </pattern>
    ),
    plaid: (
      <pattern id="avatar-pattern" patternUnits="userSpaceOnUse" width="20" height="20">
        <rect width="20" height="20" fill={color} />
        <rect x="0" y="0" width="10" height="20" fill="white" opacity="0.1" />
        <rect x="0" y="0" width="20" height="10" fill="white" opacity="0.1" />
        <line x1="5" y1="0" x2="5" y2="20" stroke="white" strokeWidth="0.5" opacity="0.3" />
        <line x1="0" y1="5" x2="20" y2="5" stroke="white" strokeWidth="0.5" opacity="0.3" />
      </pattern>
    ),
    waves: (
      <pattern id="avatar-pattern" patternUnits="userSpaceOnUse" width="20" height="10">
        <rect width="20" height="10" fill={color} />
        <path d="M0,5 Q5,0 10,5 Q15,10 20,5" fill="none" stroke="white" strokeWidth="1.5" opacity="0.35" />
      </pattern>
    ),
    diamonds: (
      <pattern id="avatar-pattern" patternUnits="userSpaceOnUse" width="14" height="14">
        <rect width="14" height="14" fill={color} />
        <polygon points="7,1 13,7 7,13 1,7" fill="white" opacity="0.2" />
      </pattern>
    ),
  };

  if (!patternMap[pattern]) return null;

  return <defs>{patternMap[pattern]}</defs>;
};

interface AvatarRendererProps {
  config?: AvatarConfig;
  size?: number;
  className?: string;
}

const AvatarRenderer = ({ config = DEFAULT_AVATAR, size = 120, className = "" }: AvatarRendererProps) => {
  const headRenderer = headShapes[config.head] || headShapes.circle;
  const bodyRenderer = bodyShapes[config.body] || bodyShapes.rounded;
  const patternFill = config.pattern !== "solid" ? "url(#avatar-pattern)" : "";

  return (
    <svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
      style={{ borderRadius: "50%", background: "hsl(var(--accent))" }}
    >
      <PatternDefs pattern={config.pattern} color={config.color} patternUrl={config.patternUrl} />
      {bodyRenderer(config.color, patternFill)}
      {headRenderer(config.color, patternFill)}
    </svg>
  );
};

export default AvatarRenderer;

import type { CSSProperties } from "react";
import {
  Cloud,
  Droplets,
  Eye,
  GlassWater,
  Leaf,
  Sparkles,
  Sun,
  Wand2,
  type LucideIcon,
} from "lucide-react";
import type { StepCategory } from "@/lib/types";

const STEP_ICONS: Record<StepCategory, LucideIcon> = {
  cleanse: Droplets,
  tone: GlassWater,
  treat: Sparkles,
  eye: Eye,
  moisturize: Cloud,
  spf: Sun,
  oil: Leaf,
  mask: Wand2,
};

export function StepGlyph({
  category,
  size = 16,
  strokeWidth = 1.9,
  className,
  style,
}: {
  category: StepCategory;
  size?: number;
  strokeWidth?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const Icon = STEP_ICONS[category] || Sparkles;
  return <Icon size={size} strokeWidth={strokeWidth} className={className} style={style} aria-hidden="true" />;
}

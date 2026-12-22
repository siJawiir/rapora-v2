import type { LucideIcon } from "lucide-react";
import {
  KpiMetricCard,
  type KpiMetricTone,
} from "@/components/ui/kpi-metric-card";

type StatsTone = "primary" | "success" | "warning" | "muted" | "danger" | "info";

const TONE_MAP: Record<StatsTone, KpiMetricTone> = {
  primary: "primary",
  success: "emerald",
  warning: "amber",
  muted: "default",
  danger: "rose",
  info: "blue",
};

interface StatsCardProps {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  tone?: StatsTone;
  compact?: boolean;
  className?: string;
}

/** Backwards-compatible wrapper delegating to `KpiMetricCard` with active semantic tones. */
export function StatsCard({
  label,
  value,
  hint,
  icon,
  tone = "primary",
  compact = false,
  className,
}: StatsCardProps): React.JSX.Element {
  return (
    <KpiMetricCard
      label={label}
      value={value}
      subtext={hint}
      icon={icon}
      tone={TONE_MAP[tone]}
      compact={compact}
      className={className}
    />
  );
}

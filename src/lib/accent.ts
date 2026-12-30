export const ACCENT_STYLES: Record<
  string,
  { bar: string; badge: string; dot: string; ring: string; softBg: string; text: string }
> = {
  indigo: {
    bar: "bg-indigo-600",
    badge: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
    dot: "bg-indigo-500",
    ring: "ring-indigo-200",
    softBg: "bg-indigo-50",
    text: "text-indigo-700",
  },
  emerald: {
    bar: "bg-emerald-600",
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
    dot: "bg-emerald-500",
    ring: "ring-emerald-200",
    softBg: "bg-emerald-50",
    text: "text-emerald-700",
  },
  amber: {
    bar: "bg-amber-500",
    badge: "bg-amber-50 text-amber-800 border-amber-200/80",
    dot: "bg-amber-500",
    ring: "ring-amber-200",
    softBg: "bg-amber-50",
    text: "text-amber-800",
  },
  rose: {
    bar: "bg-rose-500",
    badge: "bg-rose-50 text-rose-700 border-rose-200/80",
    dot: "bg-rose-500",
    ring: "ring-rose-200",
    softBg: "bg-rose-50",
    text: "text-rose-700",
  },
  sky: {
    bar: "bg-sky-600",
    badge: "bg-sky-50 text-sky-700 border-sky-200/80",
    dot: "bg-sky-500",
    ring: "ring-sky-200",
    softBg: "bg-sky-50",
    text: "text-sky-700",
  },
  violet: {
    bar: "bg-violet-600",
    badge: "bg-violet-50 text-violet-700 border-violet-200/80",
    dot: "bg-violet-500",
    ring: "ring-violet-200",
    softBg: "bg-violet-50",
    text: "text-violet-700",
  },
};

export function getAccent(color?: string | null) {
  return ACCENT_STYLES[color ?? "indigo"] ?? ACCENT_STYLES.indigo;
}

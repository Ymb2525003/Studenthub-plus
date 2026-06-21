import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPercent(value: number) {
  return `${Math.round(value)}%`;
}

export function moodToScore(mood?: string | null) {
  switch (mood) {
    case "great":
      return 92;
    case "good":
      return 78;
    case "okay":
      return 64;
    case "stressed":
      return 42;
    case "burned-out":
      return 28;
    default:
      return 55;
  }
}

export const moodPalette: Record<string, string> = {
  great: "text-emerald-300",
  good: "text-teal-300",
  okay: "text-sky-300",
  stressed: "text-amber-300",
  "burned-out": "text-rose-300"
};

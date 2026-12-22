import type { Availability, Language } from "./contracts";

export const qualityLabel = (
  quality: unknown,
  language: Language,
): string => {
  const labels: Record<string, [string, string]> = {
    available: ["Verfügbar", "Available"],
    valid: ["Verfügbar", "Available"],
    online: ["Online", "Online"],
    offline: ["Offline", "Offline"],
    unknown: ["Unbekannt", "Unknown"],
    unavailable: ["Nicht verfügbar", "Unavailable"],
    stale: ["Veraltet", "Stale"],
  };
  const entry = typeof quality === "string" ? labels[quality] : undefined;
  return entry?.[language === "de" ? 0 : 1] ?? (language === "de" ? "Unbekannt" : "Unknown");
};

export const qualityClass = (quality: unknown): Availability =>
  quality === "available" ||
  quality === "valid" ||
  quality === "online"
    ? "available"
    : quality === "offline"
      ? "unavailable"
      : quality === "unavailable" || quality === "stale"
    ? quality
    : "unknown";

export const objectQuality = (value: unknown): Availability =>
  typeof value === "object" && value !== null && "quality" in value
    ? qualityClass(value.quality)
    : "unknown";

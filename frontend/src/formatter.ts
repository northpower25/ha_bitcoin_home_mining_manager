import type { Language } from "./contracts";
import type { HomeAssistant } from "./ha-types";

export const unknownLabel = (language: Language): string =>
  language === "de" ? "Unbekannt" : "Unknown";

export const measurementValue = (
  value: unknown,
): string | number | boolean | null | undefined =>
  typeof value === "object" && value !== null && "value" in value
    ? (value.value as string | number | boolean | null | undefined)
    : (value as string | number | boolean | null | undefined);

export const formatNumber = (
  raw: unknown,
  language: Language,
  unit?: string,
  maximumFractionDigits = 2,
): string => {
  const value = measurementValue(raw);
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return unknownLabel(language);
  }
  const explicitUnit =
    typeof raw === "object" && raw !== null && "unit" in raw
      ? (raw.unit as string | null | undefined)
      : unit;
  const scaled =
    explicitUnit === "H/s"
      ? scaledHashrate(value)
      : { value, unit: explicitUnit };
  const formatted = new Intl.NumberFormat(language, {
    maximumFractionDigits,
  }).format(scaled.value);
  return scaled.unit ? `${formatted} ${scaled.unit}` : formatted;
};

export const entityUnit = (
  hass: HomeAssistant | undefined,
  entityId: string | undefined,
): string | undefined => {
  if (!entityId) return undefined;
  const unit = hass?.states[entityId]?.attributes.unit_of_measurement;
  return typeof unit === "string" ? unit : undefined;
};

export const formatEntityValue = (
  hass: HomeAssistant | undefined,
  entityId: string | undefined,
  fallback: unknown,
  language: Language,
  maximumFractionDigits = 2,
  useNativeFormatter = true,
): string => {
  const state = entityId ? hass?.states[entityId] : undefined;
  if (!useNativeFormatter) {
    return formatNumber(
      fallback,
      language,
      entityUnit(hass, entityId),
      maximumFractionDigits,
    );
  }
  if (state) {
    if (hass?.formatEntityState) {
      try {
        return hass.formatEntityState(state);
      } catch {
        // Fall through to the state attributes below.
      }
    }
    if (state.state === "unknown" || state.state === "unavailable") {
      return unknownLabel(language);
    }
    const value = Number(state.state);
    if (Number.isFinite(value)) {
      const precision = state.attributes.display_precision;
      return formatNumber(
        value,
        language,
        entityUnit(hass, entityId),
        typeof precision === "number"
          ? precision
          : maximumFractionDigits,
      );
    }
  }
  return formatNumber(fallback, language, undefined, maximumFractionDigits);
};

export const formatDateTime = (
  raw: string | null | undefined,
  language: Language,
): string => {
  if (!raw) return unknownLabel(language);
  const date = new Date(raw);
  if (Number.isNaN(date.valueOf())) return unknownLabel(language);
  return new Intl.DateTimeFormat(language, {
    dateStyle: "short",
    timeStyle: "medium",
  }).format(date);
};

export const formatText = (
  value: unknown,
  language: Language,
): string => {
  if (value === null || value === undefined || value === "") {
    return unknownLabel(language);
  }
  if (typeof value === "string" || typeof value === "number") return String(value);
  return unknownLabel(language);
};

export const displayValue = (
  key: string,
  raw: unknown,
  language: Language,
): string => {
  if (raw === null || raw === undefined) return unknownLabel(language);
  if (
    typeof raw === "object" &&
    "value" in raw &&
    ("unit" in raw || "quality" in raw)
  ) {
    return formatNumber(raw, language);
  }
  if (typeof raw === "number") {
    return formatNumber(raw, language, inferredUnit(key));
  }
  if (typeof raw === "boolean") return raw ? (language === "de" ? "Ja" : "Yes") : language === "de" ? "Nein" : "No";
  if (Array.isArray(raw)) {
    if (raw.length === 0) return unknownLabel(language);
    return raw.map((item) => displayValue("", item, language)).join(" • ");
  }
  if (typeof raw === "object") {
    const entries = Object.entries(raw);
    if (entries.length === 0) return unknownLabel(language);
    return entries
      .map(([field, item]) => `${field.replaceAll("_", " ")}: ${displayValue(field, item, language)}`)
      .join(", ");
  }
  return formatText(raw, language);
};

const inferredUnit = (key: string): string | undefined => {
  if (key.includes("power")) return "W";
  if (key.includes("temperature")) return "°C";
  if (key.includes("hashrate")) return "H/s";
  return undefined;
};

const scaledHashrate = (
  value: number,
): { value: number; unit: string } => {
  const units = ["H/s", "kH/s", "MH/s", "GH/s", "TH/s", "PH/s", "EH/s"];
  const exponent = Math.min(
    Math.floor(Math.log10(Math.abs(value) || 1) / 3),
    units.length - 1,
  );
  const index = Math.max(0, exponent);
  return { value: value / 1000 ** index, unit: units[index] ?? "H/s" };
};

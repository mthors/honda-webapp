import { dealershipCopy } from '@/content/copy/id';

/**
 * Matches the legacy seeded consultation_hours string from the initial settings migration
 * so public views automatically display the updated official showroom schedule without
 * mutating production database records.
 */
const LEGACY_DEFAULT_HOURS_PATTERN =
  /^senin\s*[-–]\s*sabtu\s*:\s*08[:.]00\s*[-–]\s*17[:.]00\s*wib$/i;

/**
 * Resolves the public showroom operating hours into clean display lines.
 * Falls back to the centralized official Honda Satrya Dealer Group schedule when
 * settings are unset or still contain the legacy seeded default.
 */
export function resolveShowroomOperatingHoursLines(
  configuredHours?: string | null
): string[] {
  const trimmed = configuredHours?.trim();
  if (!trimmed || LEGACY_DEFAULT_HOURS_PATTERN.test(trimmed)) {
    return [...dealershipCopy.dealer.operatingHoursLines];
  }

  const lines = trimmed
    .split(/\r?\n|\|/)
    .map((line) => line.trim())
    .filter(Boolean);

  return lines.length > 0 ? lines : [...dealershipCopy.dealer.operatingHoursLines];
}

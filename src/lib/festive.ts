/**
 * Auto-expires after Jan 2, 2027 (end of Jan 2, 2027 IST).
 */
export const FESTIVE_EXPIRY_TIMESTAMP = new Date("2027-01-03T00:00:00+05:30").getTime();

export const FESTIVE_BANNER_STORAGE_KEY = "skintillatingg_holiday_glow_2026_dismissed";

export function isFestiveSeasonActive(now: number = Date.now()): boolean {
  return now < FESTIVE_EXPIRY_TIMESTAMP;
}

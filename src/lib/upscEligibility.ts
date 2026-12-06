import {
  calendarDifference,
  comparePlainDates,
  parseIsoDate,
  type CalendarDifference,
  type PlainDate,
} from './dateCalculations.ts';

export const UPSC_CSE_EXAM_YEAR = 2026;
export const UPSC_CSE_CUTOFF_DATE = '2026-08-01';

export type UpscCategory =
  | 'general'
  | 'obc'
  | 'scst'
  | 'pwbd-general'
  | 'pwbd-obc'
  | 'pwbd-scst';

export const upscCategoryRules: Record<
  UpscCategory,
  { label: string; upperAgeExclusive: number; relaxationYears: number }
> = {
  general: { label: 'General / EWS', upperAgeExclusive: 32, relaxationYears: 0 },
  obc: { label: 'OBC (eligible for reservation)', upperAgeExclusive: 35, relaxationYears: 3 },
  scst: { label: 'SC / ST', upperAgeExclusive: 37, relaxationYears: 5 },
  'pwbd-general': { label: 'PwBD - General / EWS', upperAgeExclusive: 42, relaxationYears: 10 },
  'pwbd-obc': { label: 'PwBD - OBC', upperAgeExclusive: 45, relaxationYears: 13 },
  'pwbd-scst': { label: 'PwBD - SC / ST', upperAgeExclusive: 47, relaxationYears: 15 },
};

export type UpscEligibilityResult = CalendarDifference & {
  eligibleByAge: boolean;
  earliestEligibleDob: PlainDate;
  latestEligibleDob: PlainDate;
  message: string;
};

export function calculateUpsc2026AgeEligibility(
  dobValue: string,
  category: UpscCategory,
): UpscEligibilityResult | null {
  const dob = parseIsoDate(dobValue);
  const cutoff = parseIsoDate(UPSC_CSE_CUTOFF_DATE);
  if (!dob || !cutoff || comparePlainDates(dob, cutoff) > 0) return null;

  const rule = upscCategoryRules[category];
  const earliestEligibleDob = {
    year: UPSC_CSE_EXAM_YEAR - rule.upperAgeExclusive,
    month: 8,
    day: 2,
  };
  const latestEligibleDob = {
    year: UPSC_CSE_EXAM_YEAR - 21,
    month: 8,
    day: 1,
  };
  const eligibleByAge =
    comparePlainDates(dob, earliestEligibleDob) >= 0 &&
    comparePlainDates(dob, latestEligibleDob) <= 0;
  const difference = calendarDifference(dob, cutoff);
  if (!difference) return null;

  return {
    ...difference,
    eligibleByAge,
    earliestEligibleDob,
    latestEligibleDob,
    message: eligibleByAge
      ? `Within the verified CSE 2026 age window for ${rule.label}. Other eligibility conditions still apply.`
      : `Outside the verified CSE 2026 age window for ${rule.label}.`,
  };
}

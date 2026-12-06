export const MILLISECONDS_PER_DAY = 86_400_000;

export type PlainDate = {
  year: number;
  month: number;
  day: number;
};

export type CalendarDifference = {
  years: number;
  months: number;
  days: number;
  totalDays: number;
};

export function isLeapYear(year: number) {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

export function daysInMonth(year: number, month: number) {
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    return 0;
  }

  if (month === 2) return isLeapYear(year) ? 29 : 28;
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
}

export function parseIsoDate(value: string): PlainDate | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;

  const date = {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };

  if (
    date.year < 1 ||
    date.day < 1 ||
    date.day > daysInMonth(date.year, date.month)
  ) {
    return null;
  }

  return date;
}

export function todayAsPlainDate(now = new Date()): PlainDate {
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

export function comparePlainDates(left: PlainDate, right: PlainDate) {
  if (left.year !== right.year) return left.year - right.year;
  if (left.month !== right.month) return left.month - right.month;
  return left.day - right.day;
}

function utcTimestamp(date: PlainDate) {
  const value = new Date(0);
  value.setUTCHours(0, 0, 0, 0);
  value.setUTCFullYear(date.year, date.month - 1, date.day);
  return value.getTime();
}

export function signedDaysBetween(start: PlainDate, end: PlainDate) {
  return Math.round((utcTimestamp(end) - utcTimestamp(start)) / MILLISECONDS_PER_DAY);
}

export function addYearsClamped(date: PlainDate, years: number): PlainDate {
  const year = date.year + years;
  return {
    year,
    month: date.month,
    day: Math.min(date.day, daysInMonth(year, date.month)),
  };
}

export function addMonthsClamped(date: PlainDate, months: number): PlainDate {
  const zeroBasedMonth = date.month - 1 + months;
  const year = date.year + Math.floor(zeroBasedMonth / 12);
  const month = ((zeroBasedMonth % 12) + 12) % 12 + 1;

  return {
    year,
    month,
    day: Math.min(date.day, daysInMonth(year, month)),
  };
}

export function calendarDifference(
  start: PlainDate,
  end: PlainDate,
): CalendarDifference | null {
  if (comparePlainDates(start, end) > 0) return null;

  let years = end.year - start.year;
  let cursor = addYearsClamped(start, years);

  if (comparePlainDates(cursor, end) > 0) {
    years -= 1;
    cursor = addYearsClamped(start, years);
  }

  let months = (end.year - cursor.year) * 12 + end.month - cursor.month;
  let monthCursor = addMonthsClamped(cursor, months);

  if (comparePlainDates(monthCursor, end) > 0) {
    months -= 1;
    monthCursor = addMonthsClamped(cursor, months);
  }

  return {
    years,
    months,
    days: signedDaysBetween(monthCursor, end),
    totalDays: signedDaysBetween(start, end),
  };
}

export function absoluteCalendarDifference(
  first: PlainDate,
  second: PlainDate,
): CalendarDifference {
  const [start, end] =
    comparePlainDates(first, second) <= 0 ? [first, second] : [second, first];

  return calendarDifference(start, end) as CalendarDifference;
}

export function daysUntilNextBirthday(birthDate: PlainDate, today: PlainDate) {
  let nextBirthday = addYearsClamped(birthDate, today.year - birthDate.year);

  if (comparePlainDates(nextBirthday, today) < 0) {
    nextBirthday = addYearsClamped(birthDate, today.year - birthDate.year + 1);
  }

  return signedDaysBetween(today, nextBirthday);
}

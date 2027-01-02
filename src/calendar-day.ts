/**
 * @file
 *
 * Contains utility functions for calendar days written as `yyyy-MM-dd`, which sort as text in date order.
 */

import {
  getMandatoryNamedGroup,
  getOptionalNamedGroup
} from './reg-exp.ts';

const CALENDAR_DAY_REG_EXP = /^\d{4}-\d{2}-\d{2}$/;

// A zone is `Z`, or an offset in any ISO 8601 form: `+02:00`, `+0200` or `+02`.
const DATE_OR_DATE_TIME_REG_EXP = /^(?<Day>\d{4}-\d{2}-\d{2})(?:[t ](?<Time>\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?)(?<Zone>z|(?<ZoneHours>[+-]\d{2})(?::?(?<ZoneMinutes>\d{2}))?)?)?$/i;

const MAX_YEAR = 9999;

/**
 * Checks whether a string is a calendar day that exists, written as `yyyy-MM-dd`.
 *
 * @param $string - The string to check.
 * @returns `true` for a day that exists, `false` for one that does not, such as `2026-02-31`, and for any other text.
 *
 * @example
 * ```ts
 * isCalendarDay('2028-02-29') // true
 * isCalendarDay('2026-02-29') // false
 * isCalendarDay('2026-01-31T10:00') // false
 * ```
 */
export function isCalendarDay($string: string): boolean {
  if (!CALENDAR_DAY_REG_EXP.test($string)) {
    return false;
  }
  const date = new Date(`${$string}T00:00:00Z`);
  // A day past the end of its month, such as `2026-02-31`, rolls over into the next one.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith($string);
}

/**
 * Reads the calendar day of a date or a date-time, in the local time zone.
 *
 * A date is `yyyy-MM-dd`. A date-time adds a `T` or a space and a time, `HH:mm`, `HH:mm:ss` or `HH:mm:ss.SSS`, and may
 * end in a zone: `Z`, `+02:00`, `+0200` or `+02`. Letters may be in either case. Spaces around the text are not
 * trimmed.
 *
 * @param $string - The date or the date-time.
 * @returns The `yyyy-MM-dd` day. A date-time with a zone is moved to the local time zone first; one without a zone is
 *   local already. `null` when the text is neither a date nor a date-time, when its day, time or offset does not exist,
 *   and when the move leaves the years 0000 to 9999.
 *
 * @example
 * ```ts
 * parseCalendarDay('2026-01-31') // '2026-01-31'
 * parseCalendarDay('2026-01-31 23:59') // '2026-01-31'
 * parseCalendarDay('2026-01-31T23:59:59Z') // '2026-02-01' in Berlin
 * parseCalendarDay('2026-02-31') // null
 * ```
 */
export function parseCalendarDay($string: string): null | string {
  const match = DATE_OR_DATE_TIME_REG_EXP.exec($string);
  if (!match) {
    return null;
  }

  const day = getMandatoryNamedGroup(match, 'Day');
  if (!isCalendarDay(day)) {
    return null;
  }

  const time = getOptionalNamedGroup(match, 'Time');
  if (time === null) {
    return day;
  }

  // `+02:00` is the one form of an offset that every engine reads. `Date` refuses a time or an offset that does not exist.
  const zoneHours = getOptionalNamedGroup(match, 'ZoneHours');
  const offset = zoneHours === null ? 'Z' : `${zoneHours}:${getOptionalNamedGroup(match, 'ZoneMinutes') ?? '00'}`;
  const date = new Date(`${day}T${time}${offset}`);
  if (Number.isNaN(date.getTime())) {
    return null;
  }

  if (getOptionalNamedGroup(match, 'Zone') === null) {
    return day;
  }
  return hasLocalCalendarDay(date) ? toLocalCalendarDay(date) : null;
}

/**
 * Writes the calendar day of a date in the local time zone, in ASCII digits whatever the locale.
 *
 * @param date - The date.
 * @returns The `yyyy-MM-dd` day.
 * @throws `RangeError` when the date is invalid or its local year is outside 0000 to 9999.
 *
 * @example
 * ```ts
 * toLocalCalendarDay(new Date(2026, 0, 31, 23, 59)) // '2026-01-31'
 * ```
 */
export function toLocalCalendarDay(date: Date): string {
  const YEAR_LENGTH = 4;
  const MONTH_OR_DAY_LENGTH = 2;

  if (!hasLocalCalendarDay(date)) {
    throw new RangeError('The date is invalid or its year is outside 0000 to 9999.');
  }

  return [
    String(date.getFullYear()).padStart(YEAR_LENGTH, '0'),
    String(date.getMonth() + 1).padStart(MONTH_OR_DAY_LENGTH, '0'),
    String(date.getDate()).padStart(MONTH_OR_DAY_LENGTH, '0')
  ].join('-');
}

function hasLocalCalendarDay(date: Date): boolean {
  const year = date.getFullYear();
  // An invalid date has the year `NaN`, which fails both comparisons.
  return year >= 0 && year <= MAX_YEAR;
}

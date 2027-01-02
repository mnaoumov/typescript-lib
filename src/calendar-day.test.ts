import {
  afterEach,
  describe,
  expect,
  it,
  vi
} from 'vitest';

import {
  isCalendarDay,
  parseCalendarDay,
  toLocalCalendarDay
} from './calendar-day.ts';

const MILLISECONDS_IN_HOUR = 3_600_000;

// No zone here is UTC, where a date-time keeps its day even when nothing moves it.
const AUCKLAND_OFFSET_IN_HOURS = 13;
const HONOLULU_OFFSET_IN_HOURS = -10;

/*
 * Stubbing the `TZ` environment variable instead would change nothing in a worker thread, where the mutation run and
 * the VM pool run this file.
 */
function stubLocalTimeZone(offsetInHours: number): void {
  vi.spyOn(Date.prototype, 'getFullYear').mockImplementation(function getFullYear(this: Date) {
    return toShiftedDate(this, offsetInHours).getUTCFullYear();
  });
  vi.spyOn(Date.prototype, 'getMonth').mockImplementation(function getMonth(this: Date) {
    return toShiftedDate(this, offsetInHours).getUTCMonth();
  });
  vi.spyOn(Date.prototype, 'getDate').mockImplementation(function getDate(this: Date) {
    return toShiftedDate(this, offsetInHours).getUTCDate();
  });
}

function toShiftedDate(date: Date, offsetInHours: number): Date {
  return new Date(date.getTime() + offsetInHours * MILLISECONDS_IN_HOUR);
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('isCalendarDay', () => {
  it.each([
    '2026-01-31',
    '2028-02-29',
    '0000-01-01',
    '9999-12-31'
  ])('should accept %s', ($string) => {
    expect(isCalendarDay($string)).toBe(true);
  });

  it.each([
    '',
    'today',
    '2026',
    '2026-1-31',
    '2026-02-29',
    '2026-02-31',
    '2026-04-31',
    '2026-13-01',
    '2026-00-10',
    '2026-01-00',
    '2026-01-32',
    '2026-01-31T10:00',
    ' 2026-01-31',
    '2026-01-31 ',
    '12026-01-31',
    '-002026-01-31'
  ])('should refuse %j', ($string) => {
    expect(isCalendarDay($string)).toBe(false);
  });
});

describe('parseCalendarDay', () => {
  it('should read a date as itself', () => {
    expect(parseCalendarDay('2026-01-31')).toBe('2026-01-31');
  });

  it.each([
    '2026-01-31T00:00',
    '2026-01-31 23:59',
    '2026-01-31t23:59:59',
    '2026-01-31T23:59:59.999'
  ])('should read the day of %s, which has no zone, whatever the local one', ($string) => {
    for (const offsetInHours of [AUCKLAND_OFFSET_IN_HOURS, HONOLULU_OFFSET_IN_HOURS]) {
      stubLocalTimeZone(offsetInHours);
      expect(parseCalendarDay($string)).toBe('2026-01-31');
    }
  });

  it.each([
    [AUCKLAND_OFFSET_IN_HOURS, '2026-01-30T10:59:59Z', '2026-01-30T11:00:00Z'],
    [AUCKLAND_OFFSET_IN_HOURS, '2026-01-30t10:59:59z', '2026-01-30t11:00:00z'],
    [AUCKLAND_OFFSET_IN_HOURS, '2026-01-30 12:59+02:00', '2026-01-30 13:00+02:00'],
    [AUCKLAND_OFFSET_IN_HOURS, '2026-01-30T12:59+0200', '2026-01-30T13:00+0200'],
    [AUCKLAND_OFFSET_IN_HOURS, '2026-01-30T12:59+02', '2026-01-30T13:00+02'],
    [HONOLULU_OFFSET_IN_HOURS, '2026-01-31T09:59:59.999Z', '2026-01-31T10:00:00.000Z'],
    [HONOLULU_OFFSET_IN_HOURS, '2026-01-31T06:29-03:30', '2026-01-31T06:30-03:30'],
    [HONOLULU_OFFSET_IN_HOURS, '2026-01-31T06:29-0330', '2026-01-31T06:30-0330'],
    [HONOLULU_OFFSET_IN_HOURS, '2026-01-31T06:59-03', '2026-01-31T07:00-03']
  ])('should move a date-time with a zone to the local one: at UTC offset %d, %s ends a day and %s starts the next', (offsetInHours, endOfDay, startOfNextDay) => {
    stubLocalTimeZone(offsetInHours);
    expect(parseCalendarDay(endOfDay)).toBe('2026-01-30');
    expect(parseCalendarDay(startOfNextDay)).toBe('2026-01-31');
  });

  it.each([
    '',
    'someday',
    '2025',
    '2025-02-31',
    '2025-13-01',
    '2025-02-31T10:00Z',
    '2025-01-01 or so',
    ' 2025-01-01',
    '[[2025-01-01]]',
    '2025-01-01T99:00',
    '2025-01-01T99:00Z',
    '2025-01-01 10:60',
    '2025-01-01T10:00:60',
    '2025-01-01T10:00+99:00',
    '2025-01-01T10:00+0260',
    '2025-01-01T10:00+2',
    '2025-01-01T10:00+020'
  ])('should read no day in %j', ($string) => {
    expect(parseCalendarDay($string)).toBeNull();
  });

  it.each([
    [AUCKLAND_OFFSET_IN_HOURS, '9999-12-31T23:59:59Z'],
    [HONOLULU_OFFSET_IN_HOURS, '0000-01-01T00:00:00Z']
  ])('should read no day when the move to UTC offset %d takes %s out of the four-digit years', (offsetInHours, $string) => {
    stubLocalTimeZone(offsetInHours);
    expect(parseCalendarDay($string)).toBeNull();
  });
});

describe('toLocalCalendarDay', () => {
  it.each([
    [AUCKLAND_OFFSET_IN_HOURS, '2026-02-01'],
    [HONOLULU_OFFSET_IN_HOURS, '2026-01-31']
  ])('should write the day in the local time zone: UTC offset %d', (offsetInHours, day) => {
    stubLocalTimeZone(offsetInHours);
    expect(toLocalCalendarDay(new Date('2026-01-31T11:30:00Z'))).toBe(day);
  });

  it('should pad the year, the month and the day', () => {
    const date = new Date(2026, 2, 5);
    date.setFullYear(987);
    expect(toLocalCalendarDay(date)).toBe('0987-03-05');
  });

  it('should write the first and the last year it can', () => {
    const date = new Date(2026, 11, 31);
    date.setFullYear(0);
    expect(toLocalCalendarDay(date)).toBe('0000-12-31');
    date.setFullYear(9999);
    expect(toLocalCalendarDay(date)).toBe('9999-12-31');
  });

  it('should throw on a date it cannot write', () => {
    expect(() => toLocalCalendarDay(new Date(NaN))).toThrow(new RangeError('The date is invalid or its year is outside 0000 to 9999.'));
    expect(() => toLocalCalendarDay(new Date(10_000, 0, 1))).toThrow(RangeError);
    const date = new Date(2026, 0, 1);
    date.setFullYear(-1);
    expect(() => toLocalCalendarDay(date)).toThrow(RangeError);
  });
});

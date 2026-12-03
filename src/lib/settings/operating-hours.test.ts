import { describe, it, expect } from 'vitest';
import { resolveShowroomOperatingHoursLines } from './operating-hours';

describe('resolveShowroomOperatingHoursLines', () => {
  const expectedOfficialLines = [
    'Senin–Jumat: 07:00–17:00 WIB',
    'Sabtu: 07:00–16:00 WIB',
    'Minggu: 07:00–15:00 WIB',
  ];

  it('returns the official 3-line showroom schedule when settings are unset or empty', () => {
    expect(resolveShowroomOperatingHoursLines(undefined)).toEqual(expectedOfficialLines);
    expect(resolveShowroomOperatingHoursLines(null)).toEqual(expectedOfficialLines);
    expect(resolveShowroomOperatingHoursLines('   ')).toEqual(expectedOfficialLines);
  });

  it('replaces the legacy seeded default with the official 3-line showroom schedule', () => {
    expect(resolveShowroomOperatingHoursLines('Senin - Sabtu: 08:00 - 17:00 WIB')).toEqual(
      expectedOfficialLines
    );
  });

  it('preserves explicit custom schedules and splits multi-line or pipe-delimited values', () => {
    expect(resolveShowroomOperatingHoursLines('Senin - Jumat: 08:30 - 16:30 WIB')).toEqual([
      'Senin - Jumat: 08:30 - 16:30 WIB',
    ]);
    expect(
      resolveShowroomOperatingHoursLines(
        'Senin–Jumat: 07:00–17:00 WIB | Sabtu: 07:00–16:00 WIB | Minggu: 07:00–15:00 WIB'
      )
    ).toEqual(expectedOfficialLines);
  });
});

import { resolveFirstDayOfWeek, resolveWeekend } from './locale';

describe('locale', () => {
  describe('resolveFirstDayOfWeek', () => {
    it('uses Intl week info when available', () => {
      expect(resolveFirstDayOfWeek('en-US')).toBe(0);
      expect(resolveFirstDayOfWeek('ru')).toBe(1);
      expect(resolveFirstDayOfWeek('pl')).toBe(1);
      expect(resolveFirstDayOfWeek('ar-EG')).toBe(6);
    });

    it('falls back to the built-in region table when Intl week info is disabled', () => {
      const options = { useIntlWeekInfo: false };
      expect(resolveFirstDayOfWeek('en-US', options)).toBe(0);
      expect(resolveFirstDayOfWeek('ar-EG', options)).toBe(6);
      expect(resolveFirstDayOfWeek('ru', options)).toBe(1);
      expect(resolveFirstDayOfWeek('pl', options)).toBe(1);
    });

    it('maximizes the locale to find its region', () => {
      expect(resolveFirstDayOfWeek('en', { useIntlWeekInfo: false })).toBe(0);
      expect(resolveFirstDayOfWeek('ja', { useIntlWeekInfo: false })).toBe(0);
    });

    it('returns Monday for an unknown region or invalid locale string', () => {
      expect(resolveFirstDayOfWeek('xx-invalid')).toBe(1);
      expect(resolveFirstDayOfWeek('xx-invalid', { useIntlWeekInfo: false })).toBe(1);
      expect(resolveFirstDayOfWeek('')).toBe(1);
      expect(resolveFirstDayOfWeek('not a locale!!')).toBe(1);
    });
  });

  describe('resolveWeekend', () => {
    it('maps Intl weekend days with Sunday as 0', () => {
      expect(resolveWeekend('en-US')).toEqual([6, 0]);
      expect(resolveWeekend('ar-EG')).toEqual([5, 6]);
    });

    it('falls back to Saturday and Sunday', () => {
      expect(resolveWeekend('en-US', { useIntlWeekInfo: false })).toEqual([6, 0]);
      expect(resolveWeekend('xx-invalid')).toEqual([6, 0]);
      expect(resolveWeekend('not a locale!!')).toEqual([6, 0]);
    });
  });
});

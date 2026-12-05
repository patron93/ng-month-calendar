import { CalendarWidgetEventKind } from '../../calendar-widget.models';
import { dayMarkOf } from './calendar-widget-datepicker.helpers';
import { CalendarWidgetDayMark } from './calendar-widget-datepicker.models';

describe('dayMarkOf', () => {
  const info = {
    isVacation: false,
    isPlanned: false,
    dots: [CalendarWidgetEventKind.Event],
  };

  it('prefers today over vacation and planned', () => {
    expect(dayMarkOf(true, { ...info, dots: [], isVacation: true, isPlanned: true }))
      .toBe(CalendarWidgetDayMark.Today);
  });

  it('prefers vacation over planned', () => {
    expect(dayMarkOf(false, { ...info, dots: [], isVacation: true, isPlanned: true }))
      .toBe(CalendarWidgetDayMark.Vacation);
  });

  it('marks planned days and leaves other days unmarked', () => {
    expect(dayMarkOf(false, { ...info, dots: [], isPlanned: true }))
      .toBe(CalendarWidgetDayMark.Planned);
    expect(dayMarkOf(false, { ...info, dots: [] })).toBeNull();
  });
});

import { EventPosition, MultiDayMode, OverflowMode } from './layout.models';

describe('layout enums', () => {
  it('has the MultiDayMode values', () => {
    expect({ ...MultiDayMode }).toEqual({ Span: 'span', Repeat: 'repeat' });
  });

  it('has the OverflowMode values', () => {
    expect({ ...OverflowMode }).toEqual({ More: 'more', Scroll: 'scroll', Expand: 'expand' });
  });

  it('has the EventPosition values', () => {
    expect({ ...EventPosition }).toEqual({
      Single: 'single',
      Start: 'start',
      Middle: 'middle',
      End: 'end',
    });
  });
});

import { InvalidReason } from './events.models';

describe('events enums', () => {
  it('has the InvalidReason values', () => {
    expect({ ...InvalidReason }).toEqual({
      UnparseableDate: 'unparseable-date',
      EndBeforeStart: 'end-before-start',
    });
  });
});

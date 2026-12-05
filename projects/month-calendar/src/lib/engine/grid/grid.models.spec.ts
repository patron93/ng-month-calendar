import { WeeksMode } from './grid.models';

describe('grid enums', () => {
  it('has the WeeksMode values', () => {
    expect({ ...WeeksMode }).toEqual({ Fixed: 'fixed', Auto: 'auto' });
  });
});

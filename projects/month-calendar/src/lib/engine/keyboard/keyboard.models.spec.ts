import { KeyboardKey } from './keyboard.models';

describe('keyboard enums', () => {
  it('has the KeyboardKey values', () => {
    expect({ ...KeyboardKey }).toEqual({
      ArrowLeft: 'ArrowLeft',
      ArrowRight: 'ArrowRight',
      ArrowUp: 'ArrowUp',
      ArrowDown: 'ArrowDown',
      Home: 'Home',
      End: 'End',
      PageUp: 'PageUp',
      PageDown: 'PageDown',
      Enter: 'Enter',
      Space: ' ',
    });
  });
});

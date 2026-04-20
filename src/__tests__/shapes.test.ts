import { inset, pathForCircle, pathForRect } from '../ui/shapes';

describe('inset', () => {
  it('expands the rect by padding on all sides', () => {
    const r = { x: 10, y: 10, width: 100, height: 100 };
    expect(inset(r, 5)).toEqual({ x: 5, y: 5, width: 110, height: 110 });
  });
});

describe('pathForCircle', () => {
  it('produces a closed circle path', () => {
    const d = pathForCircle({ x: 0, y: 0, width: 40, height: 40 });
    expect(d).toContain('M 20 20');
    expect(d).toMatch(/a 20,20/);
  });
});

describe('pathForRect', () => {
  it('produces a rounded-rect path', () => {
    const d = pathForRect({ x: 0, y: 0, width: 20, height: 20 }, 4);
    expect(d.startsWith('M ')).toBe(true);
    expect(d.endsWith(' Z')).toBe(true);
  });
});

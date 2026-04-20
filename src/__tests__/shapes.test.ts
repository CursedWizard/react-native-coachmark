import {
  inset,
  pathForCircle,
  pathForRect,
  scaleRectAroundCenter,
} from '../ui/shapes';

describe('inset', () => {
  it('expands the rect by padding on all sides', () => {
    const r = { x: 10, y: 10, width: 100, height: 100 };
    expect(inset(r, 5)).toEqual({ x: 5, y: 5, width: 110, height: 110 });
  });
});

describe('scaleRectAroundCenter', () => {
  it('scales about the center', () => {
    const r = { x: 10, y: 20, width: 100, height: 40 };
    const scaled = scaleRectAroundCenter(r, 2);
    expect(scaled.width).toBe(200);
    expect(scaled.height).toBe(80);
    expect(scaled.x + scaled.width / 2).toBe(10 + 50);
    expect(scaled.y + scaled.height / 2).toBe(20 + 20);
  });

  it('returns the input rect for invalid scale', () => {
    const rect = { x: 0, y: 0, width: 10, height: 10 };
    expect(scaleRectAroundCenter(rect, NaN)).toEqual(rect);
    expect(scaleRectAroundCenter(rect, 0)).toEqual(rect);
    expect(scaleRectAroundCenter(rect, -1)).toEqual(rect);
  });

  it('composes with inset for typical spotlight sizing', () => {
    const measured = { x: 0, y: 0, width: 50, height: 50 };
    const padded = inset(measured, 10);
    const hole = scaleRectAroundCenter(padded, 1.2);
    expect(hole.width).toBeCloseTo(padded.width * 1.2);
    expect(hole.height).toBeCloseTo(padded.height * 1.2);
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

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFibonacciTiling,
  CELESTIAL_SPHERE_RADII,
  CELESTIAL_SPHERE_VIEWBOX,
  computeContrastRatio,
  EMBLEM_RADII,
  EMBLEM_VIEWBOX,
  FIBONACCI_SPACING_PX,
  FIBONACCI_SPIRAL_TERMS,
  GOLDEN_RATIO_PHI,
  HELLENIC_PALETTE,
  MEANDER_UNIT_HEIGHT,
  MEANDER_UNIT_POINTS,
  MEANDER_UNIT_WIDTH,
} from './hellenicGeometryMath';

test('Fibonacci spacing scale and emblem/sphere radii match specification', () => {
  assert.deepEqual([...FIBONACCI_SPACING_PX], [3, 5, 8, 13, 21, 34, 55, 89, 144]);
  assert.deepEqual([...EMBLEM_RADII], [13, 21, 34]);
  assert.equal(EMBLEM_VIEWBOX, 89);
  assert.deepEqual([...CELESTIAL_SPHERE_RADII], [21, 34, 55, 89, 144]);
  assert.equal(CELESTIAL_SPHERE_VIEWBOX, 377);
  assert.ok(Math.abs(GOLDEN_RATIO_PHI - 1.61803398875) < 1e-10);
});

test('Hellenic meander unit is 21x13, tiles seamlessly, and uses Fibonacci segment lengths', () => {
  assert.equal(MEANDER_UNIT_WIDTH, 21);
  assert.equal(MEANDER_UNIT_HEIGHT, 13);

  const first = MEANDER_UNIT_POINTS[0];
  const last = MEANDER_UNIT_POINTS[MEANDER_UNIT_POINTS.length - 1];
  assert.equal(first[0], 0);
  assert.equal(last[0], MEANDER_UNIT_WIDTH);
  assert.equal(first[1], last[1], 'Meander start and end Y must align for seamless tiling');

  const fibSet = new Set([1, 2, 3, 5, 8, 13, 21]);
  for (let i = 1; i < MEANDER_UNIT_POINTS.length; i += 1) {
    const [x1, y1] = MEANDER_UNIT_POINTS[i - 1];
    const [x2, y2] = MEANDER_UNIT_POINTS[i];
    const dx = Math.abs(x2 - x1);
    const dy = Math.abs(y2 - y1);
    assert.ok((dx === 0) !== (dy === 0), 'Every meander segment must be axis-aligned');
    const len = dx + dy;
    assert.ok(fibSet.has(len), `Segment length ${len} must be a Fibonacci number`);
  }
});

test('Fibonacci square tiling (1..89) tiles an exact 144x89 rectangle with zero area overlap', () => {
  const tiling = buildFibonacciTiling();
  assert.equal(tiling.squares.length, FIBONACCI_SPIRAL_TERMS.length);
  assert.equal(tiling.width, 144);
  assert.equal(tiling.height, 89);

  const sumAreas = tiling.squares.reduce((acc, sq) => acc + sq.size * sq.size, 0);
  assert.equal(sumAreas, 144 * 89);

  for (const sq of tiling.squares) {
    assert.ok(sq.x >= 0 && sq.y >= 0);
    assert.ok(sq.x + sq.size <= tiling.width);
    assert.ok(sq.y + sq.size <= tiling.height);
  }
});

test('Unified Hellenic palette meets WCAG AA contrast (>= 4.5:1) for all primary text pairings', () => {
  const textPairings: Array<[string, string, string]> = [
    ['graphite on marble', HELLENIC_PALETTE.graphite, HELLENIC_PALETTE.marble],
    ['graphite on mineralWhite', HELLENIC_PALETTE.graphite, HELLENIC_PALETTE.mineralWhite],
    ['graphite on limestone', HELLENIC_PALETTE.graphite, HELLENIC_PALETTE.limestone],
    ['scientificGray on marble', HELLENIC_PALETTE.scientificGray, HELLENIC_PALETTE.marble],
    ['scientificGray on mineralWhite', HELLENIC_PALETTE.scientificGray, HELLENIC_PALETTE.mineralWhite],
    ['celestialNavy on marble', HELLENIC_PALETTE.celestialNavy, HELLENIC_PALETTE.marble],
    ['astronomicalBlue on mineralWhite', HELLENIC_PALETTE.astronomicalBlue, HELLENIC_PALETTE.mineralWhite],
    ['terracotta on mineralWhite', HELLENIC_PALETTE.terracotta, HELLENIC_PALETTE.mineralWhite],
    ['terracotta on marble', HELLENIC_PALETTE.terracotta, HELLENIC_PALETTE.marble],
    ['stateOk on mineralWhite', HELLENIC_PALETTE.stateOk, HELLENIC_PALETTE.mineralWhite],
    ['stateWarn on mineralWhite', HELLENIC_PALETTE.stateWarn, HELLENIC_PALETTE.mineralWhite],
    ['stateErr on mineralWhite', HELLENIC_PALETTE.stateErr, HELLENIC_PALETTE.mineralWhite],
    ['mineralWhite on celestialNavy', HELLENIC_PALETTE.mineralWhite, HELLENIC_PALETTE.celestialNavy],
  ];

  for (const [label, fg, bg] of textPairings) {
    const ratio = computeContrastRatio(fg, bg);
    assert.ok(
      ratio >= 4.5,
      `WCAG AA contrast failure for ${label}: got ${ratio.toFixed(2)}:1 (expected >= 4.5:1)`
    );
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFibonacciTiling,
  buildPerspectiveFibonacciFloorInlay,
  buildPlatonicSolidProjection,
  CELESTIAL_SPHERE_RADII,
  CELESTIAL_SPHERE_VIEWBOX,
  computeContrastRatio,
  EMBLEM_RADII,
  EMBLEM_VIEWBOX,
  FIBONACCI_SPACING_PX,
  FIBONACCI_SPIRAL_TERMS,
  generateDeterministicStarfield,
  getPlatonicSolidMesh,
  GOLDEN_RATIO_PHI,
  HELLENIC_PALETTE,
  MEANDER_UNIT_HEIGHT,
  MEANDER_UNIT_POINTS,
  MEANDER_UNIT_WIDTH,
  sampleLogarithmicGoldenSpiral,
  type PlatonicSolidType,
} from './hellenicGeometryMath';

test('Fibonacci spacing scale (3..233) and emblem/sphere radii match specification', () => {
  assert.deepEqual([...FIBONACCI_SPACING_PX], [3, 5, 8, 13, 21, 34, 55, 89, 144, 233]);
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

test('Fibonacci square tiling (1..89) tiles an exact 144x89 rectangle with C1 arc continuity', () => {
  const tiling = buildFibonacciTiling();
  assert.equal(tiling.squares.length, FIBONACCI_SPIRAL_TERMS.length);
  assert.equal(tiling.width, 144);
  assert.equal(tiling.height, 89);

  const sumAreas = tiling.squares.reduce((acc, sq) => acc + sq.size * sq.size, 0);
  assert.equal(sumAreas, 144 * 89);

  for (let i = 0; i < tiling.squares.length; i += 1) {
    const sq = tiling.squares[i];
    assert.ok(sq.x >= 0 && sq.y >= 0);
    assert.ok(sq.x + sq.size <= tiling.width);
    assert.ok(sq.y + sq.size <= tiling.height);
    if (i > 0) {
      const prev = tiling.squares[i - 1];
      assert.deepEqual(sq.startPoint, prev.endPoint, `Arc ${i} must connect seamlessly to arc ${i - 1}`);
    }
  }
});

test('Perspective Fibonacci floor inlay stays bounded within floor band and preserves all 11 squares', () => {
  const cfg = {
    centerX: 1020,
    topY: 660,
    bottomY: 855,
    topWidth: 420,
    bottomWidth: 740,
    depthRatio: 2.35,
  };
  const inlay = buildPerspectiveFibonacciFloorInlay(cfg, 12);
  assert.equal(inlay.squarePolygons.length, 11);
  assert.ok(inlay.spiralPath.startsWith('M '));
  assert.ok(inlay.bounds.minY >= cfg.topY - 0.5 && inlay.bounds.maxY <= cfg.bottomY + 0.5);
  assert.ok(inlay.bounds.minX >= cfg.centerX - cfg.bottomWidth / 2 - 0.5);
  assert.ok(inlay.bounds.maxX <= cfg.centerX + cfg.bottomWidth / 2 + 0.5);
});

test('Logarithmic golden spiral grows by exact factor phi per quarter turn', () => {
  const pts = sampleLogarithmicGoldenSpiral(10, 0, Math.PI, 4);
  const r0 = pts[0].r;
  const rQuarter = pts[2].r; // theta = pi/2
  const rHalf = pts[4].r; // theta = pi
  assert.ok(Math.abs(rQuarter / r0 - GOLDEN_RATIO_PHI) < 1e-10);
  assert.ok(Math.abs(rHalf / rQuarter - GOLDEN_RATIO_PHI) < 1e-10);
});

test('All five Platonic solids have exact vertex and edge counts and finite projections', () => {
  const expected: Record<PlatonicSolidType, { v: number; e: number }> = {
    tetrahedron: { v: 4, e: 6 },
    cube: { v: 8, e: 12 },
    octahedron: { v: 6, e: 12 },
    dodecahedron: { v: 20, e: 30 },
    icosahedron: { v: 12, e: 30 },
  };

  for (const [solid, counts] of Object.entries(expected) as Array<[PlatonicSolidType, { v: number; e: number }]>) {
    const mesh = getPlatonicSolidMesh(solid);
    assert.equal(mesh.vertices.length, counts.v, `${solid} vertex count`);
    assert.equal(mesh.edges.length, counts.e, `${solid} edge count`);

    const proj = buildPlatonicSolidProjection(solid, 28, 28, 18);
    assert.equal(proj.vertexCount, counts.v);
    assert.equal(proj.edgeCount, counts.e);
    for (const edge of proj.edges) {
      assert.ok(Number.isFinite(edge.x1) && Number.isFinite(edge.y1));
      assert.ok(Number.isFinite(edge.x2) && Number.isFinite(edge.y2));
    }
  }
});

test('Deterministic starfield reproduces identical stars inside oculus bounds', () => {
  const a = generateDeterministicStarfield(40, 100, 100, 80, 60, 1013421);
  const b = generateDeterministicStarfield(40, 100, 100, 80, 60, 1013421);
  assert.deepEqual(a, b);
  assert.equal(a.length, 40);
  for (const s of a) {
    const norm = ((s.x - 100) / 80) ** 2 + ((s.y - 100) / 60) ** 2;
    assert.ok(norm <= 1.0, 'Every star must fall strictly inside oculus ellipse');
  }
});

test('Unified Observatory palette meets WCAG AA contrast (>= 4.5:1) for all primary text pairings', () => {
  const textPairings: Array<[string, string, string]> = [
    ['graphite on marble', HELLENIC_PALETTE.graphite, HELLENIC_PALETTE.marble],
    ['graphite on mineralWhite', HELLENIC_PALETTE.graphite, HELLENIC_PALETTE.mineralWhite],
    ['graphite on limestone', HELLENIC_PALETTE.graphite, HELLENIC_PALETTE.limestone],
    ['scientificGray on marble', HELLENIC_PALETTE.scientificGray, HELLENIC_PALETTE.marble],
    ['scientificGray on mineralWhite', HELLENIC_PALETTE.scientificGray, HELLENIC_PALETTE.mineralWhite],
    ['celestialNavy on marble', HELLENIC_PALETTE.celestialNavy, HELLENIC_PALETTE.marble],
    ['celestialNavy on mineralWhite', HELLENIC_PALETTE.celestialNavy, HELLENIC_PALETTE.mineralWhite],
    ['astronomicalBlue on mineralWhite', HELLENIC_PALETTE.astronomicalBlue, HELLENIC_PALETTE.mineralWhite],
    ['terracotta on mineralWhite', HELLENIC_PALETTE.terracotta, HELLENIC_PALETTE.mineralWhite],
    ['terracotta on marble', HELLENIC_PALETTE.terracotta, HELLENIC_PALETTE.marble],
    ['stateOk on mineralWhite', HELLENIC_PALETTE.stateOk, HELLENIC_PALETTE.mineralWhite],
    ['stateWarn on mineralWhite', HELLENIC_PALETTE.stateWarn, HELLENIC_PALETTE.mineralWhite],
    ['stateErr on mineralWhite', HELLENIC_PALETTE.stateErr, HELLENIC_PALETTE.mineralWhite],
    ['mineralWhite on celestialNavy', HELLENIC_PALETTE.mineralWhite, HELLENIC_PALETTE.celestialNavy],
    ['marble on sky', HELLENIC_PALETTE.marble, HELLENIC_PALETTE.sky],
    ['goldLight on sky', HELLENIC_PALETTE.goldLight, HELLENIC_PALETTE.sky],
  ];

  for (const [label, fg, bg] of textPairings) {
    const ratio = computeContrastRatio(fg, bg);
    assert.ok(
      ratio >= 4.5,
      `WCAG AA contrast failure for ${label}: got ${ratio.toFixed(2)}:1 (expected >= 4.5:1)`
    );
  }
});

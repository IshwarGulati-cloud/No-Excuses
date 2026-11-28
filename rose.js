function addRose(center, axis, L, pal, layers = 5) {
  const fr = frame(center, axis), GA = Math.PI * (3 - Math.sqrt(5));
  const roseCol = (u, v, av, front) => {
    if (!front) return mix3(pal.back, pal.edge, smooth(0.5, 1, u) * 0.55);
    let c = mix3(pal.base, pal.mid, smooth(0.15, 0.7, u));
    return mix3(c, pal.edge, Math.max(smooth(0.76, 1, u), smooth(0.82, 1, av) * 0.7));
  };
  let idx = 0;
  for (let l = 0; l < layers; l++) {
    const t = l / (layers - 1), count = 5 + l * 2;
    for (let i = 0; i < count; i++) {
      const az = idx++ * GA + rnd(-0.12, 0.12);
      addPetal(fr, {
        L: L * (0.48 + 0.52 * t) * rnd(0.92, 1.06),
        W: L * (0.28 + 0.22 * t) * rnd(0.92, 1.08),
        az, r0: 0.04 + 0.16 * t,
        phi0: 0.18 + 0.82 * t + rnd(-0.06, 0.06),
        a1: 0.25 + 0.75 * t, a2: 0.2 + 1.4 * t * t,
        tw: rnd(-0.25, 0.25), k: 0.62 - 0.28 * t, ruf: 0.10 + 0.12 * t,
        fr: 12, ph: rnd(0, TAU), wp0: 0.58, wp1: 0.58, rib: 0.04,
      }, roseCol, 2800 + l * 650, 120 + l * 40, { hBase: pal.mid, hTip: pal.edge });
    }
  }
  const sepalCol = (u, v, av) => mix3([0.12, 0.30, 0.09], [0.34, 0.52, 0.18], u * 0.7 + av * 0.3);
  for (let i = 0; i < 5; i++) {
    addPetal(fr, { L: L * 0.55, W: L * 0.12, az: i * TAU / 5 + rnd(-0.1, 0.1), phi0: 1.35, a1: 0.7, a2: 0.8, k: 0.2, ruf: 0.05, fr: 10 },
      sepalCol, 1600, 80, { hBase: [0.45, 0.6, 0.3], hTip: [0.7, 0.8, 0.55], hScale: 0.6 });
  }
}

function buildRoseScene(pal) {
  const root = [0.08, -2.5, -0.35];
  const blooms = [
    { c: [-0.22, 0.62, 0.26], a: [-0.15, 0.18, 0.97], L: 1.08, l: 5 },
    { c: [0.64, -0.18, 0.16], a: [0.38, 0.08, 0.92], L: 0.84, l: 4 },
    { c: [-0.62, -0.58, 0.12], a: [-0.42, -0.1, 0.90], L: 0.68, l: 3 },
  ];
  for (const b of blooms) addStem(b.c, [b.c[0] * 0.4, b.c[1] - 0.85, -0.25], root, 0.032, 3600);
  addLeaf([0.04, -0.55, -0.25], [-0.45, 0.65, 0.5], 3.0, 0.85, 0.24);
  addLeaf([0.12, -1.05, -0.28], [0.5, 0.6, 0.45], 0.2, 0.88, 0.25);
  addLeaf([-0.04, -1.55, -0.32], [-0.4, 0.5, 0.55], 2.7, 0.78, 0.22);
  for (const b of blooms) addRose(b.c, b.a, b.L, pal, b.l);
  buildConnections(5200);
  startWebGL();
}

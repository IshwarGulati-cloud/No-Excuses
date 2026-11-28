const BUILDERS = {
  'sunflower': { tier: 0, L: 1.02, rf: 1.04, fn: (c, a, L) => addSunflowerBloom(c, a, L) },
  'lily': { tier: 0, L: 0.96, rf: 0.88, fn: (c, a, L) => addLilyBloom(c, a, L) },
  'gerbera': { tier: 0, L: 0.90, rf: 0.95, fn: (c, a, L, i) => addGerbera(c, a, L, PAL.gerbera[i % PAL.gerbera.length]) },
  'orchid': { tier: 0, L: 0.88, rf: 0.86, fn: (c, a, L) => addOrchidBloom(c, a, L, PAL.pinkOrchid) },
  'royal-navy-blue-orchid': { tier: 0, L: 0.88, rf: 0.86, fn: (c, a, L) => addOrchidBloom(c, a, L, PAL.navyOrchid) },
  'red-rose': { tier: 1, L: 0.82, rf: 0.72, fn: (c, a, L) => addRoseBloom(c, a, L, PAL.redRose, 4) },
  'white-rose': { tier: 1, L: 0.82, rf: 0.72, fn: (c, a, L) => addRoseBloom(c, a, L, PAL.whiteRose, 4) },
  'pink-rose': { tier: 1, L: 0.82, rf: 0.72, fn: (c, a, L) => addRoseBloom(c, a, L, PAL.pinkRose, 4) },
  'pink-tulip': { tier: 1, L: 0.86, rf: 0.52, fn: (c, a, L) => addTulip(c, a, L, PAL.pinkTulip) },
  'white-tulip': { tier: 1, L: 0.86, rf: 0.52, fn: (c, a, L) => addTulip(c, a, L, PAL.whiteTulip) },
  'babys-breath': { tier: 2, L: 1.05, rf: 0.45, fn: (c, a, L) => addBabysBreath(c, a, L) },
  'solidago': { tier: 2, L: 1.05, rf: 0.45, fn: (c, a, L) => addSolidago(c, a, L) },
};
const ALIAS = {
  lilies: 'lily', sunflowers: 'sunflower', gerberas: 'gerbera', 'mixed-gerberas': 'gerbera',
  orchids: 'orchid', 'navy-blue-orchid': 'royal-navy-blue-orchid', 'blue-orchid': 'royal-navy-blue-orchid',
  'red-roses': 'red-rose', 'white-roses': 'white-rose', 'pink-roses': 'pink-rose',
  'pink-tulips': 'pink-tulip', 'white-tulips': 'white-tulip', "baby's-breath": 'babys-breath',
};

function parseFlowerList(raw) {
  const list = [];
  for (const part of raw.split(/[,+]+/)) {
    const m = part.trim().toLowerCase().match(/^(?:(\d+)\s+)?(.+?)(?::(\d+))?$/);
    if (!m) continue;
    const count = Math.min(12, Math.max(1, +(m[1] || m[3] || 1)));
    let slug = m[2].trim().replace(/['"]/g, '').replace(/\s+/g, '-');
    slug = ALIAS[slug] || slug;
    if (BUILDERS[slug]) for (let i = 0; i < count && list.length < 30; i++) list.push({ slug, ...BUILDERS[slug] });
  }
  return list;
}

function buildBouquetScene(items, useWrap, useNote, onFrame) {
  const GA = Math.PI * (3 - Math.sqrt(5)), y0 = 0.25;
  const main = items.filter(it => it.tier < 2), fill = items.filter(it => it.tier === 2);
  main.sort((a, b) => a.tier - b.tier);
  const scale = clamp(1.12 / Math.pow(Math.max(1, main.length), 0.26), 0.54, 1.02);

  const nodes = [];
  main.forEach((it, i) => {
    const L = it.L * scale * rnd(0.95, 1.04), rad = L * it.rf;
    const th = i * GA, r = i === 0 ? 0 : 0.45 * Math.sqrt(i);
    nodes.push({ it, L, rad, x: r * Math.cos(th), y: y0 + r * Math.sin(th) * 0.88 });
  });

  for (let step = 0; step < 120; step++) {
    for (let i = 1; i < nodes.length; i++) {
      nodes[i].x += (0 - nodes[i].x) * 0.04;
      nodes[i].y += (y0 - nodes[i].y) * 0.04;
    }
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j];
      let dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01;
      const minD = (a.rad + b.rad) * 0.90;
      if (d < minD) {
        const push = (minD - d) * 0.52; dx /= d; dy /= d;
        const wa = i === 0 ? 0.15 : 0.5, wb = 1 - wa;
        a.x -= dx * push * wa; a.y -= dy * push * wa;
        b.x += dx * push * wb; b.y += dy * push * wb;
      }
    }
  }

  let maxR = 1.1;
  const stemCtrl = (x, y, z) => useWrap ? [x * 0.18, y - 0.85, -0.15] : [x * 0.42, y - 0.95, z - 0.4];
  const stemEnd = x => useWrap ? [x * 0.03, -2.50, -0.05] : [-0.04 + x * 0.06, -2.55, -0.35 + rnd(-0.04, 0.04)];

  nodes.forEach((n, i) => {
    const d = Math.hypot(n.x, n.y - y0);
    maxR = Math.max(maxR, d + n.rad);
    const z = 0.44 - 0.12 * d * d + (n.it.tier === 0 ? 0.12 : 0);
    const c = [n.x, n.y, z], ax = norm([n.x * 0.36, (n.y - y0 + 0.12) * 0.36, 1]);
    addStem(c, stemCtrl(n.x, n.y, z), stemEnd(n.x), 0.024 * scale, 2200);
    n.it.fn(c, ax, n.L, i);
  });

  fill.forEach((it, i) => {
    const th = i * TAU / Math.max(1, fill.length) + 0.35, r = maxR * (i % 2 === 0 ? 0.68 : 0.56);
    const c = [r * Math.cos(th), y0 + r * Math.sin(th) * 0.86, 0.04];
    const ax = norm([c[0] * 0.55, (c[1] - y0 + 0.1) * 0.55, 0.9]);
    addStem(c, stemCtrl(c[0], c[1], 0.04), stemEnd(c[0]), 0.016, 1800);
    it.fn(c, ax, it.L * scale, i);
  });

  for (let i = 0; i < 10; i++) {
    const a = i * TAU / 10 + 0.2, r = maxR * (useWrap ? (i % 2 ? 0.42 : 0.28) : (i % 2 ? 0.52 : 0.34));
    addLeaf([Math.cos(a) * r, y0 - 0.50 + Math.sin(a) * r * 0.55, -0.20], [Math.cos(a) * 0.6, 0.55, 0.5], a, 0.92 * scale, 0.26 * scale, 3400);
  }

  let wrapPal = null, tagPos = null;
  if (useWrap) wrapPal = addWrappingPaper(items, maxR, y0, scale);
  if (useNote) tagPos = addNoteTag(useWrap ? [0.02, -1.62, 0.56] : [0.06, -1.45, 0.28], wrapPal?.bow);
  buildConnections(3200, 0.15, 0.60);
  startWebGL({ zoom: clamp(1.80 / maxR, 0.48, 0.96), yOff: useWrap ? 0.22 : 0.15, onFrame: () => onFrame && onFrame(tagPos) });
  return { wrapPal, tagPos };
}

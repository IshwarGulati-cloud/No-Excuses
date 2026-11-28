function pickWrapStyle(items) {
  const slugs = items.map(i => i.slug);
  const has = s => slugs.some(x => x.includes(s));
  if (has('navy') || has('blue')) {
    return { name: 'Ice Blue & White Satin', outer: [0.56, 0.78, 0.88], inner: [0.88, 0.95, 0.98], trim: [0.96, 0.98, 1.00], bow: [0.96, 0.97, 0.99] };
  }
  if (has('sunflower') || has('red-rose') || has('gerbera')) {
    return { name: 'Warm Kraft & Crimson Bow', outer: [0.62, 0.46, 0.30], inner: [0.90, 0.88, 0.84], trim: [0.22, 0.32, 0.18], bow: [0.76, 0.08, 0.16] };
  }
  if (has('pink') || has('lily') || has('orchid')) {
    return { name: 'Blush Matte & Gold Trim', outer: [0.92, 0.74, 0.76], inner: [0.98, 0.94, 0.94], trim: [0.85, 0.68, 0.36], bow: [0.96, 0.90, 0.88] };
  }
  return { name: 'Sage Linen & Champagne Bow', outer: [0.32, 0.40, 0.30], inner: [0.94, 0.92, 0.86], trim: [0.76, 0.66, 0.44], bow: [0.92, 0.84, 0.66] };
}

function addWrappingPaper(items, maxR, y0, scale) {
  const pal = pickWrapStyle(items);
  const neckY = -1.68, topR = Math.max(1.42, maxR * 0.98), botR = 0.26 * scale;

  for (let s = 0; s < 7; s++) {
    const t = s / 6, a0 = -Math.PI * 0.88 + t * Math.PI * 0.76, h = 2.15 + 0.32 * Math.sin(t * Math.PI);
    for (let i = 0; i < 4200; i++) {
      const u = rand(), v = rnd(-0.5, 0.5), a = a0 + v * 0.55;
      const r = botR + (topR * (0.78 + 0.24 * u) - botR) * Math.pow(u, 0.85);
      const z = -0.35 - 0.55 * u + 0.12 * Math.sin(v * 9) * u;
      const p = [r * Math.sin(a), neckY + u * h, z - Math.abs(Math.cos(a)) * 0.28 * u];
      const diff = Math.max(0, Math.sin(a) * 0.5 * LIGHT[0] + 0.2 * LIGHT[1] + 0.85 * LIGHT[2]);
      let col = mix3(pal.outer, pal.inner, u * 0.18);
      if (u > 0.95 || Math.abs(v) > 0.47) col = mix3(col, pal.trim, 0.75);
      put(PTS, p, col.map(x => Math.min(1, x * (0.42 + 0.72 * diff) * rnd(0.86, 1.12))), [0, 0, 0], rand(), 0);
    }
  }

  for (let i = 0; i < 20000; i++) {
    const u = rand(), th = rnd(-Math.PI * 0.98, Math.PI * 0.98);
    const isSkirt = u < 0.36, fold = 0.055 * Math.sin(th * 8) * u;
    const r = (isSkirt ? botR * (1 + (0.36 - u) * 1.45) : botR + (topR * 0.74 - botR) * (u - 0.36) / 0.64) + fold;
    const y = isSkirt ? neckY - (0.36 - u) * 2.15 : neckY + (u - 0.36) * 1.45;
    const z = Math.cos(th) * r * 0.42 + 0.24;
    const col = isSkirt ? pal.outer : mix3(pal.inner, pal.outer, 0.22);
    const sh = (0.45 + 0.65 * Math.max(0, Math.cos(th) * 0.6 + 0.4)) * rnd(0.85, 1.12);
    put(PTS, [Math.sin(th) * r, y, z], col.map(x => Math.min(1, x * sh)), [0, 0, 0], rand(), 0);
  }

  const bowY = neckY + 0.05, bowZ = 0.38;
  for (let i = 0; i < 3200; i++) {
    const th = rnd(-1.3, 1.3);
    put(PTS, [Math.sin(th) * (botR + 0.04), bowY + rnd(-0.07, 0.07), bowZ + Math.cos(th) * 0.10], pal.bow.map(x => Math.min(1, x * rnd(0.78, 1.15))), [0, 0, 0], rand(), 0);
  }
  for (const side of [-1, 1]) for (let i = 0; i < 2400; i++) {
    const t = rand(), a = t * TAU, rx = 0.34 * Math.sin(a * 0.5), ry = 0.14 * Math.sin(a);
    put(PTS, [side * (0.06 + rx), bowY + ry + 0.02, bowZ + 0.04 + 0.04 * Math.sin(a)], pal.bow.map(x => Math.min(1, x * rnd(0.8, 1.15))), [0, 0, 0], rand(), 0);
    if (i % 2 === 0) put(PTS, [side * (0.05 + t * 0.26) + rnd(-0.03, 0.03), bowY - t * 0.52, bowZ + 0.03], pal.bow.map(x => Math.min(1, x * rnd(0.75, 1.1))), [0, 0, 0], rand(), 0);
  }
  return pal;
}

function addNoteTag(anchor, bowCol) {
  // Small hanging cream gift tag with twine + subtle fold lines in 3D WebGL
  const [ax, ay, az] = anchor, tilt = -0.14, ct = Math.cos(tilt), st = Math.sin(tilt);
  const w = 0.30, h = 0.18;
  for (let i = 0; i < 2400; i++) {
    const lx = rnd(-w, w), ly = rnd(-h, h);
    const edge = Math.abs(lx) > w * 0.90 || Math.abs(ly) > h * 0.86;
    const line = Math.abs(ly + 0.02) < 0.012 || Math.abs(ly - 0.05) < 0.012;
    const col = edge ? [0.78, 0.68, 0.54] : (line && Math.abs(lx) < w * 0.65) ? [0.42, 0.36, 0.32] : [0.97, 0.94, 0.87];
    const p = [ax + lx * ct - ly * st, ay + lx * st + ly * ct, az + 0.02 * Math.cos(lx * 3)];
    put(PTS, p, col.map(x => Math.min(1, x * rnd(0.9, 1.06))), [0, 0, 0], rand(), 0);
  }
  for (let i = 0; i < 280; i++) {
    const t = rand(), col = bowCol || [0.76, 0.62, 0.38];
    put(PTS, [ax + rnd(-0.02, 0.02), ay + h * 0.8 + t * 0.14, az], col, [0, 0, 0], rand(), 0);
  }
  return [ax, ay, az];
}

const PAL = {
  redRose: { base: [0.32, 0.01, 0.06], mid: [0.78, 0.05, 0.14], edge: [0.98, 0.22, 0.30], back: [0.48, 0.04, 0.10] },
  whiteRose: { base: [0.88, 0.86, 0.68], mid: [0.97, 0.96, 0.92], edge: [1.00, 0.99, 0.98], back: [0.76, 0.80, 0.70] },
  pinkRose: { base: [0.78, 0.20, 0.42], mid: [0.96, 0.56, 0.72], edge: [1.00, 0.86, 0.92], back: [0.80, 0.44, 0.58] },
  pinkTulip: { base: [0.85, 0.24, 0.44], mid: [0.97, 0.56, 0.70], edge: [1.00, 0.88, 0.93], back: [0.82, 0.46, 0.58] },
  whiteTulip: { base: [0.78, 0.84, 0.60], mid: [0.97, 0.97, 0.94], edge: [1.00, 1.00, 0.99], back: [0.82, 0.86, 0.76] },
  pinkOrchid: { ivory: [0.98, 0.93, 0.96], mid: [0.92, 0.56, 0.78], throat: [0.76, 0.08, 0.44], deep: [0.38, 0.02, 0.22], gold: [0.96, 0.78, 0.16], back: [0.82, 0.68, 0.76] },
  navyOrchid: { ivory: [0.16, 0.52, 0.94], mid: [0.06, 0.16, 0.62], throat: [0.22, 0.06, 0.46], deep: [0.03, 0.05, 0.26], gold: [0.32, 0.78, 0.98], back: [0.05, 0.14, 0.44] },
  gerbera: [
    { core: [0.95, 0.14, 0.20], mid: [0.98, 0.34, 0.26], tip: [1.00, 0.66, 0.44], back: [0.78, 0.24, 0.22] },
    { core: [0.96, 0.40, 0.05], mid: [1.00, 0.62, 0.10], tip: [1.00, 0.86, 0.34], back: [0.82, 0.46, 0.12] },
    { core: [0.88, 0.10, 0.46], mid: [0.98, 0.38, 0.64], tip: [1.00, 0.76, 0.86], back: [0.72, 0.22, 0.46] },
    { core: [0.94, 0.68, 0.04], mid: [1.00, 0.86, 0.14], tip: [1.00, 0.96, 0.50], back: [0.80, 0.66, 0.12] },
  ],
};

function addTulip(center, axis, L, pal) {
  const fr = frame(center, axis), base = rnd(0, TAU);
  const col = (u, v, av, front) => {
    if (!front) return mix3(pal.back, pal.edge, smooth(0.5, 1, u) * 0.5);
    let c = mix3(pal.base, pal.mid, smooth(0.12, 0.65, u));
    c = mix3(c, pal.edge, Math.max(smooth(0.75, 1, u), smooth(0.84, 1, av) * 0.6));
    return av < 0.08 ? mix3(c, pal.base, 0.25) : c;
  };
  for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) {
    addPetal(fr, {
      L: L * (k ? 0.96 : 1.0), W: L * (k ? 0.36 : 0.34), az: base + i * TAU / 3 + (k ? TAU / 6 : 0) + rnd(-0.08, 0.08),
      r0: k ? 0.04 : 0.07, phi0: k ? 0.26 : 0.36, a1: 0.48, a2: -0.36, k: 0.55, ruf: 0.04, fr: 10, rib: 0.04, wp0: 0.6, wp1: 0.6,
    }, col, 7200, 260, { hBase: pal.mid, hTip: pal.edge });
  }
  for (let i = 0; i < 900; i++) {
    const t = rand(), th = rnd(0, TAU), r = 0.06 * L * Math.sqrt(rand());
    put(PTS, fr.pt([r * Math.cos(th), r * Math.sin(th), (0.1 + 0.28 * t) * L]), t > 0.75 ? [0.18, 0.14, 0.08] : [0.88, 0.78, 0.24], [0, 0, 0], rand(), 0);
  }
}

function addOrchidBloom(center, axis, L, pal = PAL.pinkOrchid) {
  const fr = frame(center, axis), rot = rnd(-0.25, 0.25);
  const col = type => (u, v, av, front) => {
    if (type === 'lip') {
      let c = mix3(pal.gold, pal.throat, smooth(0.18, 0.7, u));
      c = mix3(c, pal.deep, smooth(0.45, 0.9, av) * 0.75);
      return front ? c : mix3(c, pal.ivory, 0.4);
    }
    if (!front) return mix3(pal.back, pal.ivory, smooth(0.6, 1, av) * 0.6);
    let c = mix3(pal.mid, pal.ivory, smooth(0.25, 0.85, av) * 0.65 + smooth(0.5, 1, u) * 0.35);
    if (u < 0.55 && Math.sin(u * 40 + v * 14) > 0.78) c = mix3(c, pal.throat, 0.8);
    return mix3(c, pal.throat, (1 - smooth(0.05, 0.38, u)) * (1 - smooth(0, 0.4, av)) * 0.75);
  };
  for (const a of [Math.PI / 2, -Math.PI / 6 - 0.15, -5 * Math.PI / 6 + 0.15])
    addPetal(fr, { L: L * 0.82, W: L * 0.24, az: a + rot, phi0: 1.05, a1: 0.45, a2: 0.35, k: 0.18, ruf: 0.08, fr: 14, ph: rnd(0, TAU), tw: rnd(-0.2, 0.2) }, col('sep'), 7000, 260, { hBase: pal.mid, hTip: pal.ivory });
  for (const a of [0.18, Math.PI - 0.18])
    addPetal(fr, { L: L * 0.92, W: L * 0.56, az: a + rot, phi0: 1.15, a1: 0.35, a2: 0.3, k: 0.15, ruf: 0.14, fr: 16, ph: rnd(0, TAU), wp0: 0.62, wp1: 0.55 }, col('pet'), 10000, 380, { hBase: pal.mid, hTip: pal.ivory });
  addPetal(fr, { L: L * 0.58, W: L * 0.32, az: -Math.PI / 2 + rot, phi0: 0.65, a1: 0.9, a2: 0.8, k: 0.65, ruf: 0.26, fr: 22, ph: rnd(0, TAU), wp0: 0.55 }, col('lip'), 5500, 280, { hBase: pal.throat, hTip: pal.gold });
  for (let i = 0; i < 700; i++) {
    const t = rand(), th = rnd(0, TAU), r = 0.055 * L * Math.sqrt(1 - t * 0.6);
    put(PTS, fr.pt([r * Math.cos(th), r * Math.sin(th) - 0.02 * L, t * 0.18 * L]), mix3(pal.gold, pal.ivory, t * 0.5).map(x => Math.min(1, x * rnd(0.8, 1.15))), [0, 0, 0], rand(), 0);
  }
}

function addGerbera(center, axis, L, pal) {
  const fr = frame(center, axis), discR = L * 0.24, GA = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < 7500; i++) {
    const t = Math.sqrt(rand()), th = i * GA, r = discR * t, z = (1 - t * t) * 0.09 * L;
    const p = fr.pt([r * Math.cos(th), r * Math.sin(th), z]);
    let c = t < 0.42 ? mix3([0.14, 0.10, 0.04], [0.46, 0.50, 0.14], t / 0.42) : mix3([0.46, 0.50, 0.14], pal.tip, (t - 0.42) / 0.58 * 0.7);
    if (t > 0.7 && rand() < 0.3) c = [0.98, 0.86, 0.24];
    put(PTS, p, c.map(x => Math.min(1, x * rnd(0.75, 1.2))), [0, 0, 0], rand(), 0);
    if (i % 18 === 0) surfSamples.push(p);
  }
  const col = (u, v, av, front) => front ? mix3(mix3(pal.core, pal.mid, smooth(0.1, 0.6, u)), pal.tip, smooth(0.65, 1, u) * 0.7) : mix3(pal.back, pal.tip, smooth(0.4, 1, u) * 0.5);
  for (let ring = 0; ring < 2; ring++) {
    const n = ring ? 24 : 30;
    for (let i = 0; i < n; i++) {
      addPetal(fr, {
        L: L * (ring ? 0.66 : 0.82) * rnd(0.94, 1.06), W: L * (ring ? 0.08 : 0.10), az: (i + ring * 0.5) * TAU / n + rnd(-0.03, 0.03),
        r0: 0.24, phi0: ring ? 1.15 : 1.45, a1: 0.25, a2: 0.15, k: 0.22, ruf: 0.03, fr: 10, rib: 0.08,
      }, col, 1600, 70, { hBase: pal.mid, hTip: pal.tip });
    }
  }
}

function addSunflowerBloom(center, axis, L) {
  const fr = frame(center, axis), discR = L * 0.36, GA = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < 11000; i++) {
    const t = Math.sqrt(rand()), th = i * GA + rnd(-0.08, 0.08), r = discR * t, z = (1 - t * t) * 0.14 * L;
    const p = fr.pt([r * Math.cos(th), r * Math.sin(th), z]);
    let c = t < 0.45 ? mix3([0.16, 0.08, 0.03], [0.55, 0.30, 0.04], t / 0.45) : mix3([0.55, 0.30, 0.04], [0.42, 0.48, 0.12], (t - 0.45) / 0.55);
    if (t > 0.72 && rand() < 0.28) c = mix3(c, [0.99, 0.78, 0.06], 0.8);
    put(PTS, p, c.map(x => Math.min(1, x * (0.45 + 0.75 * (1 - t * 0.35)) * rnd(0.8, 1.2))), [0, 0, 0], rand(), 0);
    if (i % 16 === 0) surfSamples.push(p);
  }
  const col = (u, v, av, front) => front ? mix3(mix3([0.95, 0.52, 0.04], [0.99, 0.78, 0.06], smooth(0.05, 0.45, u)), [1, 0.92, 0.28], smooth(0.65, 1, u) * 0.65) : mix3([0.76, 0.56, 0.08], [0.99, 0.78, 0.06], smooth(0.4, 1, u) * 0.6);
  for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 30; i++) {
    addPetal(fr, { L: L * (ring ? 0.68 : 0.74) * rnd(0.92, 1.08), W: L * rnd(0.11, 0.14), az: (i + ring * 0.5) * TAU / 30 + rnd(-0.04, 0.04), r0: 0.45, phi0: ring ? 1.28 : 1.42, a1: 0.35, a2: 0.25, k: 0.2, ruf: 0.08, fr: 14 }, col, 1800, 80, { hBase: [0.99, 0.78, 0.06], hTip: [1, 0.92, 0.28] });
  }
}

function addLilyBloom(center, axis, L) {
  const fr = frame(center, axis), base = rnd(0, TAU);
  const col = (u, v, av, front) => {
    let c = front ? mix3([0.82, 0.07, 0.27], [0.95, 0.33, 0.52], smooth(0.3, 0.85, av)) : mix3([0.80, 0.42, 0.55], [0.66, 0.70, 0.34], (1 - smooth(0, 0.35, av)) * 0.75);
    c = mix3(c, [1, 0.86, 0.91], Math.max(smooth(0.8, 1, av), front ? smooth(0.86, 1, u) * 0.6 : 0));
    if (front) c = mix3(c, [0.90, 0.82, 0.22], (1 - smooth(0.12, 0.5, u)) * (1 - smooth(0.08, 0.3 + 0.2 * (1 - u), av)));
    return front && u < 0.65 && Math.sin(u * 45 + v * 19) > 0.82 ? mix3(c, [0.46, 0.01, 0.14], 0.85) : c;
  };
  for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) {
    addPetal(fr, { L: L * rnd(0.9, 1.06), W: L * (k ? 0.21 : 0.16), az: base + i * TAU / 3 + (k ? TAU / 6 : 0) + rnd(-0.1, 0.1), phi0: 0.8, a1: 1.05, a2: 1.7, tw: rnd(-0.8, 0.8), k: 0.3, ruf: 0.22, fr: 20, ph: rnd(0, TAU) }, col, 8500, 350);
  }
  for (let i = 0; i < 7; i++) {
    const pist = i === 6, a = base + i * TAU / 6, len = L * (pist ? 0.75 : 0.6), sp = pist ? 0.12 : 0.35;
    for (let k = 0; k < 420; k++) {
      const t = rand(), r = sp * len * t * t;
      put(PTS, fr.pt([Math.cos(a) * r + rnd(-0.006, 0.006), Math.sin(a) * r + rnd(-0.006, 0.006), len * t * (1 - 0.15 * t)]), pist ? [0.72, 0.8, 0.42] : [0.9, 0.65, 0.2], [0, 0, 0], rand(), 0);
    }
  }
}

function addRoseBloom(center, axis, L, pal, layers = 4) {
  const fr = frame(center, axis), GA = Math.PI * (3 - Math.sqrt(5));
  const col = (u, v, av, front) => front ? mix3(mix3(pal.base, pal.mid, smooth(0.15, 0.7, u)), pal.edge, Math.max(smooth(0.76, 1, u), smooth(0.82, 1, av) * 0.7)) : mix3(pal.back, pal.edge, smooth(0.5, 1, u) * 0.55);
  let idx = 0;
  for (let l = 0; l < layers; l++) {
    const t = l / (layers - 1), count = 5 + l * 2;
    for (let i = 0; i < count; i++) {
      addPetal(fr, {
        L: L * (0.48 + 0.52 * t) * rnd(0.92, 1.06), W: L * (0.28 + 0.22 * t) * rnd(0.92, 1.08),
        az: idx++ * GA + rnd(-0.12, 0.12), r0: 0.04 + 0.16 * t, phi0: 0.18 + 0.82 * t, a1: 0.25 + 0.75 * t, a2: 0.2 + 1.4 * t * t,
        tw: rnd(-0.25, 0.25), k: 0.62 - 0.28 * t, ruf: 0.10 + 0.12 * t, fr: 12, ph: rnd(0, TAU), wp0: 0.58, wp1: 0.58, rib: 0.04,
      }, col, 2100 + l * 450, 80 + l * 25, { hBase: pal.mid, hTip: pal.edge });
    }
  }
}

function addBabysBreath(center, axis, L) {
  const fr = frame(center, axis);
  for (let b = 0; b < 26; b++) {
    const th = rnd(0, TAU), r = L * rnd(0.12, 0.65), z = L * rnd(0.25, 0.95);
    const tip = [r * Math.cos(th), r * Math.sin(th), z], ctrl = [tip[0] * 0.5, tip[1] * 0.5, z * 0.5];
    for (let i = 0; i < 140; i++) {
      const t = rand(), m = 1 - t;
      const p = fr.pt([0, 1, 2].map(q => 2 * m * t * ctrl[q] + t * t * tip[q]));
      put(PTS, p, [0.28, 0.46, 0.20].map(x => x * rnd(0.75, 1.15)), [0, 0, 0], rand(), 0);
    }
    const nFl = 3 + (rand() * 3 | 0);
    for (let f = 0; f < nFl; f++) {
      const c = [tip[0] + rnd(-0.08, 0.08) * L, tip[1] + rnd(-0.08, 0.08) * L, tip[2] + rnd(-0.06, 0.06) * L];
      for (let i = 0; i < 130; i++) {
        const a = rnd(0, TAU), rr = L * 0.048 * Math.sqrt(rand());
        const p = fr.pt([c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr, c[2] + rnd(-0.02, 0.02) * L]);
        const col = rr < L * 0.015 ? [0.92, 0.88, 0.54] : [0.98, 0.98, 0.96];
        put(PTS, p, col.map(x => Math.min(1, x * rnd(0.82, 1.12))), [0, 0, 0], rand(), 0);
        if (i % 18 === 0) surfSamples.push(p);
      }
      for (let h = 0; h < 6; h++) {
        const d = fr.dir(norm([rnd(-1, 1), rnd(-1, 1), rnd(0, 1)])).map(x => x * L * 0.04);
        const s = rand(), p = fr.pt(c);
        put(HAIR, p, [0.95, 0.95, 0.95], d, s, 0); put(HAIR, p, [1, 1, 1], d, s, 1);
      }
    }
  }
}

function addSolidago(center, axis, L) {
  const fr = frame(center, axis);
  for (let b = 0; b < 14; b++) {
    const a = b * TAU / 14 + rnd(-0.2, 0.2), tilt = rnd(0.15, 0.55);
    const tip = [Math.cos(a) * tilt * L, Math.sin(a) * tilt * L, rnd(0.65, 1.05) * L];
    for (let i = 0; i < 220; i++) {
      const t = rand();
      const p = fr.pt([tip[0] * t, tip[1] * t, tip[2] * t]);
      put(PTS, p, [0.24, 0.44, 0.14].map(x => x * rnd(0.8, 1.1)), [0, 0, 0], rand(), 0);
      if (t > 0.35 && i % 2 === 0) {
        const f = fr.pt([tip[0] * t + rnd(-0.06, 0.06) * L, tip[1] * t + rnd(-0.06, 0.06) * L, tip[2] * t + rnd(-0.04, 0.04) * L]);
        const col = rand() < 0.3 ? [0.98, 0.88, 0.18] : [0.94, 0.72, 0.06];
        put(PTS, f, col.map(x => Math.min(1, x * rnd(0.85, 1.15))), [0, 0, 0], rand(), 0);
        if (i % 16 === 0) surfSamples.push(f);
      }
    }
  }
}

const FLOWER_CATALOG = {
  focal: [
    { slug: 'sunflower', label: 'Sunflower' },
    { slug: 'lily', label: 'Lily' },
    { slug: 'orchid', label: 'Orchid' },
    { slug: 'royal-navy-blue-orchid', label: 'Navy Blue Orchid' },
    { slug: 'gerbera', label: 'Gerbera' },
  ],
  mass: [
    { slug: 'red-rose', label: 'Red Rose' },
    { slug: 'white-rose', label: 'White Rose' },
    { slug: 'pink-rose', label: 'Pink Rose' },
    { slug: 'pink-tulip', label: 'Pink Tulip' },
    { slug: 'white-tulip', label: 'White Tulip' },
  ],
  filler: [
    { slug: 'babys-breath', label: "Baby's Breath" },
    { slug: 'solidago', label: 'Solidago' },
  ],
};

// Build chip DOM for a container set; returns { counts, chips[] }
function buildChips(prefix, searchInput) {
  const counts = {}, chipEls = [];
  ['focal', 'mass', 'filler'].forEach(group => {
    const container = document.getElementById(prefix + group);
    FLOWER_CATALOG[group].forEach(f => {
      counts[f.slug] = 0;
      const chip = document.createElement('div');
      chip.className = 'chip';
      chip.dataset.slug = f.slug;
      chip.dataset.label = f.label.toLowerCase();
      chip.innerHTML =
        `<button class="dec" aria-label="remove">−</button>` +
        `<span class="cnt">0</span>` +
        `<button class="inc" aria-label="add">+</button>` +
        `<span>${f.label}</span>`;
      const cntEl = chip.querySelector('.cnt');
      const refresh = () => {
        cntEl.textContent = counts[f.slug];
        chip.classList.toggle('on', counts[f.slug] > 0);
      };
      chip.querySelector('.inc').onclick = e => { e.stopPropagation(); counts[f.slug] = Math.min(12, counts[f.slug] + 1); refresh(); };
      chip.querySelector('.dec').onclick = e => { e.stopPropagation(); counts[f.slug] = Math.max(0, counts[f.slug] - 1); refresh(); };
      container.appendChild(chip);
      chipEls.push(chip);
    });
  });

  if (searchInput) {
    searchInput.oninput = () => {
      const q = searchInput.value.trim().toLowerCase();
      const groups = ['focal', 'mass', 'filler'];
      groups.forEach(g => {
        const sec = document.getElementById((prefix === 'creator-' ? '' : 'v') + 'sec-' + g);
        let any = false;
        chipEls.filter(c => document.getElementById(prefix + g)?.contains(c)).forEach(c => {
          const show = !q || c.dataset.label.includes(q);
          c.classList.toggle('hidden', !show);
          if (show) any = true;
        });
        if (sec) sec.style.display = any ? '' : 'none';
      });
    };
  }

  return {
    counts,
    buildQuery: () => Object.entries(counts).filter(([, v]) => v > 0).map(([k, v]) => v > 1 ? `${v} ${k.replace(/-/g, ' ')}` : k.replace(/-/g, ' ')).join(', '),
  };
}

function toggleDD(dd, pill, chevUp = '▴', chevDown = '▾') {
  const open = dd.classList.toggle('open');
  pill.textContent = pill.textContent.replace(open ? chevDown : chevUp, open ? chevUp : chevDown);
  return open;
}

// ── Shared helpers ──
const copyFallback = text => {
  const ta = Object.assign(document.createElement('textarea'), { value: text });
  document.body.appendChild(ta); ta.select();
  const ok = document.execCommand('copy'); ta.remove();
  return ok;
};
const doShare = async (url, btn) => {
  const label = btn.textContent;
  if (location.protocol !== 'file:' && navigator.share) {
    try { await navigator.share({ title: 'Flower Bouquet', url }); return; } catch {}
  }
  let copied = false;
  try { await navigator.clipboard.writeText(url); copied = true; } catch { copied = copyFallback(url); }
  btn.textContent = !copied ? 'Failed' : location.protocol === 'file:' ? 'Copied (run serve.js)' : 'Copied!';
  if (!copied) prompt('Copy link:', url);
  setTimeout(() => { btn.textContent = label; }, 2600);
};

function initBouquetUI() {
  const params = new URLSearchParams(location.search);
  const raw = params.get('flowers') || '';
  const useWrap = params.get('wrap') === '1';
  const useNote = params.get('noteOn') === '1';
  const noteTxt = (params.get('note') || '').slice(0, 70);
  const font = params.get('font') === 'patrick' ? 'patrick' : 'jojoba';
  const isViewer = !!raw;

  const hit = document.getElementById('noteHit');
  const modal = document.getElementById('noteModal');
  const card = document.getElementById('notePaper');
  const syncCard = (txt, f) => {
    card.textContent = txt || 'No message written yet.';
    card.style.fontFamily = f === 'patrick' ? "'Patrick Hand', cursive" : "'Jojoba', 'Caveat', cursive";
  };
  hit.onclick = () => { modal.style.display = 'flex'; };
  modal.onclick = e => { if (e.target === modal || e.target.id === 'closeNote') modal.style.display = 'none'; };

  if (isViewer) {
    // ── VIEWER MODE ──
    document.getElementById('viewerWrap').style.display = 'flex';
    const dd = document.getElementById('viewerDD');
    const pill = document.getElementById('viewerPill');
    pill.onclick = () => toggleDD(dd, pill);

    const { buildQuery } = buildChips('viewer-', document.getElementById('flSearchV'));
    document.getElementById('ddBuild').onclick = () => {
      const q = buildQuery();
      if (!q) { alert('Pick at least one flower!'); return; }
      location.href = location.href.split('?')[0] + '?flowers=' + encodeURIComponent(q);
    };
    document.getElementById('ddShare').onclick = function() {
      const q = buildQuery();
      if (!q) { alert('Pick at least one flower first!'); return; }
      doShare(location.href.split('?')[0] + '?flowers=' + encodeURIComponent(q), this);
    };

    syncCard(noteTxt, font);
    const items = parseFlowerList(raw);
    if (items.length) {
      buildBouquetScene(items, useWrap, useNote, tagPos => {
        if (!tagPos || !window.projectWorld) return;
        const s = window.projectWorld(tagPos);
        hit.style.display = 'block';
        hit.style.left = s.x + 'px'; hit.style.top = s.y + 'px';
      });
    }

  } else {
    // ── CREATOR MODE ──
    document.getElementById('creatorWrap').style.display = 'flex';
    const dd = document.getElementById('creatorDD');
    const pill = document.getElementById('creatorPill');
    // Auto-open on first visit
    dd.classList.add('open');
    pill.textContent = '🌸 Design Your Bouquet ▴';
    pill.onclick = () => toggleDD(dd, pill);

    const { buildQuery } = buildChips('creator-', document.getElementById('flSearch'));
    const wrapEl = document.getElementById('wrapToggle');
    const noteEl = document.getElementById('noteToggle');
    const noteExpand = document.getElementById('noteExpand');
    const noteInput = document.getElementById('noteText');
    const fontEl = document.getElementById('noteFont');
    const wrapLabel = document.getElementById('wrapLabel');

    noteEl.onchange = () => { noteExpand.style.display = noteEl.checked ? 'flex' : 'none'; };
    noteInput.oninput = () => { if (noteInput.value.length > 70) noteInput.value = noteInput.value.slice(0, 70); };

    const getParams = () => {
      const p = new URLSearchParams();
      const q = buildQuery();
      if (q) p.set('flowers', q);
      if (wrapEl.checked) p.set('wrap', '1');
      if (noteEl.checked) p.set('noteOn', '1');
      if (noteInput.value.trim()) p.set('note', noteInput.value.trim());
      p.set('font', fontEl.value);
      return p;
    };

    // Live wrap style label
    wrapEl.onchange = () => {
      if (wrapEl.checked) {
        const dummyItems = parseFlowerList(buildQuery() || 'sunflower');
        const { name } = pickWrapStyle(dummyItems);
        wrapLabel.textContent = ' · ' + name;
      } else { wrapLabel.textContent = ''; }
    };

    document.getElementById('buildBtn').onclick = () => {
      const q = buildQuery();
      if (!q) { alert('Pick at least one flower first!'); return; }
      location.search = '?' + getParams().toString();
    };
    document.getElementById('shareBtn').onclick = function() {
      const q = buildQuery();
      if (!q) { alert('Pick at least one flower first!'); return; }
      doShare(location.href.split('?')[0] + '?' + getParams().toString(), this);
    };
  }
}
initBouquetUI();

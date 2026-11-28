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

function initBouquetUI() {
  const params = new URLSearchParams(location.search);
  const raw = params.get('flowers') || '';
  const useWrap = params.get('wrap') === '1';
  const useNote = params.get('noteOn') === '1';
  const noteTxt = (params.get('note') || '').slice(0, 70);
  const font = params.get('font') === 'patrick' ? 'patrick' : 'jojoba';
  const isViewer = !!raw; // received a shared link

  const hit = document.getElementById('noteHit');
  const modal = document.getElementById('noteModal');
  const card = document.getElementById('notePaper');

  const copyFallback = text => {
    const ta = Object.assign(document.createElement('textarea'), { value: text });
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy'); ta.remove();
    return ok;
  };
  const shareUrl = url => async btn => {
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

  // ── NOTE modal (always wired regardless of mode) ──
  const syncCard = () => {
    card.textContent = noteTxt || 'No message written yet.';
    card.style.fontFamily = font === 'patrick' ? "'Patrick Hand', cursive" : "'Jojoba', 'Caveat', cursive";
  };
  syncCard();
  hit.onclick = () => { syncCard(); modal.style.display = 'flex'; };
  modal.onclick = e => { if (e.target === modal || e.target.id === 'closeNote') modal.style.display = 'none'; };

  if (isViewer) {
    // ── VIEWER MODE ──
    document.getElementById('menu').style.display = 'none';
    const vp = document.getElementById('viewerPanel');
    vp.style.display = 'flex';

    // Build chip picker
    const counts = {};
    ['focal', 'mass', 'filler'].forEach(group => {
      const container = document.getElementById('chips-' + group);
      FLOWER_CATALOG[group].forEach(f => {
        counts[f.slug] = 0;
        const chip = document.createElement('div');
        chip.className = 'chip';
        chip.dataset.slug = f.slug;
        chip.innerHTML = `<span class="chip-counter">
          <button class="dec" aria-label="remove">−</button>
          <span class="cnt">0</span>
          <button class="inc" aria-label="add">+</button>
          ${f.label}
        </span>`;
        chip.querySelector('.inc').onclick = e => { e.stopPropagation(); counts[f.slug] = Math.min(12, counts[f.slug] + 1); update(chip, f.slug); };
        chip.querySelector('.dec').onclick = e => { e.stopPropagation(); counts[f.slug] = Math.max(0, counts[f.slug] - 1); update(chip, f.slug); };
        container.appendChild(chip);
      });
    });
    const update = (chip, slug) => {
      chip.querySelector('.cnt').textContent = counts[slug];
      chip.classList.toggle('on', counts[slug] > 0);
    };
    const buildPickerQuery = () => {
      const parts = Object.entries(counts).filter(([, v]) => v > 0).map(([k, v]) => v > 1 ? `${v} ${k.replace(/-/g, ' ')}` : k.replace(/-/g, ' ')).join(', ');
      return parts;
    };

    document.getElementById('createOwn').onclick = () => {
      document.getElementById('flowersDropdown').classList.toggle('open');
    };
    document.getElementById('ddBuild').onclick = () => {
      const q = buildPickerQuery();
      if (!q) { alert('Pick at least one flower!'); return; }
      location.href = location.href.split('?')[0] + '?flowers=' + encodeURIComponent(q);
    };
    document.getElementById('ddShare').onclick = function() {
      const q = buildPickerQuery();
      if (!q) { alert('Pick at least one flower first!'); return; }
      shareUrl(location.href.split('?')[0] + '?flowers=' + encodeURIComponent(q))(this);
    };

    // Render the shared bouquet
    const items = parseFlowerList(raw);
    if (items.length) {
      const res = buildBouquetScene(items, useWrap, useNote, tagPos => {
        if (!tagPos || !window.projectWorld) return;
        const s = window.projectWorld(tagPos);
        hit.style.display = 'block';
        hit.style.left = s.x + 'px';
        hit.style.top = s.y + 'px';
      });
      const badge = document.getElementById('wrapStyle');
      if (res.wrapPal && badge) badge.textContent = res.wrapPal.name;
    }

  } else {
    // ── CREATOR MODE ──
    document.getElementById('viewerPanel').style.display = 'none';
    const menu = document.getElementById('menu');
    const qEl = document.getElementById('q');
    const wrapEl = document.getElementById('wrapToggle');
    const noteEl = document.getElementById('noteToggle');
    const noteBox = document.getElementById('noteBox');
    const noteInput = document.getElementById('noteText');
    const fontEl = document.getElementById('noteFont');
    const wrapBadge = document.getElementById('wrapStyle');
    const shareBtn = document.getElementById('shareBtn');

    qEl.value = '';
    wrapEl.checked = false;
    noteEl.checked = false;
    noteInput.value = '';
    fontEl.value = 'jojoba';

    const buildParams = () => {
      const p = new URLSearchParams();
      if (qEl.value.trim()) p.set('flowers', qEl.value.trim());
      if (wrapEl.checked) p.set('wrap', '1');
      if (noteEl.checked) p.set('noteOn', '1');
      if (noteInput.value.trim()) p.set('note', noteInput.value.trim());
      p.set('font', fontEl.value);
      return p;
    };

    const syncNoteCard = () => {
      if (noteInput.value.length > 70) noteInput.value = noteInput.value.slice(0, 70);
      card.textContent = noteInput.value.trim() || 'No message written yet.';
      card.style.fontFamily = fontEl.value === 'patrick' ? "'Patrick Hand', cursive" : "'Jojoba', 'Caveat', cursive";
    };
    noteEl.onchange = () => { noteBox.style.display = noteEl.checked ? 'flex' : 'none'; };
    noteInput.oninput = syncNoteCard;
    fontEl.onchange = syncNoteCard;

    document.getElementById('toggleMenu').onclick = () => {
      const isMin = menu.classList.toggle('min');
      document.getElementById('toggleMenu').textContent = isMin ? '▼' : '▲';
    };
    document.getElementById('menuForm').onsubmit = e => {
      e.preventDefault();
      location.search = '?' + buildParams().toString();
    };
    shareBtn.onclick = function() { shareUrl(location.href.split('?')[0] + '?' + buildParams().toString())(this); };
    if (wrapBadge) wrapBadge.textContent = '';
  }
}
initBouquetUI();

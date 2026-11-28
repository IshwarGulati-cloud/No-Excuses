function initBouquetUI() {
  const params = new URLSearchParams(location.search);
  const raw = params.get('flowers') || '';
  const useWrap = params.get('wrap') === '1';
  const useNote = params.get('noteOn') === '1';
  const noteTxt = (params.get('note') || '').slice(0, 70);
  const font = params.get('font') === 'patrick' ? 'patrick' : 'jojoba';

  const menu = document.getElementById('menu');
  const qEl = document.getElementById('q');
  const wrapEl = document.getElementById('wrapToggle');
  const noteEl = document.getElementById('noteToggle');
  const noteBox = document.getElementById('noteBox');
  const noteInput = document.getElementById('noteText');
  const fontEl = document.getElementById('noteFont');
  const hit = document.getElementById('noteHit');
  const modal = document.getElementById('noteModal');
  const card = document.getElementById('notePaper');
  const wrapBadge = document.getElementById('wrapStyle');
  const shareBtn = document.getElementById('shareBtn');

  qEl.value = raw.replace(/:/g, ' x').replace(/-/g, ' ');
  wrapEl.checked = useWrap;
  noteEl.checked = useNote;
  noteInput.value = noteTxt;
  fontEl.value = font;
  noteBox.style.display = useNote ? 'flex' : 'none';

  const buildParams = () => {
    const p = new URLSearchParams();
    if (qEl.value.trim()) p.set('flowers', qEl.value.trim());
    if (wrapEl.checked) p.set('wrap', '1');
    if (noteEl.checked) p.set('noteOn', '1');
    if (noteInput.value.trim()) p.set('note', noteInput.value.trim());
    p.set('font', fontEl.value);
    return p;
  };

  const syncFont = () => {
    if (noteInput.value.length > 70) noteInput.value = noteInput.value.slice(0, 70);
    card.textContent = noteInput.value.trim() || 'No message written yet.';
    card.style.fontFamily = fontEl.value === 'patrick' ? "'Patrick Hand', cursive" : "'Jojoba', 'Caveat', cursive";
  };
  noteEl.onchange = () => { noteBox.style.display = noteEl.checked ? 'flex' : 'none'; };
  noteInput.oninput = syncFont;
  fontEl.onchange = syncFont;
  syncFont();

  hit.onclick = () => { syncFont(); modal.style.display = 'flex'; };
  modal.onclick = e => { if (e.target === modal || e.target.id === 'closeNote') modal.style.display = 'none'; };
  document.getElementById('toggleMenu').onclick = () => menu.classList.toggle('min');
  document.getElementById('menuForm').onsubmit = e => { e.preventDefault(); location.search = '?' + buildParams().toString(); };

  const copyFallback = text => {
    const ta = Object.assign(document.createElement('textarea'), { value: text });
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy'); ta.remove();
    return ok;
  };
  shareBtn.onclick = async () => {
    const url = location.href.split('?')[0] + '?' + buildParams().toString();
    if (location.protocol !== 'file:' && navigator.share) {
      try { await navigator.share({ title: 'Flower Bouquet', url }); return; } catch {}
    }
    let copied = false;
    try { await navigator.clipboard.writeText(url); copied = true; } catch { copied = copyFallback(url); }
    shareBtn.textContent = !copied ? 'Copy failed' : location.protocol === 'file:' ? 'Copied (run node serve.js)' : 'Link Copied!';
    if (!copied) prompt('Copy bouquet link:', url);
    setTimeout(() => { shareBtn.textContent = 'Share Bouquet'; }, 2800);
  };

  const items = parseFlowerList(raw);
  if (items.length) {
    const res = buildBouquetScene(items, useWrap, useNote, tagPos => {
      if (!tagPos || !window.projectWorld) return;
      const s = window.projectWorld(tagPos);
      hit.style.display = 'block';
      hit.style.left = s.x + 'px';
      hit.style.top = s.y + 'px';
    });
    if (res.wrapPal && wrapBadge) wrapBadge.textContent = res.wrapPal.name;
    menu.classList.add('min');
  }
}
initBouquetUI();

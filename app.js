'use strict';
const CATS = {
  site:  { nom: 'Site touristique', court: 'Sites', c: 'var(--c-site)', ico: '<path d="M3 19 9 8l4 6 2-3 6 8z"/>' },
  resto: { nom: 'Resto', court: 'Restos', c: 'var(--c-resto)', ico: '<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-3 2-3 8 0 10"/>' },
  dodo:  { nom: 'Hébergement', court: 'Hébergements', c: 'var(--c-dodo)', ico: '<path d="M3 19V6M3 16h18v3M21 16v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11.5" r="1.8"/>' },
  coin:  { nom: 'Coin à retenir', court: 'Coins', c: 'var(--c-coin)', ico: '<path d="m12 3 2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2l-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z"/>' },
  rando: { nom: 'Rando', court: 'Randos', c: 'var(--c-rando)', ico: '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/>' },
  autre: { nom: 'Autre', court: 'Autres', c: 'var(--c-autre)', ico: '<circle cx="12" cy="12" r="5"/>' },
};
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const svg = (ico) => `<svg viewBox="0 0 24 24">${ico}</svg>`;
const dot = cat => { const s = el('span', { className: 'dot', innerHTML: svg(CATS[cat].ico) }); s.style.setProperty('--c', CATS[cat].c); return s; };
const pinSvg = (c, ico) => `<svg viewBox="0 0 36 46"><path d="M18 45C14 36 2 29 2 17a16 16 0 0 1 32 0c0 12-12 19-16 28z" fill="${c}" stroke="var(--pin)" stroke-width="2"/><g transform="translate(8 7) scale(.84)" fill="none" stroke="var(--pin)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ico}</g></svg>`;
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const today = () => { const d = new Date(); return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); };
const frDate = (s, month = 'long') => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('fr-FR', { day: 'numeric', month, year: 'numeric' }); };
const stars = n => '★'.repeat(n) + '☆'.repeat(5 - n);
/* ---------- Dessins des fiches ---------- */
// Un petit paysage par catégorie, colorié par le style (s1 à s5).
const SCENES = {
  site: '<path class="s2" d="M0 96 70 62l44 20 62-52 20 12 18-10 66 58 52-22 68 30v52H0z"/><path class="s3" d="m176 30 20 12 18-10 26 23-20 5-14-8-18 12-24-10z"/><path class="s4" d="M0 122c70-26 130-8 200-4s130-24 200-8v40H0z"/>',
  resto: '<path class="s2" d="M0 104c80-10 130-34 210-26s130 14 190-4v76H0z"/><path class="s5" d="M206 60v72M176 132h60"/><path class="s3" d="M126 66c10-34 44-50 80-50s70 16 80 50c-26-8-52-8-80-8s-54 0-80 8z"/><path class="s4" d="M0 130h400v20H0z"/>',
  dodo: '<path class="s2" d="M0 90 80 44l70 40 84-54 76 50 90-30v100H0z"/><path class="s4" d="M0 126c90-18 190-16 400-6v30H0z"/><path class="s3" d="M160 92h84v36h-84z"/><path class="s5f" d="m150 94 52-34 52 34z"/><path class="s1" d="M194 104h16v24h-16z"/>',
  coin: '<path class="s2" d="M0 90h400v60H0z"/><path class="s3" d="M0 90h400v14c-60 8-110-2-190 4S70 100 0 108z" opacity=".55"/><path class="s4" d="M0 134c90-22 190-14 250-2s100 8 150 4v14H0z"/><path class="s5" d="M116 132c0-30 6-56 20-78"/><path class="s5f" d="M136 54c-20-16-42-14-54 2 18-4 34-4 54-2zm0 0c-6-22-26-32-46-26 18 4 32 12 46 26zm0 0c8-20 28-28 46-20-18 2-32 8-46 20zm0 0c20-10 42-2 48 16-14-10-28-14-48-16zm0 0c-12 6-20 18-18 34 6-14 10-22 18-34z"/>',
  rando: '<path class="s2" d="M0 88 60 50l50 24 72-46 66 48 46-30 106 54v50H0z"/><path class="s4" d="M0 116c60-20 120-24 190-8s140 8 210-14v56H0z"/><path class="tr" d="M30 146c50-24 110 6 150-18s-10-32 20-50 6-30-16-46"/><path class="s5" d="M182 30V8"/><path class="s3" d="m183 8 22 7-22 8z"/>',
  autre: '<path class="s2" d="M0 96c70-40 130-40 200-14s130 0 200-26v94H0z"/><path class="s4" d="M0 124c80-24 140-10 210-4s120-14 190-10v40H0z"/>',
};
const scene = cat => `<svg viewBox="0 4 400 146" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle class="s1" cx="84" cy="36" r="20"/>${SCENES[cat]}</svg>`;
// Profil d'altitude : seulement si la trace contient les altitudes.
function profil(p) {
  const pts = p.trace.flat(); if (!pts.every(q => q[2] != null)) return '';
  let x = 0; const xy = pts.map((q, i) => [x += i ? dist(pts[i - 1], q) : 0, q[2]]), hs = xy.map(q => q[1]), lo = Math.min(...hs), hi = Math.max(...hs), W = 340, H = 76;
  const d = xy.map(([a, h]) => `${(a / x * W).toFixed(1)} ${(H - 4 - (h - lo) / (hi - lo || 1) * (H - 12)).toFixed(1)}`).join('L');
  const f = el('figure', { className: 'profil', innerHTML: `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Profil d'altitude, de ${lo} à ${hi} m"><path class="aire" d="M0 ${H}L${d}L${W} ${H}z"/><path class="trait" d="M${d}"/></svg>` });
  f.append(el('figcaption', {}, el('span', { textContent: `Point bas ${lo.toLocaleString('fr-FR')} m` }), el('span', { textContent: `Point haut ${hi.toLocaleString('fr-FR')} m` }))); return f;
}
const ICO = { aller: '<path d="m4 11 16-7-7 16-2-7z"/>', modif: '<path d="m4 20 1-5L16 4l4 4L9 19z"/>' };

/* ---------- Clair ou sombre : le réglage du téléphone, sauf choix fait dans le menu ---------- */
const THEMES = { auto: 'Automatique', clair: 'Clair', sombre: 'Sombre' }, nuit = matchMedia('(prefers-color-scheme: dark)');
let theme = Object.hasOwn(THEMES, localStorage.getItem('theme') ?? '') ? localStorage.getItem('theme') : 'auto';
function setTheme(t) {
  theme = t; localStorage.setItem('theme', t);
  const sombre = t === 'sombre' || (t === 'auto' && nuit.matches);
  document.documentElement.dataset.theme = sombre ? 'sombre' : 'clair';
  document.querySelector('meta[name=theme-color]').content = sombre ? '#1b1a1d' : '#abd5e9';
}
setTheme(theme);
nuit.addEventListener('change', () => setTheme(theme));

let toastT;
function toast(msg) { $('toast').textContent = msg; $('toast').classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => $('toast').classList.remove('on'), 4000); }

/* ---------- Stockage : IndexedDB, sur le téléphone uniquement ---------- */
let dbP;
const db = () => dbP ||= new Promise((ok, ko) => {
  const r = indexedDB.open('carnet-reunion', 1);
  r.onupgradeneeded = () => r.result.createObjectStore('lieux', { keyPath: 'id' });
  r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error);
});
async function tx(mode, fn) {
  const d = await db();
  return new Promise((ok, ko) => { const t = d.transaction('lieux', mode), r = fn(t.objectStore('lieux')); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => ko(t.error); });
}

/* ---------- Carte ---------- */
const ILE = L.latLngBounds([-21.40, 55.21], [-20.86, 55.84]);
const ign = (layer, format) => `https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=${layer}&STYLE=normal&FORMAT=${format}&TILEMATRIXSET=PM&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}`;
const opts = { maxZoom: 19, attribution: '© <a href="https://geoservices.ign.fr/">IGN</a>' };
/* ---------- Carte de l'île gardée sur le téléphone : quelques gros fichiers et un index des tuiles ---------- */
const ile = {
  cache: 'carte-ile-1', index: null, lots: [], etat: 'absente', part: 0,
  async ouvrir() {
    const c = await caches.open(this.cache), j = await c.match('carte/ile.json');
    if (!j) return false;
    const index = await j.json(), lots = [];
    for (let i = 0; i < index.lots.length; i++) { const r = await c.match(`carte/ile-${i}.bin`), b = r && await r.blob(); if (b?.size !== index.lots[i]) return false; lots.push(b); }
    this.index = index; this.lots = lots; this.etat = 'prete'; return true;
  },
  // Adresse locale de la tuile, ou de la portion d'une tuile moins détaillée si le zoom dépasse celui de la carte.
  tuile(z, x, y) {
    if (!this.index) return null;
    const d = Math.max(0, z - this.index.zoomMax), n = 2 ** d, t = this.index.tuiles[`${z - d}/${Math.floor(x / n)}/${Math.floor(y / n)}`];
    return t ? { url: URL.createObjectURL(this.lots[t[0]].slice(t[1], t[1] + t[2], 'image/webp')), n, dx: x % n, dy: y % n } : null;
  },
  async telecharger(maj) {
    this.etat = 'encours'; this.part = 0; maj();
    try {
      navigator.storage?.persist?.().catch(() => {});
      const c = await caches.open(this.cache), prendre = async u => { const r = await fetch(u, { cache: 'no-store' }); if (!r.ok) throw Error('reseau'); return r; };
      const j = await prendre('carte/ile.json'), index = await j.clone().json(), total = index.lots.reduce((a, b) => a + b, 0);
      let fait = 0;
      for (let i = 0; i < index.lots.length; i++) {
        const u = `carte/ile-${i}.bin`, deja = await c.match(u);
        if (deja && (await deja.blob()).size === index.lots[i]) { fait += index.lots[i]; continue; }
        const lecteur = (await prendre(u)).body.getReader(), bouts = []; let recu = 0;
        for (;;) { const { done, value } = await lecteur.read(); if (done) break; bouts.push(value); recu += value.length; this.part = (fait + recu) / total; maj(); }
        if (recu !== index.lots[i]) throw Error('reseau');
        await c.put(u, new Response(new Blob(bouts))); fait += recu;
      }
      await c.put('carte/ile.json', j);
      if (!await this.ouvrir()) throw Error('lecture');
      redessiner(); toast("La carte de l'île est sur votre téléphone.");
    } catch (e) {
      this.etat = 'absente';
      toast(e.name === 'QuotaExceededError' ? "Il n'y a pas assez de place libre sur le téléphone." : 'Le téléchargement a été interrompu. Relancez-le : il reprendra où il en était.');
    }
    maj();
  },
  async effacer(maj) { await caches.delete(this.cache); this.index = null; this.lots = []; this.etat = 'absente'; redessiner(); maj(); toast('La carte sans réseau est effacée. Vos lieux sont toujours là.'); },
};
// Plan : la carte du téléphone d'abord ; au-delà de son détail, elle s'affiche agrandie, puis l'IGN la remplace s'il y a du réseau.
const PlanLayer = L.GridLayer.extend({
  createTile(c, done) {
    const box = el('div'), loc = ile.tuile(c.z, c.x, c.y);
    let fini = false; const fin = err => { if (!fini) { fini = true; done(err, box); } };
    const pose = (url, n, dx, dy, ok, ko) => { const i = el('img', { alt: '' }); i.style.cssText = `position:absolute;width:${256 * n}px;height:${256 * n}px;left:${-256 * dx}px;top:${-256 * dy}px`; i.onload = () => { n > 1 ? box.prepend(i) : box.append(i); ok(); }; i.onerror = ko; i.src = url; };
    box.style.overflow = 'hidden';
    if (loc) { const libere = () => URL.revokeObjectURL(loc.url); pose(loc.url, loc.n, loc.dx, loc.dy, () => { libere(); fin(null); }, () => { libere(); fin(Error('tuile')); }); }
    if (!loc || loc.n > 1) pose(L.Util.template(ign('GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2', 'image/png'), c), 1, 0, 0, () => fin(null), () => { if (!loc) fin(Error('reseau')); });
    return box;
  },
});
// redraw() de Leaflet se trompe de tuiles aux demi-zooms : on retire puis on remet le plan.
const redessiner = () => { const l = FONDS.plan.layer; if (map.hasLayer(l)) { l.remove(); l.addTo(map); } };
const FONDS = {
  plan: { nom: 'Plan', layer: new PlanLayer(opts) },
  photo: { nom: 'Vue aérienne', layer: L.tileLayer(ign('ORTHOIMAGERY.ORTHOPHOTOS', 'image/jpeg'), opts) },
};
const map = L.map('map', { zoomControl: false, maxBounds: ILE.pad(.6), maxBoundsViscosity: .8, minZoom: 9, maxZoom: 19, zoomSnap: .5 });
map.attributionControl.setPrefix('');
map.fitBounds(ILE);
// La mer continue au-delà du plan de l'IGN, qui s'arrête à un rectangle autour de l'île.
map.createPane('mer').style.zIndex = 250;
const mer = L.polygon([[[-35, 35], [-35, 75], [-5, 75], [-5, 35]], [[-21.445, 55.205], [-21.445, 55.876], [-20.82, 55.876], [-20.82, 55.205]]], { pane: 'mer', stroke: false, fillColor: '#abd5e9', fillOpacity: 1, interactive: false, renderer: L.svg({ pane: 'mer', padding: .5 }) });
const habiller = () => { $('map').classList.toggle('photo', fond === 'photo'); fond === 'plan' ? mer.addTo(map) : mer.remove(); };
let fond = localStorage.getItem('fond') === 'photo' ? 'photo' : 'plan';
FONDS[fond].layer.addTo(map); habiller();
let tileWarned = false;
const ilePrete = ('caches' in self ? ile.ouvrir() : Promise.resolve(false)).then(ok => { if (ok) redessiner(); }, () => {});
for (const [k, f] of Object.entries(FONDS)) f.layer.on('tileerror', async () => {
  await ilePrete;
  if (tileWarned || (k === 'plan' && ile.index)) return; tileWarned = true;
  toast(k === 'photo' ? 'La vue aérienne demande du réseau. Passez au plan dans le menu.' : 'Le fond de carte ne se charge pas. Vos lieux restent disponibles.');
});
function setFond(k) { map.removeLayer(FONDS[fond].layer); fond = k; tileWarned = false; FONDS[k].layer.addTo(map); habiller(); localStorage.setItem('fond', k); }

/* ---------- Lieux ---------- */
let lieux = [], sel = null;
const markers = new Map(), actifs = new Set(Object.keys(CATS));
const visibles = () => { const q = plain($('q').value.trim()); return lieux.filter(p => actifs.has(p.cat) && (!q || plain(p.nom + ' ' + p.note).includes(q))); };
const pl = (n, un, des) => `${n} ${n > 1 ? des : un}`;
function compte(vis) {
  const r = vis.filter(p => p.trace).length, l = vis.length - r;
  return [(l || !r) && pl(l, 'lieu', 'lieux'), r && pl(r, 'rando', 'randos')].filter(Boolean).join(', ');
}
const traces = new Map();
function drawTraces(vis) {
  for (const g of traces.values()) g.remove();
  traces.clear();
  for (const p of vis) if (p.trace && draw?.p.id !== p.id) {
    const on = p.id === sel, line = (color, weight, opacity = 1) => L.polyline(p.trace, { color, weight, opacity, bubblingMouseEvents: false });
    const g = L.featureGroup([line('var(--lisere)', on ? 10 : 7, .9), line(CATS.rando.c, on ? 6 : 4), line('#000', 28, 0)]).on('click', e => draw ? addPoint(e.latlng) : showDetail(p.id)).addTo(map);
    if (on) g.bringToFront();
    traces.set(p.id, g);
  }
}
function render() {
  const vis = visibles(), ids = new Set(vis.map(p => p.id));
  for (const [id, m] of markers) if (!ids.has(id)) { m.remove(); markers.delete(id); }
  for (const p of vis) {
    let m = markers.get(p.id);
    if (!m) { m = L.marker([p.lat, p.lng], { icon: L.divIcon({ className: 'pin' }) }).on('click', () => draw ? addPoint(m.getLatLng()) : showDetail(p.id)).addTo(map); markers.set(p.id, m); }
    m.setLatLng([p.lat, p.lng]);
    m.options.title = m.options.alt = p.nom;
    m.setIcon(L.divIcon({ className: 'pin' + (p.id === sel ? ' sel' : ''), iconSize: [36, 46], iconAnchor: [18, 45], html: pinSvg(CATS[p.cat].c, CATS[p.cat].ico) }));
    m.getElement()?.setAttribute('aria-label', p.nom);
  }
  $('count').textContent = compte(vis);
  drawTraces(vis);
  if (view === 'list') drawList();
}
$('chips').append(...Object.entries(CATS).map(([k, c]) => {
  const b = el('button', { type: 'button', onclick() { actifs.has(k) ? actifs.delete(k) : actifs.add(k); b.setAttribute('aria-pressed', actifs.has(k)); render(); } }, dot(k), c.court);
  b.style.setProperty('--c', c.c);
  b.setAttribute('aria-pressed', 'true'); return b;
}));
$('q').oninput = render;
$('q').onkeydown = e => { if (e.key === 'Enter') { e.target.blur(); showList(); } };

/* ---------- Panneau du bas ; le bouton retour d'Android le ferme ---------- */
let view = null, ignorePop = false;
function pushBack() { if (!history.state?.ouvert) history.pushState({ ouvert: true }, ''); }
function popBack() { if (history.state?.ouvert) { ignorePop = true; history.back(); } }
function openSheet(v, title, ...kids) {
  view = v; $('sheetTitle').textContent = title; $('sheetBody').replaceChildren(...kids);
  const cat = v === 'detail' && lieux.find(x => x.id === sel)?.cat;
  $('sheet').dataset.view = v; $('scene').innerHTML = cat ? scene(cat) : ''; $('sheet').style.setProperty('--accent', cat ? CATS[cat].c : 'var(--main)');
  $('sheet').hidden = false; $('sheetBody').scrollTop = 0; pushBack(); $('sheetTitle').focus({ preventScroll: true });
}
function hideAll() { view = null; $('sheet').hidden = true; endPlacing(); endDraw(); if (sel) { sel = null; render(); } }
function closeSheet() { hideAll(); popBack(); }
addEventListener('popstate', () => { if (ignorePop) { ignorePop = false; return; } if (draw && !abandon()) return pushBack(); hideAll(); });
$('sheetClose').onclick = closeSheet;
addEventListener('keydown', e => { if (e.key === 'Escape' && (view || placing || draw) && (!draw || abandon())) closeSheet(); });

function drawList() {
  const vis = visibles().sort((a, b) => a.nom.localeCompare(b.nom, 'fr'));
  $('sheetTitle').textContent = vis.length ? compte(vis) : 'Aucun lieu';
  $('sheetBody').replaceChildren(...(vis.length ? vis.map(p => el('button', { className: 'item', onclick: () => showDetail(p.id) }, dot(p.cat),
    el('span', { className: 't' }, el('b', { textContent: p.nom }), el('small', { textContent: [CATS[p.cat].nom, p.trace && km(p.dist), p.date && frDate(p.date, 'short')].filter(Boolean).join(', ') })),
    p.etoiles ? el('span', { className: 'stars', textContent: p.etoiles + ' ★' }) : ''))
    : [el('p', { textContent: lieux.length ? 'Aucun lieu ne correspond à la recherche et aux catégories affichées.' : 'Appuyez longuement sur la carte, ou sur « Ajouter », pour enregistrer le premier.' })]));
}
function showList() { openSheet('list', ''); drawList(); }
$('listBtn').onclick = showList;

function focusPoint(p) {
  map.stop();
  if (p.trace) { map.fitBounds(L.latLngBounds(p.trace.flat()), { paddingTopLeft: [40, 118], paddingBottomRight: [30, Math.min($('sheet').offsetHeight + 20, innerHeight - 200)], maxZoom: 16, animate: false }); return; }
  const z = Math.max(map.getZoom(), 13), pt = map.project([p.lat, p.lng], z).add([0, innerHeight * .22]);
  map.setView(map.unproject(pt, z), z);
}
function showDetail(id) {
  const p = lieux.find(x => x.id === id); if (!p) return;
  sel = id; const kids = [el('p', { className: 'mute', textContent: [CATS[p.cat].nom, p.date && (p.trace ? 'faite le ' : 'visité le ') + frDate(p.date)].filter(Boolean).join(', ') })];
  if (p.etoiles) { const s = el('p', { className: 'stars', textContent: stars(p.etoiles) }); s.setAttribute('role', 'img'); s.setAttribute('aria-label', `${p.etoiles} sur 5`); kids.push(s); }
  if (p.trace) {
    const f = (t, v) => el('div', {}, el('b', { textContent: v }), el('small', { textContent: t }));
    kids.push(el('div', { className: 'chiffres' }, f('Distance', km(p.dist)), ...(p.dplus == null ? [] : [f('Montée', p.dplus.toLocaleString('fr-FR') + ' m'), f('Descente', p.dmoins.toLocaleString('fr-FR') + ' m')])));
  }
  if (p.trace) kids.push(profil(p));
  if (p.note) kids.push(el('p', { className: 'note', textContent: p.note }));
  const del = el('button', { className: 'bad', textContent: 'Supprimer' });
  let sure = false;
  del.onclick = async () => {
    if (!sure) { sure = true; del.textContent = 'Confirmer la suppression'; return; }
    try { await tx('readwrite', s => s.delete(id)); } catch { return toast('La suppression a échoué.'); }
    lieux = lieux.filter(x => x.id !== id); closeSheet(); render(); toast(p.trace ? 'Rando supprimée.' : 'Lieu supprimé.');
  };
  kids.push(el('div', { className: 'row' }, el('a', { href: `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`, target: '_blank', rel: 'noopener', className: 'main', innerHTML: svg(ICO.aller) + (p.trace ? 'Aller au départ' : 'Y aller') }), el('button', { innerHTML: svg(ICO.modif) + 'Modifier', onclick: () => showForm(p) })),
    el('div', { className: 'row' }, ...(!p.trace ? [el('button', { textContent: 'Déplacer', onclick: () => startPlacing(p) })] : p.dessin ? [el('button', { textContent: 'Reprendre le tracé', onclick: () => startDraw(p) })] : []), del));
  openSheet('detail', p.nom, ...kids); focusPoint(p); render();
}

function showForm(p) {
  const neuf = !p.id;
  const nom = el('input', { id: 'fNom', value: p.nom || '', maxLength: 80, autocomplete: 'off', required: true });
  const note = el('textarea', { id: 'fNote', value: p.note || '', maxLength: 2000 });
  const date = el('input', { id: 'fDate', type: 'date', value: p.date || '', max: today() });
  const cats = el('div', { className: 'cats' }, ...Object.entries(CATS).filter(([k]) => k !== 'rando').map(([k, c]) => el('label', {}, el('input', { type: 'radio', name: 'cat', value: k, checked: k === (p.cat || 'site') }), dot(k), c.nom)));
  let n = p.etoiles || 0;
  const rate = el('div', { className: 'rate' });
  const paint = () => rate.querySelectorAll('label').forEach((l, i) => l.classList.toggle('on', i < n));
  for (let i = 1; i <= 5; i++) { const r = el('input', { type: 'radio', name: 'etoiles', value: i, checked: i === n, onchange() { n = i; paint(); } }); r.setAttribute('aria-label', `${i} sur 5`); rate.append(el('label', {}, r, '★')); }
  rate.append(el('button', { type: 'button', textContent: 'Effacer', onclick() { n = 0; rate.querySelectorAll('input').forEach(r => r.checked = false); paint(); } })); paint();
  const err = el('p', { className: 'err', hidden: true }); err.setAttribute('role', 'alert');
  nom.oninput = () => { err.hidden = true; };
  const lab = (t, f) => [el('label', { htmlFor: f.id, textContent: t }), f];
  const form = el('form', { noValidate: true, async onsubmit(e) {
    e.preventDefault();
    if (!nom.value.trim()) { err.textContent = p.trace ? 'Donnez un nom à cette rando.' : 'Donnez un nom à ce lieu.'; err.hidden = false; nom.focus(); return; }
    const q = { ...p, id: p.id || (crypto.randomUUID?.() || Date.now() + '-' + Math.random().toString(36).slice(2)), nom: nom.value.trim(), cat: p.trace ? 'rando' : form.elements.cat.value, etoiles: n, date: date.value, note: note.value.trim(), cree: p.cree || new Date().toISOString() };
    try { await tx('readwrite', s => s.put(q)); } catch { err.textContent = "L'enregistrement a échoué. Vérifiez l'espace libre du téléphone."; err.hidden = false; return; }
    lieux = lieux.filter(x => x.id !== q.id).concat(q);
    navigator.storage?.persist?.().catch(() => {});
    actifs.add(q.cat); [...$('chips').children][Object.keys(CATS).indexOf(q.cat)].setAttribute('aria-pressed', 'true');
    if (!visibles().includes(q)) $('q').value = '';
    showDetail(q.id); toast(p.trace ? 'Rando enregistrée.' : 'Lieu enregistré.');
  } }, ...lab('Nom', nom), err, p.trace ? '' : el('fieldset', {}, el('legend', { textContent: 'Catégorie' }), cats), el('fieldset', {}, el('legend', { textContent: 'Ma note' }), rate), ...lab('Date de visite (facultatif)', date), ...lab('Commentaire', note),
    el('div', { className: 'row' }, el('button', { type: 'button', textContent: 'Annuler', onclick: () => neuf ? closeSheet() : showDetail(p.id) }), el('button', { className: 'main', textContent: 'Enregistrer' })));
  openSheet('form', p.trace ? (neuf ? 'Nouvelle rando' : 'Modifier la rando') : neuf ? 'Nouveau lieu' : 'Modifier le lieu', form); focusPoint(p);
}

/* ---------- Placer un point ---------- */
let placing = null;
$('cross').innerHTML = pinSvg('var(--main)', CATS.autre.ico);
function startPlacing(p) {
  $('sheet').hidden = true; view = null; placing = p; document.body.classList.add('place'); $('cross').hidden = $('placing').hidden = false; pushBack();
  if (p.id) map.setView([p.lat, p.lng], Math.max(map.getZoom(), 15), { animate: false });
}
function endPlacing() { placing = null; document.body.classList.remove('place'); $('cross').hidden = $('placing').hidden = true; }
$('placeCancel').onclick = closeSheet;
$('placeOk').onclick = async () => {
  const c = map.getCenter(), p = { ...placing, lat: +c.lat.toFixed(6), lng: +c.lng.toFixed(6) }; endPlacing();
  if (!p.id) return showForm(p);
  try { await tx('readwrite', s => s.put(p)); lieux = lieux.filter(x => x.id !== p.id).concat(p); toast('Lieu déplacé.'); } catch { toast('Le déplacement a échoué.'); }
  showDetail(p.id);
};
map.on('contextmenu', e => { if (!placing && !draw && view !== 'form') { sel = null; showForm({ lat: +e.latlng.lat.toFixed(6), lng: +e.latlng.lng.toFixed(6) }); } });
$('addBtn').onclick = () => openSheet('add', 'Ajouter',
  el('h3', { textContent: 'Un lieu' }),
  el('div', { className: 'row' }, el('button', { className: 'main', textContent: 'Là où je suis', async onclick() { const c = await locate(); if (c && view === 'add') showForm({ ...c, date: today() }); } }), el('button', { textContent: 'Choisir sur la carte', onclick: () => startPlacing({}) })),
  el('p', { className: 'mute', textContent: 'Vous pouvez aussi appuyer longuement sur la carte, directement au bon endroit.' }),
  el('h3', { textContent: 'Une rando' }),
  el('div', { className: 'row' }, el('button', { textContent: 'Importer un GPX', onclick: () => gpxFile.click() }), el('button', { textContent: 'Dessiner le parcours', onclick: () => startDraw({}) })));

/* ---------- Randos : trace = liste de segments, chacun fait de points [lat, lng, altitude?] ---------- */
const km = m => (m / 1000).toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + ' km';
const dist = (a, b) => map.distance(a, b);
const longueur = seg => seg.reduce((t, p, i) => i ? t + dist(seg[i - 1], p) : 0, 0);
// Altitudes lissées, puis seuls les écarts d'au moins 5 m comptent : sinon le bruit du GPS gonfle le dénivelé.
function denivele(segs) {
  let up = 0, down = 0;
  for (const seg of segs) {
    const e = seg.map((_, i) => { const w = seg.slice(Math.max(0, i - 2), i + 3); return w.reduce((t, p) => t + p[2], 0) / w.length; });
    e[0] = seg[0][2]; e[e.length - 1] = seg.at(-1)[2];
    let ref = e[0];
    e.forEach((h, i) => { const d = h - ref; if (Math.abs(d) >= 5 || i === e.length - 1) { d > 0 ? up += d : down -= d; ref = h; } });
  }
  return { dplus: Math.round(up), dmoins: Math.round(down) };
}
// Douglas-Peucker : retire les points qui changent le tracé de moins de 3 m, pour rester léger.
function alleger(seg, tol = 3) {
  const k = Math.cos(seg[0][0] * Math.PI / 180) * 111320, xy = seg.map(p => [p[1] * k, p[0] * 110574]);
  const keep = new Set([0, seg.length - 1]), pile = [[0, seg.length - 1]];
  while (pile.length) {
    const [a, b] = pile.pop(), [ax, ay] = xy[a], dx = xy[b][0] - ax, dy = xy[b][1] - ay, l2 = dx * dx + dy * dy;
    let max = tol, at = -1;
    for (let i = a + 1; i < b; i++) {
      const px = xy[i][0] - ax, py = xy[i][1] - ay, t = l2 ? Math.max(0, Math.min(1, (px * dx + py * dy) / l2)) : 0, d = Math.hypot(px - t * dx, py - t * dy);
      if (d > max) { max = d; at = i; }
    }
    if (at > 0) { keep.add(at); pile.push([a, at], [at, b]); }
  }
  return seg.filter((_, i) => keep.has(i)).map(([la, ln, h]) => h == null ? [+la.toFixed(5), +ln.toFixed(5)] : [+la.toFixed(5), +ln.toFixed(5), Math.round(h)]);
}
function lireGpx(txt) {
  const x = new DOMParser().parseFromString(txt, 'application/xml');
  if (x.getElementsByTagName('parsererror').length) throw Error("Ce fichier n'est pas un GPX lisible.");
  const tous = (n, t) => [...n.getElementsByTagNameNS('*', t)], direct = (n, t) => [...n.children].find(c => c.localName === t)?.textContent.trim();
  const pts = (n, t) => tous(n, t).map(p => {
    const h = direct(p, 'ele'); return [parseFloat(p.getAttribute('lat')), parseFloat(p.getAttribute('lon')), h && Number.isFinite(+h) ? +h : null];
  }).filter(p => Number.isFinite(p[0]) && Number.isFinite(p[1]));
  let segs = tous(x, 'trkseg').map(s => pts(s, 'trkpt')).filter(s => s.length > 1);
  if (!segs.length) segs = tous(x, 'rte').map(s => pts(s, 'rtept')).filter(s => s.length > 1);
  if (!segs.length) throw Error('Ce fichier ne contient pas de tracé.');
  if (!ILE.intersects(L.latLngBounds(segs.flat().map(p => [p[0], p[1]])))) throw Error("Ce tracé n'est pas à La Réunion.");
  const n = tous(x, 'trk')[0] || tous(x, 'rte')[0], quand = tous(n, 'time')[0]?.textContent, d = quand ? new Date(quand) : null;
  // Heure de La Réunion : UTC+4 toute l'année.
  const date = d && !isNaN(d) ? new Date(+d + 4 * 3600e3).toISOString().slice(0, 10) : '';
  const alt = segs.every(s => s.every(p => p[2] != null));
  return { nom: (direct(n, 'name') || '').slice(0, 80), date, lat: +segs[0][0][0].toFixed(6), lng: +segs[0][0][1].toFixed(6), dist: Math.round(segs.reduce((t, s) => t + longueur(s), 0)), ...(alt ? denivele(segs) : {}), trace: segs.map(s => alleger(s)) };
}
// Pas de filtre sur le type : Android grise souvent les .gpx, dont il ne connaît pas le format.
const gpxFile = el('input', { type: 'file', id: 'gpx', hidden: true, async onchange() {
  const f = gpxFile.files[0]; if (!f) return;
  try { if (f.size > 30e6) throw Error('Ce fichier est trop lourd.'); const p = lireGpx(await f.text()); gpxFile.value = ''; sel = null; showForm(p); }
  catch (e) { gpxFile.value = ''; toast(e.message || "Ce fichier n'a pas pu être lu."); }
} });
document.body.append(gpxFile);

/* ---------- Dessiner un parcours ---------- */
let draw = null, abandonT = 0;
const ligne = L.layerGroup(), info = el('p', {}), undoBtn = el('button', { type: 'button', textContent: 'Retirer le dernier point' }), okBtn = el('button', { type: 'button', className: 'main', textContent: 'Terminer' });
const drawBar = el('div', { id: 'drawing', hidden: true }, info, el('div', { className: 'row' }, undoBtn), el('div', { className: 'row' }, el('button', { type: 'button', textContent: 'Annuler', onclick: () => { if (abandon()) closeSheet(); } }), okBtn));
document.body.append(drawBar);
function abandon() {
  if (!draw.change || Date.now() < abandonT) return true;
  abandonT = Date.now() + 4000; toast('Le tracé sera perdu. Recommencez pour confirmer.'); return false;
}
function startDraw(p) {
  $('sheet').hidden = true; view = null; sel = null; abandonT = 0;
  draw = { p, pts: p.trace ? p.trace[0].map(q => [q[0], q[1]]) : [], change: false };
  document.body.classList.add('place'); drawBar.hidden = false; map.doubleClickZoom.disable(); ligne.addTo(map); pushBack();
  render(); if (p.trace) focusPoint(p); paintDraw();
}
function endDraw() { if (!draw) return; draw = null; document.body.classList.remove('place'); drawBar.hidden = true; map.doubleClickZoom.enable(); ligne.clearLayers().remove(); render(); }
function addPoint(ll) { draw.pts.push([+ll.lat.toFixed(5), +ll.lng.toFixed(5)]); draw.change = true; paintDraw(); }
function paintDraw() {
  const { pts } = draw; ligne.clearLayers();
  for (const [color, weight] of [['var(--lisere)', 9], [CATS.rando.c, 5]]) L.polyline(pts, { color, weight, interactive: false }).addTo(ligne);
  pts.forEach((q, i) => L.circleMarker(q, { radius: i === pts.length - 1 ? 8 : 5, color: CATS.rando.c, weight: 3, fillColor: '#fff', fillOpacity: 1, interactive: false }).addTo(ligne));
  info.textContent = pts.length ? `${km(longueur(pts))}. Touchez la carte pour continuer le parcours.` : 'Touchez la carte au point de départ, puis le long du parcours.';
  undoBtn.disabled = !pts.length; okBtn.disabled = pts.length < 2;
}
map.on('click', e => { if (draw) addPoint(e.latlng); });
undoBtn.onclick = () => { draw.pts.pop(); draw.change = true; paintDraw(); };
okBtn.onclick = async () => {
  const { p, pts } = draw, q = { ...p, lat: pts[0][0], lng: pts[0][1], dist: Math.round(longueur(pts)), dessin: true, trace: [pts] };
  if (!p.id) { endDraw(); return showForm(q); }
  try { await tx('readwrite', s => s.put(q)); } catch { return toast("L'enregistrement a échoué."); }
  lieux = lieux.filter(x => x.id !== q.id).concat(q); endDraw(); showDetail(q.id); toast('Tracé enregistré.');
};

/* ---------- GPS ---------- */
let me;
function locate() {
  if (!navigator.geolocation) { toast("Ce téléphone ne donne pas sa position à l'application."); return Promise.resolve(null); }
  toast('Recherche de votre position…');
  return new Promise(ok => navigator.geolocation.getCurrentPosition(g => {
    const c = { lat: +g.coords.latitude.toFixed(6), lng: +g.coords.longitude.toFixed(6) };
    if (!ILE.contains(c)) { toast("Votre position est en dehors de l'île."); return ok(null); }
    me ||= L.marker(c, { interactive: false, icon: L.divIcon({ className: 'me', iconSize: [20, 20] }) }).addTo(map); me.setLatLng(c);
    toast(`Position trouvée, à ${Math.round(g.coords.accuracy)} m près.`); ok(c);
  }, e => { toast(e.code === 1 ? "Autorisez la position dans les réglages du navigateur pour l'utiliser ici." : 'Position introuvable. Réessayez à ciel ouvert.'); ok(null); }, { enableHighAccuracy: true, timeout: 20000, maximumAge: 10000 }));
}
$('gpsBtn').onclick = async () => { const c = await locate(); if (c) map.setView(c, Math.max(map.getZoom(), 15)); };

/* ---------- Fond de carte et sauvegarde ---------- */
const TAILLE = '29 Mo';
function blocIle() {
  const box = el('div'), txt = el('p'), row = el('div', { className: 'row' }), barre = el('progress', { max: 1 });
  barre.setAttribute('aria-label', 'Téléchargement de la carte');
  let vu = null;
  const maj = () => {
    barre.value = ile.part;
    if (ile.etat === 'encours') txt.textContent = `Téléchargement : ${Math.round(ile.part * 100)} %. Gardez l'application ouverte.`;
    if (vu === ile.etat) return; vu = ile.etat;
    if (vu === 'encours') return box.replaceChildren(txt, barre);
    if (vu === 'prete') {
      txt.textContent = "La carte de l'île est sur ce téléphone : elle s'affiche même sans réseau.";
      const b = el('button', { className: 'bad', textContent: `Effacer la carte (${TAILLE})` }); let sur = false;
      b.onclick = () => { if (!sur) { sur = true; b.textContent = "Confirmer l'effacement"; return; } ile.effacer(() => majIle()); };
      row.replaceChildren(b);
    } else {
      txt.textContent = 'Téléchargez le plan de toute l\'île pour marcher sans réseau. À faire une seule fois, de préférence en Wi-Fi.';
      row.replaceChildren(el('button', { textContent: `Télécharger la carte (${TAILLE})`, onclick: () => ile.telecharger(() => majIle()) }));
    }
    box.replaceChildren(txt, row);
  };
  majIle = () => maj(); maj(); return box;
}
let majIle = () => {};
$('menuBtn').onclick = () => {
  const fonds = el('div', { className: 'row' }, ...Object.entries(FONDS).map(([k, f]) => { const b = el('button', { className: k === fond ? 'main' : '', textContent: f.nom, onclick() { setFond(k); closeSheet(); } }); b.setAttribute('aria-pressed', k === fond); return b; }));
  const themes = el('div', { className: 'row', id: 'themes' }, ...Object.entries(THEMES).map(([k, nom]) => { const b = el('button', { textContent: nom, onclick() { setTheme(k); peindre(); } }); b.dataset.k = k; return b; }));
  const peindre = () => { for (const b of themes.children) { b.className = b.dataset.k === theme ? 'main' : ''; b.setAttribute('aria-pressed', b.dataset.k === theme); } };
  peindre();
  openSheet('menu', 'Carte et réglages', el('h3', { textContent: 'Fond de carte' }), fonds, el('h3', { textContent: 'Apparence' }), themes, el('h3', { textContent: 'Carte sans réseau' }), 'caches' in self ? blocIle() : el('p', { textContent: 'Ce navigateur ne permet pas de garder la carte.' }), el('h3', { textContent: 'Mes données' }),
    el('p', { textContent: "Vos lieux sont enregistrés uniquement sur ce téléphone. Gardez une copie de temps en temps." }),
    el('div', { className: 'row' }, el('button', { textContent: 'Enregistrer une copie', onclick: exporter }), el('button', { textContent: 'Reprendre une copie', onclick: () => $('file').click() })));
};
function exporter() {
  if (!lieux.length) return toast("Il n'y a encore aucun lieu à copier.");
  const url = URL.createObjectURL(new Blob([JSON.stringify({ app: 'carnet-reunion', version: 1, lieux }, null, 1)], { type: 'application/json' }));
  el('a', { href: url, download: `carnet-reunion-${today()}.json` }).click(); setTimeout(() => URL.revokeObjectURL(url), 60000);
}
function valide(p) {
  if (!p || typeof p.id !== 'string' || !p.id || typeof p.nom !== 'string' || !p.nom || !Number.isFinite(p.lat) || !Number.isFinite(p.lng) || Math.abs(p.lat) > 90 || Math.abs(p.lng) > 180) return null;
  const base = { id: p.id, nom: p.nom.slice(0, 80), lat: p.lat, lng: p.lng, cat: Object.hasOwn(CATS, p.cat) ? p.cat : 'autre', etoiles: [1, 2, 3, 4, 5].includes(p.etoiles) ? p.etoiles : 0, date: /^\d{4}-\d\d-\d\d$/.test(p.date) ? p.date : '', note: typeof p.note === 'string' ? p.note : '', cree: typeof p.cree === 'string' ? p.cree : '' };
  const nb = Number.isFinite, okPt = q => Array.isArray(q) && nb(q[0]) && nb(q[1]) && Math.abs(q[0]) <= 90 && Math.abs(q[1]) <= 180;
  const trace = Array.isArray(p.trace) ? p.trace.filter(s => Array.isArray(s) && s.length > 1 && s.every(okPt)) : [];
  if (!trace.length) return { ...base, cat: base.cat === 'rando' ? 'autre' : base.cat };
  return { ...base, cat: 'rando', trace, dist: nb(p.dist) ? p.dist : Math.round(trace.reduce((t, s) => t + longueur(s), 0)), ...(nb(p.dplus) && nb(p.dmoins) ? { dplus: p.dplus, dmoins: p.dmoins } : {}), ...(p.dessin === true ? { dessin: true } : {}) };
}
$('file').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const d = JSON.parse(await f.text()); if (d.app !== 'carnet-reunion' || !Array.isArray(d.lieux)) throw 0;
    const have = new Set(lieux.map(p => p.id)), add = [...new Map(d.lieux.map(valide).filter(p => p && !have.has(p.id)).map(p => [p.id, p])).values()];
    await tx('readwrite', s => { add.forEach(p => s.put(p)); });
    lieux = lieux.concat(add); closeSheet(); render(); toast(add.length ? `${add.length} ${add.length > 1 ? 'lieux repris' : 'lieu repris'}.` : 'Tous ces lieux étaient déjà là.');
  } catch { toast("Ce fichier n'est pas une copie du carnet."); }
};

/* ---------- Démarrage ---------- */
if (history.state?.ouvert) history.replaceState(null, '');
tx('readonly', s => s.getAll()).then(r => { lieux = r; render(); }, () => toast('Impossible de lire les lieux enregistrés sur ce téléphone.'));
if ('serviceWorker' in navigator) {
  // Une nouvelle version s'installe seule : la page se recharge, sauf si une saisie est en cours.
  let avant = !!navigator.serviceWorker.controller, attente = false;
  const occupe = () => view || placing || draw || ile.etat === 'encours';
  const recharger = () => { if (attente && !occupe()) { attente = false; location.reload(); } };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (avant) { attente = true; recharger(); } avant = true; });
  setInterval(recharger, 3000);
  navigator.serviceWorker.register('sw.js').then(r => document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); }), () => {});
}

{
const $ = id => document.getElementById(id);
const DEFAULT_BANNER = 'https://i.imgur.com/49Pjc4O.png';
const EXAMPLE = `Full Name Picard, Jean-Luc
Service Number SP-937-215
Rank CAPT
Post U.S.S. Enterprise
Job Title Commanding Officer

Demographics
Date of Birth July 13, 2305
Place of Birth La Barre, France, Earth
Species Human
Gender he/him

Biometrics
Height 5'10"
Weight 165 lbs
Eye Color Hazel
Hair Color Grey

Biographical Highlights
Raised on the family vineyard in La Barre, the younger son of Maurice and Yvette Picard. His father wanted him to stay on the land, but he set his sights on the stars from an early age.

He failed his first attempt at the Starfleet Academy entrance exam and passed the following year. A reckless bar fight soon after graduation left him with an artificial heart and a lasting lesson in humility.

Registered Family
MATERNAL
Yvette Picard. Homemaker   DECEASED
PATERNAL
Maurice Picard. Vintner   DECEASED
SIBLING
Robert Picard. Vintner   DECEASED

Career Milestones
2323
Enrolled, Starfleet Academy.
2327
Graduated, Starfleet Academy. Commissioned as ENS.
Posted to U.S.S. Reliant.
2333
Given command of U.S.S. Stargazer.
2355
U.S.S. Stargazer lost at the Battle of Maxia.
2364
Given command of U.S.S. Enterprise.
2366
Assimilated by the Borg and recovered.`;

const LABELS = {
  basics: ['Full Name', 'Service Number', 'Post', 'Job Title', 'Rank', 'Position', 'Assignment', 'Department'],
  demographics: ['Date of Birth', 'Place of Birth', 'Species', 'Gender', 'Pronouns', 'Age'],
  biometrics: ['Height', 'Weight', 'Skin Tone', 'Eye Color', 'Eye Colour', 'Hair Color', 'Hair Colour', 'Build', 'Blood Type', 'Distinguishing Marks']
};
// Rank insignia images, keyed by the rank as typed (case-insensitive).
// Add more here; the "Rank insignia URL" box on the page overrides this.
const RANK_IMAGES = {
  CMDR: 'https://i.imgur.com/mSETWjw.png',
  CAPT: 'https://i.imgur.com/V8fb5yL.png'
};
const DEFAULTS = {
  basics: ['Service Number', 'Rank', 'Post', 'Job Title'],
  demographics: ['Date of Birth', 'Place of Birth', 'Species', 'Gender'],
  biometrics: ['Height', 'Weight', 'Skin Tone', 'Eye Color', 'Hair Color']
};
const LABEL_SEC = {};
for (const s in LABELS) for (const l of LABELS[s]) LABEL_SEC[l.toLowerCase()] = [s, l];
const ALL = Object.keys(LABEL_SEC).sort((a, b) => b.length - a.length);
const HEADERS = [
  ['demographics', /^demographics$/i],
  ['biometrics', /^biometrics$/i],
  ['bio', /^(biographical highlights|biography|biographical history|background|history)$/i],
  ['family', /^(registered family|family|family members|relatives)$/i],
  ['career', /^(career milestones|career|career history|service record|service history)$/i]
];
const REL = /^(maternal|paternal|siblings?|spouse|partner|children|child|sons?|daughters?|brothers?|sisters?|mother|father|guardians?|grandparents?|extended|other)$/i;
const STATUS = /^(.*?)[\s(]+(DECEASED|LIVING|ALIVE|MIA|KIA|MISSING|ESTRANGED|UNKNOWN|RETIRED)\)?\.?\s*$/i;
const SPAN = s => `<span class="quiet" style="font-style:italic; font-family:'Ubuntu Mono'">(${s})</span>`;

const headerOf = t => { const c = t.replace(/[:\s]+$/, ''); for (const [k, r] of HEADERS) if (r.test(c)) return k; return null; };
const knownStart = t => { const low = t.toLowerCase(); return ALL.find(l => low === l || (low.startsWith(l) && /[\s:\t]/.test(t[l.length]))); };
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escA = s => esc(s).replace(/"/g, '&quot;');
const titleCase = s => s.toLowerCase().replace(/\b[a-z]/g, c => c.toUpperCase());

function splitKV(t) {
  let m;
  if (t.includes('\t')) { const i = t.indexOf('\t'); return [t.slice(0, i).trim(), t.slice(i).trim()]; }
  const k = knownStart(t);
  if (k) return [k, t.slice(k.length).replace(/^\s*:?\s*/, '')];
  if ((m = t.match(/^([^:]{1,40}):\s*(.*)$/))) return [m[1].trim(), m[2].trim()];
  if ((m = t.match(/^(.+?)\s{2,}(.+)$/))) return [m[1], m[2]];
  return null;
}

function parse(raw, opt) {
  const lines = raw.replace(/\r/g, '').split('\n');
  const S = { basics: [], demographics: [], biometrics: [], bio: [], family: [], career: [] };
  const seen = new Set(), warn = [];
  let sec = 'basics';
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();
    const h = t && headerOf(t);
    if (h) { sec = h; seen.add(h); continue; }
    if (sec === 'bio') { S.bio.push(t); continue; }
    if (!t) continue;
    if (sec === 'family' || sec === 'career') { S[sec].push(t); continue; }
    let kv = splitKV(t);
    if (!kv) kv = [t, ''];
    if (kv[1] === '') {
      const n = (lines[i + 1] || '').trim();
      if (n && !headerOf(n) && !knownStart(n)) { kv[1] = n; i++; }
      else warn.push(`“${kv[0]}” has no value.`);
    }
    const known = LABEL_SEC[kv[0].toLowerCase()];
    const target = known ? known[0] : sec;
    let label = known ? known[1] : kv[0], v = kv[1].replace(/\(\(([^()]*)\)\)/g, '($1)');
    if (opt.kg && /^weight$/i.test(label)) {
      const m = v.match(/^([\d.]+)\s*(lbs?|pounds?)\.?$/i);
      if (m) v = (parseFloat(m[1]) * 0.45359237).toFixed(1) + ' kg';
    }
    S[target].push([label, v]);
    seen.add(target);
  }
  return { S, seen, warn };
}

function build() {
  const opt = { kg: $('kg').checked, border: $('border').checked };
  const fmt = s => {
    // Keep links: <a href="…">text</a> and [text](url). Everything else is escaped.
    const links = [];
    const keep = (text, url) => {
      url = url.trim();
      if (!/^(https?:\/\/|mailto:|\/|#)/i.test(url)) {
        warn.push(`Link “${text}” was turned into plain text because its address “${url}” isn't http(s), mailto, / or #.`);
        return text;
      }
      links.push(`<a href="${escA(url)}">${esc(text)}</a>`);
      return `\u0000${links.length - 1}\u0000`;
    };
    let o = s
      .replace(/<a\b[^>]*?\bhref\s*=\s*(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a\s*>/gi, (m, q, url, text) => keep(text.replace(/<[^>]*>/g, ''), url))
      .replace(/\[([^\]]+)\]\(\s*([^()\s]*(?:\([^()\s]*\)[^()\s]*)*)\s*\)/g, (m, text, url) => keep(text, url));
    o = esc(o).replace(/\bx\s?(\d+)\b/g, '×$1');
    return o.replace(/\u0000(\d+)\u0000/g, (m, i) => links[+i]);
  };
  const { S, seen, warn } = parse($('raw').value, opt);
  const rankImg = v => {
    const url = $('insignia').value.trim() || RANK_IMAGES[v.trim().toUpperCase()] || '';
    if (v.trim() && !url) warn.push(`No insignia image for rank “${v.trim()}”. Add one in the Rank insignia URL box or in RANK_IMAGES in app.js.`);
    return url ? `<img src="${escA(url)}">` : '';
  };
  const dl = (items, cls) => `<dl${cls ? ` class="${cls}"` : ''}>\n${items.map(([l, v]) => `  <dt>${fmt(l)}</dt>\n  <dd>${l === 'Rank' ? rankImg(v) : ''}${fmt(v)}</dd>`).join('\n')}\n</dl>`;
  // Basics always carry a Rank row, placed right after Service Number.
  if (S.basics.length) {
    let rank = S.basics.find(([l]) => l === 'Rank');
    if (!rank) { rank = ['Rank', '']; warn.push('No “Rank” found, so a blank Rank row was added.'); }
    S.basics = S.basics.filter(r => r !== rank);
    const sn = S.basics.findIndex(([l]) => l === 'Service Number');
    S.basics.splice(sn >= 0 ? sn + 1 : 1, 0, rank);
  }
  const kvBlock = k => {
    if (S[k].length) return S[k];
    if (k !== 'basics') warn.push(`${titleCase(k)} is empty, so blank fields were added to fill in.`);
    return DEFAULTS[k].map(l => [l, '']);
  };

  const full = S.basics.find(([l]) => l === 'Full Name');
  if (!full) warn.push('No “Full Name” found, so the heading is blank.');
  const portrait = $('portrait').value.trim(), banner = $('banner').value.trim();
  if (!portrait) warn.push('No portrait URL yet.');

  const parts = [];
  parts.push(`<div class="forum-dossier">\n${banner ? `<img src="${escA(banner)}">\n\n` : ''}# ${full ? fmt(full[1].toUpperCase()) : ''}\n\n<table>\n<tr>\n<td>\n\n<img src="${escA(portrait)}" class="dossier-portrait${opt.border ? ' add-border' : ''}">\n\n</td>\n<td>\n${dl(kvBlock('basics').filter(([l]) => l !== 'Full Name'), 'dossier-basics')}\n</td>\n</tr>\n</table>`);
  if (seen.has('demographics')) parts.push(`<h3>DEMOGRAPHICS</h3>\n${dl(kvBlock('demographics'))}`);
  if (seen.has('biometrics')) parts.push(`<h3>BIOMETRICS</h3>\n${dl(kvBlock('biometrics'))}`);

  if (seen.has('bio')) {
    const b = S.bio.join('\n').trim().split('\n');
    const hasBlank = b.includes('');
    const paras = hasBlank ? b.join('\n').split(/\n\s*\n/).map(p => p.replace(/\s*\n\s*/g, ' ').trim()) : b;
    parts.push(`<h2>BIOGRAPHICAL HIGHLIGHTS</h2>\n${paras.filter(Boolean).map(p => `<p>${fmt(p)}</p>`).join('\n')}`);
  }

  if (seen.has('family')) {
    const rows = []; let hasDt = false;
    for (const t of S.family) {
      const c = t.replace(/:$/, '');
      if (REL.test(c) || (/^[A-Z][A-Z \/&-]+$/.test(c) && c.length < 30)) { rows.push(`  <dt>${fmt(titleCase(c))}</dt>`); hasDt = true; continue; }
      if (!hasDt) warn.push(`“${t}” in Registered Family has no relation above it (like MATERNAL).`);
      let body = t, status = '';
      const m = t.match(STATUS);
      if (m) { body = m[1]; status = m[2].toUpperCase(); }
      body = body.trim().replace(/[.,]$/, '');
      const k = body.lastIndexOf('. ');
      if (k > 0) body = body.slice(0, k) + ', ' + body.slice(k + 2);
      rows.push(`  <dd>${fmt(body)}${status ? ' ' + SPAN(status) : ''}</dd>`);
    }
    parts.push(`<h3>REGISTERED FAMILY</h3>\n<dl>\n${rows.join('\n')}\n</dl>`);
  }

  if (seen.has('career')) {
    const g = [];
    for (const t of S.career) {
      const m = t.match(/^(\d{4})\b\s*[:.\-–—]?\s*(.*)$/);
      if (m) { g.push({ y: m[1], e: m[2] ? [m[2]] : [] }); continue; }
      if (!g.length) { warn.push(`“${t}” in Career Milestones comes before any year.`); g.push({ y: '', e: [] }); }
      g[g.length - 1].e.push(t);
    }
    parts.push(`<h2>CAREER MILESTONES</h2>\n<dl>\n${g.map(x => `  <dt>${x.y}</dt>\n${x.e.map(e => `  <dd>${fmt(e)}</dd>`).join('\n')}`).join('\n\n')}\n</dl>`);
  }

  const out = parts.join('\n\n') + '\n\n</div>';
  $('out').value = $('raw').value.trim() ? out : '';
  $('warn').innerHTML = $('raw').value.trim() ? warn.map(w => `<li>${esc(w)}</li>`).join('') : '';
  $('prev').innerHTML = $('raw').value.trim() ? out
    .replace(/<img[^>]*class="dossier-portrait[^"]*"[^>]*>/, '<div class="ph portrait">Portrait</div>')
    .replace(/<img[^>]*>/, '<div class="ph banner">Banner</div>')
    .replace(/^# (.*)$/m, '<h1>$1</h1>') : '<p class="hint">Paste a profile to see the preview.</p>';
  save();
}

function save() {
  try { localStorage.setItem('dossier-fmt', JSON.stringify({ raw: $('raw').value, portrait: $('portrait').value, banner: $('banner').value, insignia: $('insignia').value, kg: $('kg').checked, border: $('border').checked })); } catch (e) {}
}
function load() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem('dossier-fmt') || 'null'); } catch (e) {}
  $('raw').value = d && typeof d.raw === 'string' ? d.raw : EXAMPLE;
  $('portrait').value = d && typeof d.portrait === 'string' ? d.portrait : '';
  $('banner').value = d && typeof d.banner === 'string' ? d.banner : DEFAULT_BANNER;
  $('insignia').value = d && typeof d.insignia === 'string' ? d.insignia : '';
  if (d) { $('kg').checked = d.kg !== false; $('border').checked = d.border === true; }
}

for (const id of ['raw', 'portrait', 'banner', 'insignia']) $(id).addEventListener('input', build);
for (const id of ['kg', 'border']) $(id).addEventListener('change', build);
$('ex').addEventListener('click', () => { $('raw').value = EXAMPLE; build(); });
$('clr').addEventListener('click', () => { $('raw').value = ''; $('portrait').value = ''; $('insignia').value = ''; build(); $('raw').focus(); });
const view = p => { $('vMark').setAttribute('aria-pressed', !p); $('vPrev').setAttribute('aria-pressed', p); $('out').hidden = p; $('prev').hidden = !p; };
$('vMark').addEventListener('click', () => view(false));
$('vPrev').addEventListener('click', () => view(true));
$('copy').addEventListener('click', async () => {
  const msg = $('copied');
  try { await navigator.clipboard.writeText($('out').value); msg.textContent = 'Copied'; }
  catch (e) { view(false); $('out').focus(); $('out').select(); msg.textContent = 'Selected, press Ctrl+C'; }
  setTimeout(() => { msg.textContent = ''; }, 2500);
});

load();
build();
}
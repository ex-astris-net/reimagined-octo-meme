/* Dossier Markup Builder
 * Turns labelled plaintext into forum-dossier markup.
 */

// Rank insignia data lives in insignia.js (loaded first in the page).
const IX = (typeof INSIGNIA === 'undefined' && typeof require !== 'undefined')
  ? require('./insignia.js')
  : { INSIGNIA, findFaction, findRank, rankByCode };

// ---------- Configuration ----------

// Section headings recognised in the plaintext (matched case-insensitively).
const SECTIONS = {
  'demographics':            { type: 'kv',         tag: 'h3', title: 'DEMOGRAPHICS' },
  'biometrics':              { type: 'kv',         tag: 'h3', title: 'BIOMETRICS' },
  'biographical highlights': { type: 'paragraphs', tag: 'h2', title: 'BIOGRAPHICAL HIGHLIGHTS' },
  'registered family':       { type: 'family',     tag: 'h3', title: 'REGISTERED FAMILY' },
  'career milestones':       { type: 'milestones', tag: 'h2', title: 'CAREER MILESTONES' },
};

// Known field labels. If a label is followed by an empty value, these let the
// parser recover when the next label shows up where the value should be.
const KNOWN_LABELS = new Set([
  'full name', 'service number', 'rank', 'faction', 'branch', 'post', 'job title', 'position', 'assignment',
  'date of birth', 'place of birth', 'species', 'gender', 'pronouns', 'age',
  'skin tone', 'eye color', 'eye colour', 'hair color', 'hair colour', 'height', 'weight',
]);

const NOTE_STYLE = "font-family: 'Ubuntu Mono'; font-style: italic; font-size: 0.8em;";

// ---------- Helpers ----------

const isBlank = (s) => s.trim() === '';
const isKnownLabel = (s) => KNOWN_LABELS.has(s.trim().toLowerCase());

function escapeHtml(s) {
  return s
    .replace(/&(?!#?\w+;)/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Escape text, then turn links into anchors. Both forms are accepted:
//   [text](url)                 ->  <a href="url" target="_blank">text</a>
//                                   (url may contain one level of parentheses)
//   <a href="url" ...>text</a>  ->  passed through as written
// Any other HTML in the text is escaped.
const A_OPEN = /<a\s+[^<>]*href\s*=\s*["'][^"'<>]*["'][^<>]*>/gi;
const A_CLOSE = /<\/a\s*>/gi;

function inline(s) {
  const keep = [];
  const stash = (m) => `\u0000${keep.push(m) - 1}\u0000`;
  let out = s.trim().replace(A_OPEN, stash).replace(A_CLOSE, stash);
  out = escapeHtml(out);
  out = out.replace(/\[([^\]]+)\]\((https?:\/\/(?:[^()\s]|\([^()\s]*\))+)\)/g,
    (_, text, url) => `<a href="${url}" target="_blank">${text}</a>`);
  return out.replace(/\u0000(\d+)\u0000/g, (_, i) => keep[i]);
}

// ---------- Parsing ----------

// Split the raw text into { header: [...lines], sections: [{key, lines}] }.
function splitSections(text) {
  const lines = text.replace(/\r\n?/g, '\n').split('\n');
  const header = [];
  const sections = [];
  let current = header;
  for (const line of lines) {
    const key = line.trim().toLowerCase();
    if (SECTIONS[key]) {
      const sec = { key, lines: [] };
      sections.push(sec);
      current = sec.lines;
    } else {
      current.push(line);
    }
  }
  return { header, sections };
}

// Alternating label / value lines. A whitespace-only line directly after a
// label is an empty value.
function parseKV(lines) {
  const items = [];
  let pending = null;
  for (const raw of lines) {
    if (isBlank(raw)) {
      if (pending !== null) { items.push([pending, '']); pending = null; }
      continue;
    }
    const line = raw.trim();
    if (pending === null) {
      pending = line;
    } else if (isKnownLabel(line)) {
      // Two labels in a row: the first one had no value.
      items.push([pending, '']);
      pending = line;
    } else {
      items.push([pending, line]);
      pending = null;
    }
  }
  if (pending !== null) items.push([pending, '']);
  return items;
}

// Blocks separated by blank lines.
function parseParagraphs(lines) {
  const paras = [];
  let buf = [];
  const flush = () => { if (buf.length) paras.push(buf); buf = []; };
  for (const raw of lines) {
    if (isBlank(raw)) flush(); else buf.push(raw.trim());
  }
  flush();
  return paras;
}

// ALL-CAPS lines are relation labels; following lines belong to that entry.
function parseFamily(lines) {
  const entries = [];
  let cur = null;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { if (cur && cur.lines.length) cur.gapAfter = true; continue; }
    if (/^[A-Z][A-Z0-9 '&\/-]*$/.test(line) && /[A-Z]{2}/.test(line)) {
      cur = { label: line, lines: [], gapAfter: false };
      entries.push(cur);
    } else {
      if (!cur) { cur = { label: '', lines: [], gapAfter: false }; entries.push(cur); }
      if (cur.gapAfter) { // text after a blank line, same relation: keep going
        cur.gapAfter = false;
      }
      cur.lines.push(line);
    }
  }
  return entries;
}

// Lines that are just a year start a new milestone.
function parseMilestones(lines) {
  const entries = [];
  let cur = null;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (/^\d{4}s?$/.test(line)) {
      cur = { year: line, lines: [] };
      entries.push(cur);
    } else {
      if (!cur) { cur = { year: '', lines: [] }; entries.push(cur); }
      cur.lines.push(line);
    }
  }
  return entries;
}

// "Svenson, Matthew. LTCOL, ..." -> name / separator / description
function splitNameDesc(s) {
  const link = s.match(/^(\[[^\]]+\]\((?:[^()\s]|\([^()\s]*\))+\)|<a\s[^>]*>.*?<\/a\s*>)\s*([.,])?\s*(.*)$/i);
  if (link) return [link[1], link[2] || '', link[3]];

  const ci = s.indexOf(', ');
  let idx;
  if (ci !== -1 && !s.slice(0, ci).includes(' ')) {
    // "Last, First." style — split on the period after the comma.
    idx = s.indexOf('. ', ci);
  } else {
    const pi = s.indexOf('. ');
    idx = (ci !== -1 && (pi === -1 || ci < pi)) ? ci : pi;
  }
  if (idx === -1) return [s, '', ''];
  return [s.slice(0, idx), s[idx], s.slice(idx + 2).trim()];
}

// ---------- Rendering ----------

function renderDL(items, cls) {
  const open = cls ? `<dl class="${cls}">` : '<dl>';
  const body = items.map(([dt, dd]) => `  <dt>${inline(dt)}</dt>\n  <dd>${dd}</dd>`).join('\n');
  return `${open}\n${body}\n</dl>`;
}

function renderKVSection(sec, lines) {
  const items = parseKV(lines).map(([k, v]) => [k, inline(v)]);
  return `<${sec.tag}>${sec.title}</${sec.tag}>\n${renderDL(items)}`;
}

function renderParagraphs(sec, lines) {
  const paras = parseParagraphs(lines).map(p => `<p>${p.map(inline).join('<br>\n')}</p>`);
  return `<${sec.tag}>${sec.title}</${sec.tag}>\n${paras.join('\n')}`;
}

function renderFamily(sec, lines) {
  const entries = parseFamily(lines).map(e => {
    let dd = '';
    if (e.lines.length) {
      const [name, sep, desc] = splitNameDesc(e.lines[0]);
      dd = inline(name) + sep + (desc ? ` <i>${inline(desc)}</i>` : '');
      for (const extra of e.lines.slice(1)) dd += `<br>\n${inline(extra)}`;
    }
    if (e.gapAfter) dd += '<br><br>';
    return `<dt>${inline(e.label)}</dt>\n<dd>${dd}</dd>` + (e.gapAfter ? ' \n' : '');
  });
  return `<${sec.tag}>${sec.title}</${sec.tag}>\n<dl>\n${entries.join('\n')}\n</dl>`;
}

function renderMilestones(sec, lines) {
  const entries = parseMilestones(lines).map(e => {
    const body = e.lines.map((l, i) => {
      const text = /^note:/i.test(l)
        ? `<span class="quiet" style="${NOTE_STYLE}">${inline(l)}</span>`
        : inline(l);
      return text + (i === e.lines.length - 1 ? '<br><br>' : '<br>');
    }).join('\n');
    return `<dt>${inline(e.year)}</dt>\n<dd>\n${body}\n</dd>`;
  });
  return `<${sec.tag}>${sec.title}</${sec.tag}>\n<dl>\n${entries.join('\n\n')}\n\n</dl>`;
}

const RENDERERS = {
  kv: renderKVSection,
  paragraphs: renderParagraphs,
  family: renderFamily,
  milestones: renderMilestones,
};

// Work out which rank and insignia to use.
// A "Rank" line in the text wins over the dropdown; a "Faction" line wins over
// the faction dropdown. If the text rank isn't in that faction, other factions
// are searched. A custom insignia URL overrides whatever was matched.
function resolveRank(textRank, textFaction, opts = {}) {
  let factionKey = IX.findFaction(textFaction) || opts.faction || '';
  let entry = null;
  let rankText = '';
  if (textRank) {
    rankText = textRank;
    entry = IX.findRank(factionKey, textRank);
    if (!entry) {
      for (const key of Object.keys(IX.INSIGNIA)) {
        entry = IX.findRank(key, textRank);
        if (entry) { factionKey = key; break; }
      }
    }
  } else if (opts.rankCode) {
    entry = IX.rankByCode(factionKey, opts.rankCode);
    rankText = entry ? entry.abbr : '';
  }
  const url = opts.rankImg || (entry ? entry.url : '');
  return { factionKey, entry, rankText, url, fromText: !!textRank, custom: !!opts.rankImg };
}

function generate(text, opts = {}, info = {}) {
  const { header, sections } = splitSections(text);
  const headerItems = parseKV(header);

  const get = (label) => {
    const hit = headerItems.find(([k]) => k.toLowerCase() === label);
    return hit ? hit[1] : '';
  };
  const fullName = get('full name');
  const rank = resolveRank(get('rank'), get('faction'), opts);
  info.rank = rank;

  // Basics table: everything in the header except Full Name and Faction.
  let basics = headerItems.filter(([k]) => !['full name', 'faction'].includes(k.toLowerCase()));
  if (!get('rank') && rank.rankText) {
    const at = basics.findIndex(([k]) => k.toLowerCase() === 'service number');
    basics.splice(at + 1, 0, ['Rank', rank.rankText]);
  }
  basics = basics.map(([k, v]) => {
    if (k.toLowerCase() === 'rank' && rank.url) return [k, `<img src="${rank.url}">${inline(v)}`];
    return [k, inline(v)];
  });

  const out = [];
  out.push('<div class="forum-dossier">');
  if (opts.banner) out.push(`<img src="${opts.banner}">`);
  out.push('');
  if (fullName) out.push(`# ${fullName.toUpperCase()}`, '');
  out.push(
    '<table>', '<tr>', '<td>', '',
    opts.portrait
      ? `<img src="${opts.portrait}" class="dossier-portrait${opts.border ? ' add-border' : ''}">`
      : '',
    '', '</td>', '<td>',
    renderDL(basics, 'dossier-basics'),
    '</td>', '</tr>', '</table>', ''
  );

  for (const s of sections) {
    const sec = SECTIONS[s.key];
    out.push(RENDERERS[sec.type](sec, s.lines), '');
  }

  out.push('</div>');
  return out.join('\n');
}

// ---------- Sample data ----------

const SAMPLE_TEXT = `Full Name
Picard, Jean-Luc
Service Number
SP-937-215
Post
USS Enterprise-D
Job Title
Commanding Officer
Demographics
Date of Birth
July 13, 2305
Place of Birth
La Barre, France, Earth
Species
Human
Gender
he/him
Biometrics
Skin Tone
Fair
Eye Color
Hazel
Hair Color
Bald (formerly brown)
Biographical Highlights
Raised on his family's vineyard in La Barre, Jean-Luc set his sights on the stars rather than the soil, much to his father's disappointment. A gifted but headstrong cadet, he became the first freshman to win the Academy marathon on Danula II, and a brawl with Nausicaans shortly after graduation left him with an artificial heart and a lasting lesson in humility.

He took command of the USS Stargazer after its captain was killed in action, and led her for over two decades of deep-space exploration. As captain of the Enterprise-D, he became known as a skilled diplomat, an amateur archaeologist, and a steady hand through first contact with the Borg and his own assimilation as Locutus.

–

Registered Family
PATERNAL
Maurice Picard. Vintner, Château Picard. Deceased.
MATERNAL
Yvette Gessard Picard. Deceased.
SIBLING
[Robert Picard](https://memory-alpha.fandom.com/wiki/Robert_Picard). Vintner, Château Picard. Deceased 2371.

NEPHEW
<a href="https://memory-alpha.fandom.com/wiki/Ren%C3%A9_Picard">René Picard</a>. Deceased 2371.
Career Milestones

2323
Enrolled, Starfleet Academy, after failing the entrance exam on his first attempt.

2327
Graduated, Starfleet Academy. Commissioned as ENS.
Note: in this year, he received an artificial heart following an altercation at Starbase Earhart.

2333
Assumed command of USS Stargazer as acting captain after the death of her commanding officer.
Promoted to CAPT.

2355
Stargazer lost following the Battle of Maxia. Acquitted at court-martial.

2364
Assumed command of [USS Enterprise-D](https://memory-alpha.fandom.com/wiki/USS_Enterprise_(NCC-1701-D)).

2366
Note: in this year, he was assimilated by the Borg as Locutus, then rescued by his crew.

2371
Enterprise-D lost at Veridian III.

2372
Assumed command of USS Enterprise-E.`;

const SAMPLE_OPTS = {
  banner: '',
  portrait: '',
  faction: 'starfleet',
  rankCode: 'O6',
  rankImgCustom: '',
};

// ---------- UI wiring (browser only) ----------

if (typeof document !== 'undefined') {
  const $ = (id) => document.getElementById(id);
  const fields = {
    input: $('input'), banner: $('opt-banner'), portrait: $('opt-portrait'),
    faction: $('opt-faction'), rankCode: $('opt-rank'), rankImgCustom: $('opt-rank-img'),
    border: $('opt-border'),
  };
  const STORE_KEY = 'dossier-builder-v1';

  // Fill the faction dropdown once, and the rank dropdown whenever the faction changes.
  for (const [key, f] of Object.entries(IX.INSIGNIA)) fields.faction.add(new Option(f.name, key));

  function fillRanks(keep) {
    const f = IX.INSIGNIA[fields.faction.value];
    fields.rankCode.innerHTML = '';
    fields.rankCode.add(new Option('— none —', ''));
    if (f) for (const r of f.ranks) fields.rankCode.add(new Option(`${r.abbr} — ${r.name}`, r.code));
    if (keep && [...fields.rankCode.options].some(o => o.value === keep)) fields.rankCode.value = keep;
  }

  const readOpts = () => ({
    banner: fields.banner.value.trim(),
    portrait: fields.portrait.value.trim(),
    faction: fields.faction.value,
    rankCode: fields.rankCode.value,
    rankImg: fields.rankImgCustom.value.trim(),
    border: fields.border.checked,
  });

  function update() {
    const info = {};
    const markup = generate(fields.input.value, readOpts(), info);
    showRank(info.rank);
    $('output').value = markup;
    // Preview: turn the markdown "# Name" line into an <h1> so it displays.
    $('preview').innerHTML = markup.replace(/^# (.+)$/m, '<h1>$1</h1>');
    save();
  }

  // Insignia preview + a note on where the rank came from.
  function showRank(r) {
    const img = $('rank-preview');
    const note = $('rank-note');
    if (r.url) { img.src = r.url; img.hidden = false; } else { img.hidden = true; img.removeAttribute('src'); }
    const fname = r.entry ? IX.INSIGNIA[r.factionKey].name : '';
    if (r.fromText && r.entry) {
      note.textContent = `“${r.rankText}” in text → ${fname} ${r.entry.name}`;
    } else if (r.fromText) {
      note.textContent = `“${r.rankText}” in text: no insignia match` + (r.custom ? ' (using custom URL)' : '');
    } else if (r.entry) {
      note.textContent = `${fname} ${r.entry.name}`;
    } else {
      note.textContent = '';
    }
    if (r.custom && r.entry) note.textContent += ' (custom URL overrides image)';
    // Keep the dropdowns in sync with a rank matched from the text.
    if (r.fromText && r.entry && fields.faction.value !== r.factionKey) {
      fields.faction.value = r.factionKey;
      fillRanks();
    }
    if (r.fromText && r.entry) fields.rankCode.value = r.entry.code;
    fields.rankCode.disabled = r.fromText;
  }

  function save() {
    try {
      const data = {};
      for (const [k, el] of Object.entries(fields)) data[k] = el.type === 'checkbox' ? el.checked : el.value;
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
    } catch (e) { /* storage unavailable: ignore */ }
  }

  function load() {
    try {
      const data = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
      if (!data) return false;
      for (const [k, el] of Object.entries(fields)) {
        if (!(k in data) || k === 'rankCode') continue;
        if (el.type === 'checkbox') el.checked = data[k]; else el.value = data[k];
      }
      if (!fields.faction.value) fields.faction.value = 'starfleet';
      fillRanks(data.rankCode);
      return true;
    } catch (e) { return false; }
  }

  function loadSample() {
    fields.input.value = SAMPLE_TEXT;
    for (const [k, v] of Object.entries(SAMPLE_OPTS)) if (k !== 'rankCode') fields[k].value = v;
    fillRanks(SAMPLE_OPTS.rankCode);
    update();
  }

  for (const el of Object.values(fields)) el.addEventListener('input', update);
  fields.border.addEventListener('change', update);
  fields.faction.addEventListener('change', () => { fillRanks(fields.rankCode.value); update(); });
  fields.rankCode.addEventListener('change', update);

  $('btn-sample').addEventListener('click', loadSample);
  $('btn-clear').addEventListener('click', () => {
    for (const el of [fields.input, fields.banner, fields.portrait, fields.rankImgCustom]) el.value = '';
    fillRanks('');
    update();
  });

  $('btn-copy').addEventListener('click', async () => {
    const text = $('output').value;
    try {
      await navigator.clipboard.writeText(text);
    } catch (e) {
      $('output').select();
      document.execCommand('copy');
    }
    $('status').textContent = 'Copied to clipboard.';
    setTimeout(() => { $('status').textContent = ''; }, 2000);
  });

  document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === tab));
    document.querySelectorAll('.tab-pane').forEach(p =>
      p.classList.toggle('active', p.dataset.pane === tab.dataset.tab));
  }));

  fields.faction.value = 'starfleet';
  fillRanks('');
  if (!load()) loadSample(); else update();
}

// Allow testing from Node.
if (typeof module !== 'undefined') module.exports = { generate, resolveRank, SAMPLE_TEXT, SAMPLE_OPTS };
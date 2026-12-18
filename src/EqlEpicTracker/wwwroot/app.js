'use strict';
{
const api = window.eql;
const { CONT, Q } = window.EQDATA;
const $ = id => document.getElementById(id);
const esc = v => String(v == null ? '' : v).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

// ---------- zones ----------
const Z2C = {}; for (const c in CONT) for (const z of CONT[c]) Z2C[z] = c;
const zn = s => String(s).toLowerCase().replace(/^the\s+/, '').replace(/[^a-z0-9]/g, '');
// In-game zone names (as written in "You have entered ...") that differ from the names used here.
const ZONE_ALIAS = {
  'Western Plains of Karana': 'West Karana', 'Western Karana': 'West Karana',
  'Eastern Plains of Karana': 'East Karana', 'Eastern Karana': 'East Karana',
  'Northern Plains of Karana': 'North Karana', 'Northern Karana': 'North Karana',
  'Southern Plains of Karana': 'South Karana', 'Southern Karana': 'South Karana',
  'Qeynos Aqueduct System': 'Qeynos Aqueducts', 'Qeynos Catacombs': 'Qeynos Aqueducts',
  'South Qeynos': 'Qeynos', 'North Qeynos': 'Qeynos', 'Qeynos Hills': 'Qeynos',
  'Neriak - Foreign Quarter': 'Neriak', 'Neriak - Commons': 'Neriak', 'Neriak - 3rd Gate': 'Neriak', 'Neriak Third Gate': 'Neriak', 'Neriak Foreign Quarter': 'Neriak', 'Neriak Commons': 'Neriak',
  'Northern Felwithe': 'Felwithe', 'Southern Felwithe': 'Felwithe', 'North Felwithe': 'Felwithe', 'South Felwithe': 'Felwithe',
  'Kaladim': 'North Kaladim', 'Northern Kaladim': 'North Kaladim',
  'Erudin Palace': 'Erudin', 'Ruins of Old Guk': 'Lower Guk', 'Lower Guk': 'Lower Guk', 'Old Guk': 'Lower Guk',
  'City of Guk': 'Upper Guk', 'Guk': 'Upper Guk', 'Upper Guk': 'Upper Guk',
  'Burning Wood': 'Burning Woods', 'Crypt of Dalnir': 'Dalnir\'s Crypt', 'East Cabilis': 'Cabilis East',
  'Ruins of Sebilis': 'Old Sebilis', 'Sebilis': 'Old Sebilis', 'Castle Mistmoore': 'Mistmoore',
  'Oasis of Marr': 'Oasis of Maar', 'Southern Desert of Ro': 'South Desert of Ro', 'South Ro': 'South Desert of Ro',
  'Splitpaw Lair': 'Splitpaw', 'Permafrost Caverns': 'Permafrost', 'Permafrost Keep': 'Permafrost',
  'Solusek\'s Eye': 'Solusek\'s Eye', 'Solusek A': 'Solusek\'s Eye', 'Solusek B': 'Nagafen\'s Lair',
  'Lavastorm': 'Lavastorm Mountains', 'Skyfire': 'Skyfire Mountains', 'Butcherblock': 'Butcherblock Mountains',
  'Steamfont': 'Steamfont Mountains', 'Rathe': 'Rathe Mountains', 'Kithicor Woods': 'Kithicor Forest',
  'North Freeport': 'North Freeport', 'Freeport Sewers': 'North Freeport', 'Kedge': 'Kedge Keep',
  'Toxxulia': 'Toxxulia Forest', 'Paineel': 'Paineel', 'Dreadlands': 'Dreadlands', 'Overthere': 'The Overthere',
  'Lake Rathe': 'Lake Rathetear', 'West Commons': 'West Commonlands', 'East Commons': 'East Commonlands',
  'Temple of Sol Ro': 'Temple of Solusek Ro', 'Erudin Crossing': 'Erud\'s Crossing',
  // Rulers of Kunark replaced Firiona Vie with Tomar's Terrorfields; data.js labels it with both names.
  'Tomar\'s Terrorfields': 'Tomar\'s Terrorfields (old Firiona Vie)', 'Firiona Vie': 'Tomar\'s Terrorfields (old Firiona Vie)'
};
const ZIDX = {};
for (const z in Z2C) ZIDX[zn(z)] = z;
for (const k in ZONE_ALIAS) ZIDX[zn(k)] = ZONE_ALIAS[k];
const mapZone = name => (name ? ZIDX[zn(name)] || null : null);

// ---------- item matching ----------
// The upgrade suffix ("Slime Blood of Cazic-Thule +4") isn't part of an item's name, so it's dropped for matching.
const norm = s => String(s).toLowerCase().replace(/[`’]/g, "'").replace(/\s*\+\d+\s*$/, '').replace(/^(an?|the)\s+/, '').replace(/[^a-z0-9]/g, '');
const plusOf = s => { const m = /\s*\+(\d+)\s*$/.exec(String(s)); return m ? +m[1] : 0; };
const ITEM_ALIAS = {
  'Gnome Sprocket': ['Gnome Sprocket', 'Golem Sprocket'],
  'Torn Page pg 2': ['Torn Page of Magi\'kot pg 2', 'Torn Page of Magi\'kot pg. 2'],
  'Torn Page pg 3': ['Torn Page of Magi\'kot pg 3', 'Torn Page of Magi\'kot pg. 3'],
  'Red Dragon Scales': ['Red Dragon Scales', 'Red Dragon Scale'],
  'White Dragon Scales': ['White Dragon Scales', 'White Dragon Scale'],
  'Green Dragon Scales': ['Green Dragon Scales', 'Green Dragon Scale'],
  'Soul Leech': ['Soul Leech', 'Soul Leech, Dark Sword of Blood'],
  'Celestial Fists (book)': ['Celestial Fists'],
  'Ornate Sea Shell (v2)': [],
  'Ro\'s Breath (no charges)': [],
  'Arantir\'s Ring (returned)': [],
  'Robe of the Lost Circle (sewn)': ['Robe of the Lost Circle'], // the crafted one; only one of the two steps shows at a time (deps.js "paths")
  // Beastlord: the looted totem and the scout's wrapped version both count
  'Wrapped Ice Bear Totem': ['Wrapped Ice Bear Totem', 'Totem of the Ice Bear'],
  'Wrapped Wolf Totem': ['Wrapped Wolf Totem', 'Totem of the Wolf'],
  'Wrapped Spider Totem': ['Wrapped Spider Totem', 'Totem of the Spider'],
  'Wrapped Alligator Totem': ['Wrapped Alligator Totem', 'Totem of the Alligator'],
  'Wrapped Watcher Totem': ['Wrapped Watcher Totem', 'Wrapped Totem of the Watcher', 'Totem of the Watcher'],
  'Wrapped Gorilla Totem': ['Wrapped Gorilla Totem', 'Totem of the Gorilla'],
  'Perfect Acrylia Ore': ['Perfect Acrylia Ore', 'Large Chunk of Perfect Acrylia Ore'],
  'Claws of the Savage Spirit': ['Claw of the Savage Spirit', 'Claws of the Savage Spirit']
};
// Same-named items where holding one doesn't mean the other step is done.
const NOAUTO = new Set(['monk:celestial-fists']); // final Celestial Fists shares its name with the book
// Steps that need several items, or several of one item. Each part is [count, [names that count for it]];
// a step only auto-checks once every part is met.
const REQS = {
  '4 Pearlescent Fragments': [[4, ['Pearlescent Fragment', 'Pearlescent Fragments']]],
  '3 Bore Axes of the Spirit': [[3, ['Bore Axe of the Spirit', 'Bore Axes of the Spirit']]],
  '2 Rebreathers (trade route only)': [[2, ['Rebreather', 'Rebreathers']]],
  '6 Shards of Broken Glass': [[6, ['Shard of Broken Glass', 'Shards of Broken Glass']]],
  '2 Gems of the Void': [[2, ['Gem of the Void', 'Gems of the Void']]],
  '2 Jagged Claw of Rending': [[2, ['Jagged Claw of Rending']]],
  '4 Drom\'s Champagne': [[4, ['Drom\'s Champagne']]],
  '2 Bottles of Milk': [[2, ['Bottle of Milk', 'Bottles of Milk']]],
  '3000 Batwings': [[3000, ['Bat Wing', 'Batwing', 'Bat Wings']]],
  'Diamond, Jacinth, Black Sapphire': [[1, ['Diamond']], [1, ['Jacinth']], [1, ['Black Sapphire']]],
  'Darkforge Breastplate, Greaves, Helm + 900pp': [[1, ['Darkforge Breastplate']], [1, ['Darkforge Greaves']], [1, ['Darkforge Helm']]],
  'Decayed Helm + Decayed Visor + 2 Damaged Militia Helm': [[1, ['Decayed Helm']], [1, ['Decayed Visor']], [2, ['Damaged Militia Helm']]],
  'Decayed Left + Right Legplate + 2 Melatite': [[1, ['Decayed Left Legplate']], [1, ['Decayed Right Legplate']], [2, ['Melatite']]],
  'Decayed Breastplate + Decayed Chainmail + 2 Enchanted Platinum Bar': [[1, ['Decayed Breastplate']], [1, ['Decayed Chainmail']], [2, ['Enchanted Platinum Bar']]],
  'Torn Pages of Mastery (Earth, Fire, Water, Wind)': [[1, ['Torn Page of Mastery: Earth', 'Torn Page of Mastery Earth']], [1, ['Torn Page of Mastery: Fire', 'Torn Page of Mastery Fire']], [1, ['Torn Page of Mastery: Water', 'Torn Page of Mastery Water']], [1, ['Torn Page of Mastery: Wind', 'Torn Page of Mastery Wind']]],
  'Blood & Heart of Kyrenna': [[1, ['Blood of Kyrenna']], [1, ['Heart of Kyrenna']]],
  'Rat Ears, Fire Beetle Eye, Snake Scales': [[1, ['Rat Ears']], [1, ['Fire Beetle Eye']], [1, ['Snake Scales']]],
  'Water Flask + 2 Small Piece of Ore': [[1, ['Water Flask']], [2, ['Small Piece of Ore']]],
  'Dull Diamond, Sapphire, Emerald, Ruby': [[1, ['Dull Diamond']], [1, ['Dull Sapphire']], [1, ['Dull Emerald']], [1, ['Dull Ruby']]],
  'Crusades of the High Scale, Head Housekeeper\'s Log, Historic Article': [[1, ['Crusades of the High Scale']], [1, ['Head Housekeeper\'s Log']], [1, ['Historic Article']]]
};
// What a step needs, as parts: { qty, names (normalised), label }.
function reqsFor(label) {
  const mk = (qty, names) => ({ qty, names: names.map(norm), label: names[0] });
  if (REQS[label]) return REQS[label].map(([q, ns]) => mk(q, ns));
  if (ITEM_ALIAS[label]) return ITEM_ALIAS[label].length ? [mk(1, ITEM_ALIAS[label])] : [];
  // Default: "A + B" means both A and B; "3 Things" means three of them.
  return label.replace(/\s*\([^)]*\)/g, '').split(/\s+\+\s+/).map(p => p.trim()).filter(Boolean).map(p => {
    const m = /^(\d+)\s+(.+)$/.exec(p);
    return m ? mk(+m[1], [m[2]]) : mk(1, [p]);
  });
}
// Step ids come from the item name, so adding or reordering steps never shifts saved progress.
const slug = s => String(s).toLowerCase().replace(/[`’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48);
const GIDX = {};
for (const c of Q) {
  const seen = {};
  for (const sec of c.s) for (const st of sec[1]) {
    let id = c.k + ':' + slug(st[0]);
    if (seen[id]) { seen[id]++; id += '-' + seen[id]; } else seen[id] = 1;
    st.id = id;
  }
}
for (const c of Q) c.s.forEach(sec => sec[1].forEach(st => {
  st.reqs = NOAUTO.has(st.id) ? [] : reqsFor(st[0]);
  st.names = st.reqs.flatMap(r => r.names);
  for (const n of new Set(st.names)) (GIDX[n] = GIDX[n] || []).push({ c, id: st.id });
}));
const BY = {}; for (const c of Q) BY[c.k] = c;
const STEP_NAME = {}; for (const c of Q) for (const sec of c.s) for (const st of sec[1]) STEP_NAME[st.id] = st[0];

// ---------- state ----------
const blankProfile = () => ({ done: {}, auto: {}, dismiss: {}, tracked: [], notes: {}, custom: {}, loot: {}, pre: {}, path: {} });
let S = { v: 2, active: 'Default', profiles: { Default: blankProfile() }, opts: { follow: true, followChar: true, autoLoot: true, autoInv: true, autoTrade: true, autoAch: true, hereAll: false, light: false, onTop: false }, activity: [], invSeen: {} };
let status = {}, cur = { raw: '', zone: '', mapped: null }, sel = null, tab = 'here', unread = 0;
const held = {};     // charLower -> { normName: count } from the latest inventory file
const otherLoot = []; // recent loot lines that matched nothing
let saveT = null;
function save() { clearTimeout(saveT); saveT = setTimeout(() => api.saveState(S), 400); }
const P = () => S.profiles[S.active] || (S.profiles[S.active] = blankProfile());
function profileFor(name) {
  if (!name) return P();
  const key = Object.keys(S.profiles).find(k => k.toLowerCase() === name.toLowerCase());
  if (key) return S.profiles[key];
  return (S.profiles[name] = blankProfile());
}
function profileKey(name) { return Object.keys(S.profiles).find(k => k.toLowerCase() === String(name).toLowerCase()) || name; }

// ---------- either/or paths (deps.js "paths") ----------
// Some epics can be done two ways (kill a drop OR craft it). The player picks one at the top of the class page;
// steps that belong only to the other option vanish from every list, count and route. prof.path['monk:robe'] = 'craft'.
const pathsOf = c => ((window.EQ_DEPS || {})[c.k] || {}).paths || [];
function chosenOption(prof, c, p) {
  const k = (prof.path || {})[c.k + ':' + p.id];
  return p.options.find(o => o.key === k) || p.options.find(o => o.key === p.default) || p.options[0];
}
function pathState(prof, c) {
  const hidden = new Set(), standIn = {};
  for (const p of pathsOf(c)) {
    const on = chosenOption(prof, c, p);
    for (const o of p.options) { if (o === on) Object.assign(standIn, o.standIn || {}); else for (const k of o.steps) hidden.add(k); }
  }
  return { hidden, standIn };
}
// What must come before a step (step keys without the class prefix), with the unchosen options' steps removed or
// swapped for their stand-ins. Fallback ("optional") steps are not included.
function afterOf(c, key, prof) {
  const d = (window.EQ_DEPS || {})[c.k]; if (!d) return [];
  const ps = pathState(prof || P(), c), opt = new Set(d.optional || []), out = [];
  for (let k of (d.after[key] || [])) {
    if (ps.hidden.has(k)) { k = ps.standIn[k]; if (!k) continue; }
    if (!opt.has(k) && !out.includes(k)) out.push(k);
  }
  return out;
}
function steps(c, prof) {
  prof = prof || P();
  const out = [], hid = pathState(prof, c).hidden;
  c.s.forEach(sec => sec[1].forEach(st => { if (!hid.has(st.id.slice(c.k.length + 1))) out.push({ id: st.id, sec: sec[0], t: st[0], src: st[1], z: st[2], c, names: st.names, reqs: st.reqs }); }));
  for (const x of (prof.custom[c.k] || [])) { const reqs = reqsFor(x.t); out.push({ id: x.id, sec: 'Your added steps', t: x.t, src: x.src, z: x.z, c, cu: 1, names: reqs.flatMap(r => r.names), reqs }); }
  return out;
}
const prog = c => { const a = steps(c); return [a.filter(x => P().done[x.id]).length, a.length]; };
const activeClasses = prof => { prof = prof || P(); return prof.tracked.length ? Q.filter(c => prof.tracked.includes(c.k)) : Q; };
function hits(prof, n) {
  const out = (GIDX[n] || []).slice();
  for (const k in prof.custom) for (const x of prof.custom[k]) if (reqsFor(x.t).some(r => r.names.includes(n))) out.push({ c: BY[k], id: x.id });
  return prof.tracked.length ? out.filter(h => prof.tracked.includes(h.c.k)) : out;
}
function stepLabel(id) {
  for (const c of Q) for (const x of steps(c)) if (x.id === id) return c.n + ': ' + x.t;
  return id;
}

// ---------- activity ----------
function addAct(kind, text, sub, undo) {
  S.activity.unshift({ t: Date.now(), kind, text, sub: sub || '', undo: undo || null });
  if (S.activity.length > 200) S.activity.length = 200;
  if (tab !== 'activity') { unread++; }
}
let toastT = null;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 4200); }

// ---------- incoming events ----------
// Loot seen in the log, per item: [[log time, count], ...]. Kept short; repeats of the same line are ignored.
function addLoot(prof, n, cnt, ts, plus) {
  prof.loot = prof.loot || {};
  const a = prof.loot[n] = prof.loot[n] || [];
  if (a.some(e => e[0] === ts && e[1] === cnt)) return false;
  a.push([ts, cnt, plus || 0]);
  if (a.length > 60) a.splice(0, a.length - 60);
  return true;
}
// How many of a part you have: what's in your latest inventory file, plus anything looted after that file
// was written. With no inventory file yet, everything looted counts.
function haveCount(prof, who, names) {
  const key = String(who).toLowerCase();
  const inv = held[key];
  const since = inv ? (S.invSeen[key] || 0) : 0;
  let total = 0;
  for (const n of names) {
    if (inv) total += inv[n] || 0;
    for (const e of ((prof.loot || {})[n] || [])) if (e[0] > since) total += e[1];
  }
  return total;
}
// Copies and upgrade levels. Items can be upgraded ("X +4"), and you can hold several copies at different levels
// (a +2 in one bag and a +9 in another). They all count toward a step, but we keep every copy's level so the step can
// say "2 copies (+9, +2)": handy when a hand-in needs an un-upgraded one. heldCopies comes from the inventory file;
// loot lines carry their level as the third number (only looked at once there's an inventory file to measure from).
const heldCopies = {};  // charLower -> { normName: [{ lv, count }, ...] }
function addCopy(list, lv, count) { const e = list.find(c => c.lv === lv); if (e) e.count += count; else list.push({ lv, count }); }
function copiesFor(prof, who, names) {
  const key = String(who).toLowerCase(), inv = held[key], out = [];
  if (!inv) return out;
  const since = S.invSeen[key] || 0, hc = heldCopies[key] || {};
  for (const n of names) {
    for (const c of (hc[n] || [])) addCopy(out, c.lv, c.count);
    for (const e of ((prof.loot || {})[n] || [])) if (e[0] > since) addCopy(out, e[2] || 0, e[1]);
  }
  return out;
}
// What you hold for a step when it's worth a note: any upgraded copy, or more copies than the step needs.
// Returns { total, max, label } (label like "+9, +2" or "2× base") or null.
function copyInfo(prof, who, x) {
  const all = []; let need = 0;
  for (const r of (x.reqs || [])) { for (const c of copiesFor(prof, who, r.names)) addCopy(all, c.lv, c.count); need += r.qty; }
  all.sort((a, b) => b.lv - a.lv);
  const total = all.reduce((a, c) => a + c.count, 0), max = all.length ? all[0].lv : 0;
  if (!total || (max === 0 && total <= need)) return null;
  return { total, max, label: all.map(c => (c.count > 1 ? c.count + '× ' : '') + (c.lv ? '+' + c.lv : 'base')).join(', ') };
}
const copyText = ci => ci.total === 1 ? '+' + ci.max + ' copy' : ci.total + ' copies (' + ci.label + ')';
// "Amygdalan Tendril: 2 copies (+9, +2)" for each of these steps that has something to note.
const copyList = (prof, who, xs) => xs.map(x => { const ci = copyInfo(prof, who, x); return ci ? x.t + ': ' + copyText(ci) : ''; }).filter(Boolean);
const copyNote = list => list.length ? ' Copies: ' + list.join('; ') + '.' + (list.some(s => /\+\d/.test(s)) ? ' Upgraded copies are stronger than the base item: if you need an un-upgraded one for a hand-in, you may want another.' : '') : '';
// Progress on a step: each part's count, whether all are met, and whether it's worth showing counts.
function stepState(prof, who, x) {
  const reqs = x.reqs || [];
  const parts = reqs.map(r => { const raw = haveCount(prof, who, r.names); return { label: r.label, qty: r.qty, have: Math.min(raw, r.qty), raw }; });
  const met = parts.length > 0 && parts.every(q => q.raw >= q.qty);
  const multi = parts.length > 1 || parts.some(q => q.qty > 1);
  return { parts, met, multi, any: parts.some(q => q.raw > 0) };
}
function stepById(prof, id) {
  for (const c of Q) for (const x of steps(c, prof)) if (x.id === id) return x;
  return null;
}
function mark(prof, id, how) {
  if (prof.done[id] || prof.dismiss[id]) return false;
  prof.done[id] = 1; prof.auto[id] = how; return true;
}
// Every earlier step (ids) that a step builds on, from deps.js, following the chain back to the start of the
// class's quest line. Fallback steps (deps.js "optional") aren't counted.
function earlierSteps(x, prof) {
  if (x.cu) return [];
  const seen = new Set(), out = [];
  const walk = key => { for (const k of afterOf(x.c, key, prof)) { if (seen.has(k)) continue; seen.add(k); out.push(x.c.k + ':' + k); walk(k); } };
  walk(x.id.slice(x.c.k.length + 1));
  return out;
}
// Check off every hit step whose parts are now all met. Returns [newly checked ids, partial progress notes,
// earlier steps checked off because of them]. Having an item means its earlier steps are behind you: you did
// them while the tracker wasn't watching, handed items in (so they're no longer in your bags), or skipped
// them some other way. That's done once per step (prof.pre), so an earlier step you untick stays unticked.
// Two steps in one class can want the very same item: the Monk's two Metal Pipes (one from Karnor's Castle, one from
// Chardok) are both just "Metal Pipe" in game. Copies in your bags can't be told apart, so those steps are only
// checked from bags/inventory once you hold one copy per step; a fresh drop is matched by where it was looted.
function twinGroup(prof, x) {
  if (x.cu || !x.reqs || x.reqs.length !== 1) return [x];
  const key = x.reqs[0].names.slice().sort().join('|'); if (!key) return [x];
  return steps(x.c, prof).filter(y => !y.cu && y.reqs && y.reqs.length === 1 && y.reqs[0].names.slice().sort().join('|') === key);
}
// A copy was just looted that several steps want. Pick the step it belongs to by the zone (and the mob) it came from.
function attributeTwin(prof, ev, twin) {
  const out = { ids: [], pre: [], note: '' };
  const xs = twin.map(t => stepById(prof, t.id)).filter(Boolean);
  const mob = zn(String(ev.from || '').replace(/'s corpse$/i, '').replace(/^(an?|the)\s+/i, ''));
  const scored = xs.map(x => [x, (cur.mapped && x.z === cur.mapped ? 2 : 0) + (mob.length > 3 && zn(x.src).includes(mob) ? 1 : 0)]);
  const best = Math.max(...scored.map(s => s[1])), top = scored.filter(s => s[1] === best);
  if (best === 0 || top.length !== 1) {
    out.note = ' Couldn\'t tell which "' + ev.item + '" step this is (looted in ' + (cur.zone || 'an unknown zone') + '): tick the right one yourself.';
    return out;
  }
  const x = top[0][0];
  delete prof.dismiss[x.id];
  if (mark(prof, x.id, 'loot')) {
    out.ids.push(x.id);
    prof.pre = prof.pre || {};
    if (!prof.pre[x.id]) { prof.pre[x.id] = 1; for (const pid of earlierSteps(x, prof)) if (mark(prof, pid, 'pre')) out.pre.push(pid); }
  }
  return out;
}
function checkHits(prof, who, h, how) {
  const ids = [], partial = [], pre = [];
  prof.pre = prof.pre || {};
  for (const hit of h) {
    const x = stepById(prof, hit.id); if (!x) continue;
    const tw = twinGroup(prof, x);
    if (tw.length > 1 && haveCount(prof, who, x.reqs[0].names) < tw.length * x.reqs[0].qty) continue; // can't tell the copies apart yet
    const st = stepState(prof, who, x);
    if (st.met) {
      if (prof.auto[x.id] === 'trade') prof.auto[x.id] = how; // a guess from a hand-in, now seen for real
      if (mark(prof, x.id, how)) ids.push(x.id);
      if (prof.done[x.id] && !prof.pre[x.id]) {
        prof.pre[x.id] = 1;
        for (const pid of earlierSteps(x, prof)) if (mark(prof, pid, 'pre')) pre.push(pid);
      }
    }
    else if (!prof.done[x.id]) partial.push(x.c.n + ': ' + x.t + ' (' + st.parts.map(q => (st.parts.length > 1 ? q.label + ' ' : '') + q.have + '/' + q.qty).join(', ') + ')');
  }
  return [ids, partial, pre];
}
const earlierNote = pre => pre.length ? ' · and ' + pre.length + ' earlier step' + (pre.length === 1 ? '' : 's') + ' they depend on' : '';
function onLoot(ev, scan) {
  const name = ev.char || S.active;
  const prof = profileFor(name);
  const who = profileKey(name);
  const n = norm(ev.item);
  const all = hits(prof, n).filter(x => stepById(prof, x.id)); // steps on a path you didn't pick don't count
  if (!all.length) { if (!ev.history) { otherLoot.unshift({ t: Date.now(), item: ev.item, from: ev.from, via: ev.via }); if (otherLoot.length > 40) otherLoot.length = 40; } return; }
  if (!S.opts.autoLoot) { if (!ev.history) addAct('loot', 'Looted ' + ev.item, 'Auto-check from loot is off', null); return; }
  // Steps that share this item with another step (two Metal Pipes) are matched by where it dropped; the rest as usual.
  const twin = all.filter(x => twinGroup(prof, stepById(prof, x.id)).length > 1), h = all.filter(x => !twin.includes(x));
  const cnt = Math.max(1, ev.count || 1);
  const ts = ev.ts || Date.now();
  if (scan) { // whole-log scan: record everything first, check steps once at the end
    scan.items++; scan.prof = prof; scan.who = who;
    addLoot(prof, n, cnt, ts, ev.plus);
    for (const x of h) scan.hit.set(x.id, x);
    for (const x of twin) scan.hit.set(x.id, x); // only counts if you hold one per step; old log lines don't say where they dropped
    return;
  }
  addLoot(prof, n, cnt, ts, ev.plus);
  for (const x of h) if (!ev.history) delete prof.dismiss[x.id]; // a fresh loot overrides an earlier "not this one"
  const [ids, partial, pre] = h.length ? checkHits(prof, who, h, 'loot') : [[], [], []];
  const tw = twin.length && !ev.history ? attributeTwin(prof, ev, twin) : { ids: [], pre: [], note: '' };
  ids.push(...tw.ids); pre.push(...tw.pre);
  const verb = ev.via === 'forage' ? 'Foraged ' : ev.via === 'given' ? 'Received ' : 'Looted ';
  const what = verb + (cnt > 1 ? cnt + ' ' : '') + ev.item + (ev.plus > 0 ? ' +' + ev.plus : '');
  // Copies you now hold of these steps' items (several at different levels, or an upgraded one). Without an
  // inventory file to measure from, at least say when this loot is an upgraded copy.
  const lvNote = (copyNote(copyList(prof, who, all.map(x => stepById(prof, x.id)).filter(Boolean))) || (ev.plus > 0 ? copyNote([ev.item + ': +' + ev.plus + ' copy']) : '')) + tw.note;
  if (ids.length || pre.length) {
    addAct('loot', what, 'Checked off ' + ids.map(stepLabel).join(' · ') + earlierNote(pre) + (who !== S.active ? ' (' + who + ')' : '') + '.' + lvNote, { prof: who, ids: ids.concat(pre) });
    toast('Epic item: ' + ev.item + (ev.plus > 0 ? ' +' + ev.plus + ' (upgraded copy)' : '') + ' ✓');
  } else if (partial.length) {
    addAct('loot', what, 'Still collecting: ' + partial.join(' · ') + '.' + lvNote, null);
    toast(partial[0].replace(/^[^:]+: /, ''));
  } else addAct('loot', what, (tw.note ? 'Not checked off.' : 'Already checked off for ' + all.map(x => x.c.n).join(', ') + '.') + lvNote, null);
}
function onInventory(ev) {
  const prof = profileFor(ev.char);
  const who = profileKey(ev.char);
  const counts = {};
  const copies = {};
  for (const i of ev.items) {
    const n = norm(i.name), c = Math.max(1, i.count || 1);
    counts[n] = (counts[n] || 0) + c;
    addCopy(copies[n] = copies[n] || [], plusOf(i.name), c);
  }
  held[ev.char.toLowerCase()] = counts;
  heldCopies[ev.char.toLowerCase()] = copies;
  const seenKey = ev.char.toLowerCase();
  const fresh = S.invSeen[seenKey] !== ev.mtime;
  S.invSeen[seenKey] = ev.mtime;
  // One-time cleanup: earlier versions ticked multi-item steps as soon as any one item turned up.
  if (!prof.qtyFixed) {
    prof.qtyFixed = 1;
    const undone = [];
    for (const id in prof.auto) {
      if (prof.auto[id] !== 'loot' && prof.auto[id] !== 'inv') continue; // only what the old versions could have ticked
      const x = stepById(prof, id); if (!x) continue;
      const st = stepState(prof, who, x);
      if (st.multi && !st.met) { delete prof.done[id]; delete prof.auto[id]; undone.push(x.c.n + ': ' + x.t + ' (' + st.parts.map(q => (st.parts.length > 1 ? q.label + ' ' : '') + q.have + '/' + q.qty).join(', ') + ')'); }
    }
    if (undone.length) addAct('fix', 'Unchecked ' + undone.length + ' step' + (undone.length === 1 ? '' : 's') + ' that need more items', undone.join(' · '), null);
  }
  if (!S.opts.autoInv) return;
  const hitMap = new Map();
  for (const n in counts) for (const x of hits(prof, n)) if (stepById(prof, x.id)) hitMap.set(x.id, x);
  const [ids, partial, pre] = checkHits(prof, who, [...hitMap.values()], 'inv');
  const found = hitMap.size, all = ids.concat(pre);
  const copyTxt = copyNote(copyList(prof, who, [...hitMap.values()].map(x => stepById(prof, x.id)).filter(Boolean)));
  if (fresh || all.length) addAct('inv', 'Read inventory for ' + who, found + ' epic step' + (found === 1 ? '' : 's') + ' with items in bags or bank' + (ids.length ? ', ' + ids.length + ' newly checked off' : '') + (pre.length ? (ids.length ? ' plus ' : ', ') + pre.length + ' earlier step' + (pre.length === 1 ? '' : 's') + ' they depend on' : '') + (partial.length ? '. Still collecting: ' + partial.join(' · ') : '') + (copyTxt ? '.' + copyTxt : ''), all.length ? { prof: who, ids: all } : null);
  if (all.length) toast(who + "'s inventory: " + all.length + ' epic step' + (all.length === 1 ? '' : 's') + ' checked off');
}
// ---------- achievements ----------
// <Name>_<server>-Achievements.txt says which class epics this character has already finished, maybe on another
// computer or while the tracker was off. A finished epic checks off every step of that class (the choices you made
// on the class page decide which steps exist). A lone "Obtain <weapon>" task checks off that weapon's step and the
// steps before it. Unlike the guesses above, this is the game telling us, so it applies to any class, starred or not.
const classByName = nm => Q.find(c => c.n.toLowerCase() === String(nm).trim().toLowerCase());
function onAchievements(ev) {
  if (!S.opts.autoAch) return;
  const prof = profileFor(ev.char), who = profileKey(ev.char);
  const whole = new Set(), tasks = [];
  const finish = nm => { const c = classByName(nm); if (c) whole.add(c.k); };
  for (const a of (ev.items || [])) {
    let m;
    if ((m = /^(.+?) Epic 1\.0$/i.exec(a.name))) {
      if (a.complete) finish(m[1]);
      else for (const t of (a.tasks || [])) { const o = t.complete && /^Obtain (?:the |an? )?(.+?)\.?$/i.exec(t.text); if (o) tasks.push([classByName(m[1]), o[1]]); }
    } else if ((m = /^Collections: (.+) Epic$/i.exec(a.name))) { if (a.complete) finish(m[1]); }
    else if (/^Collections: Class Epic Weapons$/i.test(a.name)) { for (const t of (a.tasks || [])) { const o = t.complete && /^Complete (.+) Epic$/i.exec(t.text); if (o) finish(o[1]); } }
  }
  const ids = [], parts = [];
  for (const k of whole) {
    let n = 0; for (const x of steps(BY[k], prof)) if (!x.cu && mark(prof, x.id, 'ach')) { ids.push(x.id); n++; }
    if (n) parts.push(BY[k].n + ' epic is complete: ' + n + ' step' + (n === 1 ? '' : 's') + ' checked off');
  }
  for (const [c, item] of tasks) {
    if (!c || whole.has(c.k)) continue;
    const x = steps(c, prof).find(y => !y.cu && y.names.includes(norm(item))); if (!x) continue;
    let n = 0; if (mark(prof, x.id, 'ach')) { ids.push(x.id); n++; }
    for (const pid of earlierSteps(x, prof)) if (mark(prof, pid, 'ach')) { ids.push(pid); n++; }
    if (n) parts.push(c.n + ': you already have ' + x.t + ' (' + n + ' step' + (n === 1 ? '' : 's') + ' checked off)');
  }
  if (!ids.length) return;
  addAct('ach', 'Read the achievements file for ' + who, parts.join(' · '), { prof: who, ids });
  toast(who + ': ' + ids.length + ' step' + (ids.length === 1 ? '' : 's') + ' checked off from your achievements');
}
// ---------- hand-ins ----------
// The log shows what you offered an NPC and that the trade completed, but never what the NPC gave back. So when
// what you handed over is exactly what a step asks for, we guess you now hold that step's item. It's tagged
// "turn-in" until an inventory file confirms it, and the Activity entry says to run /outputfile inventory.
const offers = {};                                   // charLower -> items offered since the last finished trade
const PSEUDO = /faction|spawned|delivered|handed in/i; // earlier steps that aren't items you hand over
function onOffer(ev) {
  const key = String(ev.char || S.active).toLowerCase(), list = offers[key] = offers[key] || [];
  const ts = ev.ts || Date.now();
  for (let i = list.length - 1; i >= 0; i--) if (ts - list[i].ts > 180000) list.splice(i, 1); // an old, forgotten trade window
  list.push({ n: norm(ev.item), name: ev.item, count: Math.max(1, ev.count || 1), npc: ev.npc || '', ts });
}
function onTradeCancel(ev) { delete offers[String(ev.char || S.active).toLowerCase()]; }
// Steps that the offered items complete. A step counts when the NPC is named in its text, everything offered is
// something that step builds on, and every item its text names (or, if it names none, every earlier item step) was offered.
function inferHandIns(prof, offered, npc) {
  const npcKey = zn(npc); if (npcKey.length < 4) return [];
  const countFor = names => offered.reduce((a, o) => a + (names.includes(o.n) ? o.count : 0), 0);
  const out = [];
  for (const c of (prof.tracked.length ? Q.filter(q => prof.tracked.includes(q.k)) : Q)) {
    const d = (window.EQ_DEPS || {})[c.k]; if (!d) continue;
    for (const x of steps(c, prof)) {
      if (x.cu || prof.done[x.id] || !zn(x.src).includes(npcKey)) continue;
      const pre = afterOf(c, x.id.slice(c.k.length + 1), prof).map(k => stepById(prof, c.k + ':' + k)).filter(p => p && p.reqs && p.reqs.length);
      if (!pre.length) continue;
      const known = new Set(pre.flatMap(p => p.names));
      if (!offered.every(o => known.has(o.n))) continue;
      const text = zn(x.src), named = pre.filter(p => text.includes(zn(p.t)));
      const required = named.length ? named : pre.filter(p => !PSEUDO.test(p.t));
      if (required.length && required.every(p => p.reqs.every(r => countFor(r.names) >= r.qty))) out.push(x);
    }
  }
  return out;
}
function onTrade(ev, scan) {
  const key = String(ev.char || S.active).toLowerCase();
  const npcKey = zn(ev.npc || '');
  const offered = (offers[key] || []).filter(o => !o.npc || zn(o.npc) === npcKey);
  delete offers[key];
  if (!offered.length || !S.opts.autoTrade) return;
  const prof = profileFor(ev.char || S.active), who = profileKey(ev.char || S.active);
  prof.pre = prof.pre || {};
  const ids = [], pre = [];
  for (const x of inferHandIns(prof, offered, ev.npc)) {
    if (!mark(prof, x.id, 'trade')) continue;
    ids.push(x.id);
    if (!prof.pre[x.id]) { prof.pre[x.id] = 1; for (const pid of earlierSteps(x, prof)) if (mark(prof, pid, 'pre')) pre.push(pid); }
  }
  if (!ids.length) return;
  const all = ids.concat(pre);
  if (scan) { scan.ids.push(...all); scan.trades += ids.length; return; }
  const gave = offered.map(o => (o.count > 1 ? o.count + ' ' : '') + o.name).join(', ');
  addAct('trade', 'Handed in ' + gave + ' to ' + ev.npc, 'Checked off ' + ids.map(stepLabel).join(' · ') + earlierNote(pre) + (who !== S.active ? ' (' + who + ')' : '') + '. Going by the turn-in you should have it now: run /outputfile inventory in game to make sure.', { prof: who, ids: all });
  toast('Turn-in: ' + stepLabel(ids[0]).replace(/^[^:]+: /, '') + ' ✓ (confirm with /outputfile inventory)');
}
function onZone(ev) {
  cur = { raw: ev.raw, zone: ev.zone, mapped: mapZone(ev.zone) };
  S.lastZone = cur;
  if (ev.initial) return;
  const n = cur.mapped ? zoneSteps(cur.mapped, !S.opts.hereAll).filter(x => !P().done[x.id]).length : 0;
  if (n) toast('Entered ' + cur.zone + ': ' + n + ' epic step' + (n === 1 ? '' : 's') + ' here');
  if (S.opts.follow) { if (tab !== 'here') showTab('here'); }
}
function onChar(ev) {
  if (!ev.char || !S.opts.followChar) return;
  const keys = Object.keys(S.profiles);
  // First real character: adopt whatever was set up under "Default".
  if (keys.length === 1 && keys[0] === 'Default' && !S.profiles[ev.char]) {
    S.profiles[ev.char] = S.profiles.Default; delete S.profiles.Default;
  }
  profileFor(ev.char);
  const k = profileKey(ev.char);
  if (S.active !== k) { S.active = k; sel = null; addAct('char', 'Now following ' + k, 'From ' + (ev.server ? 'server ' + ev.server : 'the active log'), null); }
}
let ready = false; const pending = [];
api.onEvents(batch => { if (!ready) { pending.push(batch); return; } handleBatch(batch); });
function handleBatch(batch) {
  let scan = null;
  if (batch.length && batch[0].history && ['loot', 'offer', 'trade', 'tradecancel'].includes(batch[0].type)) scan = { items: 0, ids: [], hit: new Map(), prof: null, who: '', trades: 0 };
  for (const ev of batch) {
    if (ev.type === 'char') onChar(ev);
    else if (ev.type === 'zone') { if (!ev.history) onZone(ev); }
    else if (ev.type === 'loot') onLoot(ev, scan);
    else if (ev.type === 'offer') onOffer(ev);
    else if (ev.type === 'trade') onTrade(ev, scan);
    else if (ev.type === 'tradecancel') onTradeCancel(ev);
    else if (ev.type === 'inventory') onInventory(ev);
    else if (ev.type === 'achievements') onAchievements(ev);
  }
  if (scan && scan.prof) {
    const r = checkHits(scan.prof, scan.who, [...scan.hit.values()], 'loot');
    scan.ids = scan.ids.concat(r[0], r[2]);
  }
  if (scan) {
    addAct('scan', 'Scanned the whole log', scan.items + ' epic loot line' + (scan.items === 1 ? '' : 's') + ' found, ' + scan.ids.length + ' step' + (scan.ids.length === 1 ? '' : 's') + ' newly checked off' + (scan.trades ? ' (' + scan.trades + ' guessed from items you handed to NPCs: confirm with /outputfile inventory)' : ''), scan.ids.length ? { prof: S.active, ids: scan.ids } : null);
    toast('Log scan done: ' + scan.ids.length + ' steps checked off');
  }
  save(); renderAll();
}
api.onStatus(st => { status = st || {}; if (st && st.zoneRaw && st.zoneRaw !== cur.raw) cur = { raw: st.zoneRaw, zone: st.zone, mapped: mapZone(st.zone) }; renderStrip(); if (tab === 'settings') renderSettings(); });

// ---------- rendering helpers ----------
function isHeld(x) {
  const inv = held[S.active.toLowerCase()];
  const need = twinGroup(P(), x).length; // two steps that want the same item: holding one copy doesn't say which step it's for
  return !!(inv && x.names && x.names.some(n => inv[n] >= need));
}
// "Pearlescent Fragment 2/4" style counts for steps that need several items or several of one.
function needLine(x) {
  if (!x.reqs || !x.reqs.length) return '';
  const st = stepState(P(), S.active, x);
  if (!st.multi) return '';
  return `<span class="need">${st.parts.map(q => `<span class="q${q.have >= q.qty ? ' ok' : ''}">${esc(q.label)} <b>${q.have}/${q.qty}</b></span>`).join('')}</span>`;
}
// Steps still waiting on an earlier step of the same class (from deps.js), by item name. Done steps never wait.
// Fallback steps (deps.js "optional") don't hold anything up.
function waitingOn(x, p) {
  if (p.done[x.id] || x.cu) return [];
  return afterOf(x.c, x.id.slice(x.c.k.length + 1), p).filter(k => !p.done[x.c.k + ':' + k]).map(k => STEP_NAME[x.c.k + ':' + k] || k);
}
// opts.lock: show steps that need an earlier step first in a different color, with what they're waiting on.
function stepRow(x, mode, opts) {
  const p = P(), d = !!p.done[x.id], k = Z2C[x.z] === 'Kunark', here = cur.mapped === x.z;
  const multi = !d && x.reqs && stepState(p, S.active, x).multi;
  const cp = x.reqs && x.reqs.length ? copyInfo(p, S.active, x) : null;
  const tags = (p.auto[x.id] === 'loot' ? '<span class="tag">looted</span>' : p.auto[x.id] === 'inv' ? '<span class="tag">from inventory</span>' : p.auto[x.id] === 'pre' ? '<span class="tag">earlier step</span>' : p.auto[x.id] === 'ach' ? '<span class="tag" title="Your achievements file says this epic is already complete.">epic done</span>' : p.auto[x.id] === 'trade' ? '<span class="tag" title="Guessed from handing items to the NPC. Run /outputfile inventory in game to confirm.">from turn-in</span>' : '') + (cp ? `<span class="tag${cp.max > 0 ? ' plus' : ''}" title="${esc(cp.total === 1 ? 'The copy you have is upgraded to +' + cp.max + ', stronger than the base item. If you need an un-upgraded one, you will want another.' : 'You hold ' + cp.total + ' copies: ' + cp.label + '.' + (cp.max > 0 ? ' Upgraded copies are stronger than the base item.' : ''))}">${esc(copyText(cp))}</span>` : '') + (!multi && isHeld(x) ? '<span class="tag held">in bags</span>' : '');
  const uid = 's_' + x.id + '_' + mode;
  // Say where the NPC / drop is in the text itself. By zone and Here already sit under a zone heading.
  const zoneNote = (mode === 'class' || mode === 'route') && x.z && x.z !== 'Crafted / Vendor' ? ' · in ' + esc(x.z) : '';
  let right = '';
  if (mode === 'class') right = (x.cu ? `<button class="del" data-del="${esc(x.id)}">Remove</button>` : '') + `<button class="zc${k ? ' k' : ''}${here ? ' here' : ''}" data-z="${esc(x.z)}">${esc(x.z)}</button>`;
  else right = `<span class="cl">${esc(x.c.n)}</span>`;
  const wait = opts && opts.lock ? waitingOn(x, p) : [];
  const waitLine = wait.length ? `<span class="wait">Needs first: ${esc(wait.slice(0, 2).join(', '))}${wait.length > 2 ? ' +' + (wait.length - 2) + ' more' : ''}</span>` : '';
  return `<div class="step${d ? ' done' : ''}${wait.length ? ' locked' : ''}"${wait.length ? ` title="Needs first: ${esc(wait.join(', '))}"` : ''}><input type="checkbox" id="${uid}" data-s="${esc(x.id)}" ${d ? 'checked' : ''}><label for="${uid}"><span class="it">${esc(x.t)}</span>${tags}<span class="src">${esc(x.src)}${zoneNote}</span>${waitLine}${d ? '' : needLine(x)}</label><span class="right">${right}</span>${tipsBlock(x, uid)}</div>`;
}
// ---------- tips (tips.js) ----------
// Each tip is [text, source]; source "ep" = the class's EQProgression guide, "wiki" = its EQL Wiki page,
// "discord" = the EQ Legends Discord server (no link), or a URL.
const TIPS = window.EQ_TIPS || {};
for (const k in TIPS) for (const id in TIPS[k]) if (!STEP_NAME[k + ':' + id]) console.warn('tips.js: unknown step', k + ':' + id);
const openTips = new Set(); // which Tips sections are open, so they stay open when the page redraws
function tipSource(src, c) {
  if (src === 'ep') return ['EQProgression', c.ep];
  if (src === 'wiki') return ['EQL Wiki', 'https://eqlwiki.com/' + c.u];
  if (src === 'discord') return ['EQ Legends Discord', null];
  const host = String(src).replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
  const name = /eqprogression/.test(host) ? 'EQProgression' : /eqlwiki/.test(host) ? 'EQL Wiki' : /reddit/.test(host) ? 'r/eqlegends' : host;
  return [name, src];
}
function tipsBlock(x, uid) {
  if (x.cu) return '';
  const list = (TIPS[x.c.k] || {})[x.id.slice(x.c.k.length + 1)];
  if (!list || !list.length) return '';
  const items = list.map(([t, src]) => { const [name, url] = tipSource(src, x.c); return `<li>${esc(t)} ${url ? `<button class="tsrc" data-url="${esc(url)}" title="${esc(url)}">${esc(name)} ↗</button>` : `<span class="tsrc plain">${esc(name)}</span>`}</li>`; }).join('');
  return `<details class="tips" data-tip="${esc(uid)}"${openTips.has(uid) ? ' open' : ''}><summary>Tips (${list.length})</summary><ul>${items}</ul></details>`;
}
document.addEventListener('toggle', e => { const d = e.target; if (d.dataset && d.dataset.tip) { if (d.open) openTips.add(d.dataset.tip); else openTips.delete(d.dataset.tip); } }, true);
function zoneSteps(z, trackedOnly) {
  const out = [];
  for (const c of (trackedOnly ? activeClasses() : Q)) for (const x of steps(c)) if (x.z === z) out.push(x);
  return out;
}
const fmtTime = t => { const d = new Date(t), now = new Date(); const tm = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); return d.toDateString() === now.toDateString() ? tm : d.toLocaleDateString([], { month: 'short', day: 'numeric' }) + ' ' + tm; };
const base = p => String(p || '').split(/[\\/]/).pop();

// ---------- header ----------
function renderStrip() {
  const cs = $('charSel');
  cs.innerHTML = Object.keys(S.profiles).sort().map(k => `<option ${k === S.active ? 'selected' : ''}>${esc(k)}</option>`).join('');
  let d = 0, t = 0; for (const c of activeClasses()) { const p = prog(c); d += p[0]; t += p[1]; }
  $('totPct').textContent = (t ? Math.round(d / t * 100) : 0) + '%';
  $('totTxt').textContent = d + '/' + t + ' steps · ' + (P().tracked.length ? P().tracked.map(k => BY[k].n).join(', ') : 'no class starred');
  $('zoneTxt').textContent = cur.raw ? 'Zone: ' + cur.zone : 'Zone unknown';
  const ld = $('logDot');
  if (status.error) { ld.className = 'dot ' + (status.gameDir ? 'warn' : 'bad'); $('logTxt').textContent = status.error; }
  else if (status.logFile) { ld.className = 'dot ok'; $('logTxt').textContent = 'Reading ' + base(status.logFile); }
  else { ld.className = 'dot'; $('logTxt').textContent = 'Looking for your log…'; }
  const inv = (status.inventories || {})[S.active.toLowerCase()];
  $('invDot').className = 'dot ' + (inv ? 'ok' : '');
  $('invTxt').textContent = inv ? 'Inventory: ' + inv.count + ' items · ' + fmtTime(inv.mtime) : 'No inventory file for ' + S.active;
  const b = $('actBadge'); b.hidden = !unread; b.textContent = unread;
  const up = $('updPill'); up.hidden = !status.updateReady; if (status.updateReady) up.textContent = 'Version ' + status.updateReady + ' is ready: restart to install';
}

// ---------- Here ----------
function renderHere() {
  const v = $('v-here');
  if (!cur.raw) {
    v.innerHTML = `<div class="card"><h2 style="font-size:26px">Waiting for your log</h2><p class="hint" style="font-size:15px">Type <code>/log on</code> in game, then zone once. When the log shows you entering a zone, this page will list every epic item, mob and NPC to look for there.</p><div class="tools"><button class="btn" data-tab-go="settings">Check the game folder</button><button class="btn" data-tab-go="zone">Browse all zones</button></div></div>`;
    return;
  }
  const z = cur.mapped;
  const list = z ? zoneSteps(z, !S.opts.hereAll) : [];
  const left = list.filter(x => !P().done[x.id]), finished = list.filter(x => P().done[x.id]);
  // One card per class. Steps still to do come first; ones you've already done sit in their own section below them.
  const classCards = (xs, doneNote) => { const g = {}; for (const x of xs) (g[x.c.n] = g[x.c.n] || []).push(x); return Object.keys(g).map(n => `<div class="card cls-group"><h3>${esc(n)} <span style="font:600 13px 'Source Sans 3';color:var(--mute)">${g[n].length} ${doneNote}</span></h3>${g[n].map(x => stepRow(x, 'zone', { lock: true })).join('')}</div>`).join(''); };
  const other = z && !S.opts.hereAll && P().tracked.length ? zoneSteps(z, false).filter(x => !P().tracked.includes(x.c.k) && !P().done[x.id]).length : 0;
  v.innerHTML = `<div class="here-hd"><div><h2>${esc(cur.zone)}</h2><div class="sub">${z ? esc(Z2C[z]) + (z !== cur.zone ? ' · listed as ' + esc(z) : '') : 'No epic steps take place here'}${cur.raw !== cur.zone ? ' · ' + esc(cur.raw) : ''}</div></div>${z ? `<div class="bignum">${left.length}<span>still needed here</span></div>` : ''}</div>
  <div class="row" style="margin-bottom:12px"><label class="chk"><input type="checkbox" id="hereAll" ${S.opts.hereAll ? 'checked' : ''}> Show all classes</label><label class="chk"><input type="checkbox" id="followZ" ${S.opts.follow ? 'checked' : ''}> Jump here when I zone</label></div>
  ${!list.length ? `<div class="card"><p class="empty">${z ? 'Nothing for ' + (S.opts.hereAll || !P().tracked.length ? 'any class' : 'your starred classes') + ' in this zone.' + (other ? ' Other classes have ' + other + ' step' + (other === 1 ? '' : 's') + ' here.' : '') : 'None of the 16 epic quests send you to ' + esc(cur.zone) + '. Zone into one of the listed zones, or browse the By zone tab.'}</p></div>` :
  classCards(left, 'left') + (finished.length ? `<h3 class="donehd">Already done here (${finished.length})</h3>` + classCards(finished, 'done') : '')}
  ${list.some(x => waitingOn(x, P()).length) ? '<p class="hint"><span style="color:var(--lock);font-weight:700">Gold</span> items need an earlier step of the same quest first. Hover one to see everything it\'s waiting on.</p>' : ''}
  ${other ? `<p class="hint">${other} more step${other === 1 ? '' : 's'} here for classes you haven't starred.</p>` : ''}`;
}

// ---------- By class ----------
function renderTiles() {
  $('tiles').innerHTML = Q.map(c => { const [d, t] = prog(c); const tr = P().tracked.includes(c.k); return `<div class="tile" role="button" tabindex="0" data-c="${c.k}" aria-pressed="${sel === c.k}"><button class="star" data-star="${c.k}" aria-pressed="${tr}" aria-label="Star ${esc(c.n)}">${tr ? '★' : '☆'}</button><h3>${esc(c.n)}</h3><small title="${esc(c.w)}">${esc(c.w)}</small><div class="prow"><div class="bar"><i style="width:${t ? d / t * 100 : 0}%"></i></div><span class="pc">${d} / ${t}${d === t && t ? ' · done' : ''}</span></div></div>`; }).join('');
}
// Guide links: EQProgression is the primary source; the EQL Wiki page is shown smaller underneath.
function guideLinks(c) {
  const wikiLabel = c.k === 'beastlord' ? 'EQL Wiki zone checklist (no Beastlord page)' : 'EQL Wiki page';
  const parts = (c.ep2 || []).map(p => `<button class="lnk" data-url="${esc(p[1])}">${esc(p[0])}</button>`).join('<span class="dotsep">·</span>');
  return `<div class="guides"><button class="btn pri" data-url="${esc(c.ep)}">EQProgression guide ↗</button>${parts ? `<div class="parts">Parts: ${parts}</div>` : ''}<button class="lnk small" data-url="https://eqlwiki.com/${esc(c.u)}">${wikiLabel} ↗</button></div>`;
}
function diffBox(c) {
  if (!c.diff || !c.diff.length) return '';
  return `<details class="diff" open><summary>Where EQProgression and the EQL Wiki differ (${c.diff.length})</summary><ul>${c.diff.map(d => `<li>${esc(d)}</li>`).join('')}</ul><p class="hint" style="margin:4px 0 0">The checklist below follows EQProgression.</p></details>`;
}
// A section of a class's checklist ("Page 24 Top") folds itself away once every step in it is done. Folded or not,
// the player can flip it; secOpen remembers what they chose (keyed class|section) so a redraw doesn't undo it.
const secOpen = {};
document.addEventListener('click', e => {
  const s = e.target.closest && e.target.closest('details.sec > summary'); if (!s) return;
  const d = s.parentElement; secOpen[d.dataset.sec] = !d.open; // the click is about to toggle it
});
// The story of the epic (story.js), folded away at the bottom of the class page. Our own summary of the chain;
// the NPCs' exact words stay in the guides, which we link to.
function storyBox(c) {
  const s = (window.EQ_STORY || {})[c.k]; if (!s) return '';
  const key = c.k + '|#story';
  return `<details class="sec story" data-sec="${esc(key)}"${secOpen[key] ? ' open' : ''}><summary><h3><span class="nm">The story of the ${esc(c.w)}</span></h3></summary>
  <p class="lead">${esc(s.summary)}</p>${s.chapters.map(ch => `<h4>${esc(ch[0])}</h4><p>${esc(ch[1])}</p>`).join('')}
  <p class="hint">Retold from the conversations on Allakhazam, in our own words. For every NPC's exact lines, read <button class="lnk" data-url="${esc(s.az)}">the Allakhazam quest page ↗</button>.</p></details>`;
}
// The either/or choices for this class (deps.js "paths"), shown above the checklist.
function pathBox(c) {
  const ps = pathsOf(c); if (!ps.length) return '';
  const p = P();
  return `<div class="paths">${ps.map(pt => { const on = chosenOption(p, c, pt); return `<div class="path"><div class="pt">${esc(pt.title)}: pick how you'll get it</div><div class="seg">${pt.options.map(o => `<button class="segb${o === on ? ' on' : ''}" data-path="${esc(c.k + ':' + pt.id)}" data-opt="${esc(o.key)}">${esc(o.label)}</button>`).join('')}</div><p class="hint">${esc(on.note)} The steps for the other choice are hidden.</p></div>`; }).join('')}</div>`;
}
function renderDetail() {
  const c = BY[sel]; if (!c) { $('detail').innerHTML = ''; return; }
  const all = steps(c), secs = [];
  for (const x of all) { let g = secs.find(s => s[0] === x.sec); if (!g) secs.push(g = [x.sec, []]); g[1].push(x); }
  const p = P();
  // The guide's order isn't always the order you can do things in (a crafted robe is listed after the quest that
  // needs it), so put what a step needs ahead of it: first inside each section, then whole sections.
  const stepKey = x => x.id.slice(c.k.length + 1);
  const needs = x => afterOf(c, stepKey(x), p);
  const stableSort = (list, deps) => {           // guide order, but whatever an item needs is pulled in just before it
    const out = [], seen = new Set();
    const visit = a => { if (seen.has(a)) return; seen.add(a); deps(a).forEach(b => { if (list.includes(b)) visit(b); }); out.push(a); };
    list.forEach(visit);                         // a loop just keeps the guide's order for the looping part
    return out;
  };
  secs.forEach(g => { const byKey = {}; g[1].forEach(x => byKey[stepKey(x)] = x); g[1] = stableSort(g[1], x => needs(x).map(k => byKey[k]).filter(Boolean)); });
  const secOf = {}; secs.forEach(g => g[1].forEach(x => secOf[stepKey(x)] = g));
  const sorted = stableSort(secs, g => [].concat(...g[1].map(x => needs(x).map(k => secOf[k]).filter(s => s && s !== g))));
  secs.splice(0, secs.length, ...sorted);
  $('detail').innerHTML = `<div class="det" id="det"><div class="dh"><div><h2>${esc(c.n)}</h2><div class="wpn">${esc(c.w)}</div></div>${guideLinks(c)}</div>
  <div class="meta"><div><span>Starts with</span>${esc(c.st)}</div><div><span>Final turn-in</span>${esc(c.fin)}</div><div><span>Progress (${esc(S.active)})</span>${prog(c)[0]} of ${all.length} steps</div></div>
  ${c.note ? `<p class="wnote">${esc(c.note)}</p>` : ''}
  ${diffBox(c)}
  ${pathBox(c)}
  ${secs.map(g => { const d = g[1].filter(x => p.done[x.id]).length, full = d === g[1].length, key = c.k + '|' + g[0], open = key in secOpen ? secOpen[key] : !full; return `<details class="sec${full ? ' alldone' : ''}" data-sec="${esc(key)}"${open ? ' open' : ''}><summary><h3><span class="nm">${esc(g[0])}</span><em>${full ? '✓ ' : ''}${d}/${g[1].length}</em></h3></summary>${g[1].map(x => stepRow(x, 'class')).join('')}</details>`; }).join('')}
  <span class="lbl">Add a step (for Rulers of Kunark changes you find)</span>
  <form class="add" id="addF"><input type="text" id="aT" placeholder="Item name, exactly as in game" required><input type="text" id="aS" placeholder="NPC / mob / how"><select class="f" id="aZ">${Object.keys(CONT).map(cn => `<optgroup label="${cn}">${CONT[cn].map(z => `<option${z === cur.mapped ? ' selected' : ''}>${esc(z)}</option>`).join('')}</optgroup>`).join('')}</select><button class="btn pri">Add step</button></form>
  <label class="lbl" for="nt">Notes for ${esc(c.n)}</label><textarea id="nt" placeholder="Camp times, who has which drop, changes you've noticed…">${esc(p.notes[c.k] || '')}</textarea>
  <div class="tools"><button class="btn" id="star2">${p.tracked.includes(c.k) ? '★ Starred' : '☆ Star this class'}</button><button class="btn warn" id="rst">Reset ${esc(c.n)} progress</button></div>${storyBox(c)}</div>`;
}

// ---------- By zone ----------
function renderZones() {
  const q = $('q').value.trim().toLowerCase(), hide = $('fHide').checked, ko = $('fK').checked, tr = $('fTr').checked;
  const map = {};
  for (const c of (tr ? activeClasses() : Q)) for (const x of steps(c)) {
    if (hide && P().done[x.id]) continue;
    if (ko && Z2C[x.z] !== 'Kunark') continue;
    if (q && !(x.t + ' ' + x.src + ' ' + x.z + ' ' + x.c.n).toLowerCase().includes(q)) continue;
    (map[x.z] = map[x.z] || []).push(x);
  }
  // Within a zone, steps still to do come first and finished ones sit in a section below them.
  const todo = z => map[z].filter(x => !P().done[x.id]), fin = z => map[z].filter(x => P().done[x.id]);
  let h = '';
  for (const cn of Object.keys(CONT)) {
    const zs = CONT[cn].filter(z => map[z]).sort((a, b) => (b === cur.mapped) - (a === cur.mapped) || todo(b).length - todo(a).length);
    if (!zs.length) continue;
    h += `<div class="cont"><h2>${cn}</h2><div class="zones">${zs.map(z => { const t = todo(z), f = fin(z); return `<div class="zone${z === cur.mapped ? ' cur' : ''}" data-zone="${esc(z)}"><h3>${esc(z)}${z === cur.mapped ? ' · you are here' : ''}<em>${t.length} to find${f.length ? ' · ' + f.length + ' done' : ''}</em></h3>${t.map(x => stepRow(x, 'zone', { lock: true })).join('')}${f.length ? `<div class="donehd">Done (${f.length})</div>` + f.map(x => stepRow(x, 'zone', { lock: true })).join('') : ''}</div>`; }).join('')}</div></div>`;
  }
  $('zoneOut').innerHTML = h || '<p class="empty">Nothing left to find with these filters.</p>';
}

// ---------- Route ----------
// Plans a zone-by-zone path through every step of the starred classes (all 16 with none starred).
// Step order comes from deps.js. By default the plan covers the whole quest line, so it stays put as you check
// steps off; finished stops are shown as done. "Re-plan from where I am" saves a snapshot (profile.routeFrom:
// the zone you're in and the steps done at that moment) and plans only what was left then, starting in that zone.
// It's a snapshot, not live, so stop numbers don't shift while you play.
const DEPS = window.EQ_DEPS || {};
const ANY = 'Crafted / Vendor';
function routeSteps(classes) {
  const out = [];
  for (const c of classes) {
    const d = DEPS[c.k] || { after: {}, optional: [] };
    const opt = new Set(d.optional.map(s => c.k + ':' + s));
    for (const x of steps(c)) {
      const key = x.id.slice(c.k.length + 1);
      out.push(Object.assign({}, x, { pre: afterOf(c, key, P()).map(s => c.k + ':' + s), opt: opt.has(x.id) }));
    }
  }
  return out;
}
function planRoute(list, W, from) {
  const todo = list.filter(x => !x.opt), byId = {}, byZone = {}, kids = {}, tails = {};
  for (const x of todo) { byId[x.id] = x; (byZone[x.z] = byZone[x.z] || []).push(x); }
  for (const x of todo) for (const p of x.pre) (kids[p] = kids[p] || []).push(x.id);
  // How many steps still hang off this one in the longest chain after it. Starting long chains early avoids a tail of one-step trips.
  const tail = id => tails[id] !== undefined ? tails[id] : (tails[id] = Math.max(0, ...(kids[id] || []).map(k => 1 + tail(k))));
  const done = new Set(from ? todo.filter(x => from.done[x.id]).map(x => x.id) : []);
  const before = done.size;
  const ready = (x, d) => !d.has(x.id) && x.pre.every(p => d.has(p) || !byId[p]);
  // Everything you can do in zone z (plus combines/vendor buys anywhere), repeating as each step unlocks the next.
  function clear(z, d) {
    const got = [], pool = (byZone[z] || []).concat(z === ANY ? [] : byZone[ANY] || []);
    for (let more = true; more;) {
      more = false;
      for (const x of pool) if (ready(x, d)) { d.add(x.id); got.push(x); more = true; }
    }
    return got;
  }
  const stops = [], prep = clear(ANY, done).filter(x => x.z === ANY);
  let cont = from && from.zone ? Z2C[from.zone] : null;
  for (;;) {
    const zones = Object.keys(byZone).filter(z => z !== ANY && byZone[z].some(x => ready(x, done)));
    if (!zones.length) break;
    let best = null;
    // Re-planning: if there's something to do in the zone you're standing in, that's stop 1.
    if (!stops.length && from && zones.includes(from.zone)) best = { z: from.zone };
    if (!best) for (const z of zones) {
      const d = new Set(done), got = clear(z, d), gain = got.filter(x => x.z === z).length;
      let unlock = 0;
      for (const x of todo) if (x.z !== z && x.z !== ANY && !done.has(x.id) && ready(x, d) && !ready(x, done)) unlock++;
      const leftover = byZone[z].some(x => !d.has(x.id));
      // More steps here is better; opening up steps elsewhere helps; staying on the same continent saves travel;
      // a zone you'd have to come back to anyway is better left until more of it is open; starting long chains early helps.
      const score = gain + W.unlock * unlock + (Z2C[z] === cont ? W.cont : 0) - (leftover ? W.revisit : 0) + W.chain * Math.max(0, ...got.map(x => tail(x.id)));
      if (!best || score > best.score || (score === best.score && gain > best.gain)) best = { z, score, gain };
    }
    const got = clear(best.z, done);
    stops.push({ z: best.z, here: got.filter(x => x.z === best.z), any: got.filter(x => x.z === ANY) });
    cont = Z2C[best.z];
  }
  const visits = {};
  for (const s of stops) s.visit = visits[s.z] = (visits[s.z] || 0) + 1;
  for (const s of stops) s.visits = visits[s.z];
  let hops = 0; for (let i = 1; i < stops.length; i++) if (Z2C[stops[i].z] !== Z2C[stops[i - 1].z]) hops++;
  return { before, hops, prep, stops, stuck: todo.filter(x => !done.has(x.id)), optional: list.filter(x => x.opt), zones: Object.keys(visits).length };
}
// Catch typos in deps.js (or a step renamed in data.js without updating deps.js).
for (const c of Q) {
  const d = DEPS[c.k]; if (!d) { console.warn('deps.js: no entry for ' + c.k); continue; }
  const ids = new Set(steps(c, blankProfile()).map(x => x.id.slice(c.k.length + 1)));
  for (const k in d.after) for (const id of [k, ...d.after[k]]) if (!ids.has(id)) console.warn('deps.js: unknown step ' + c.k + ':' + id);
  for (const id of d.optional) if (!ids.has(id)) console.warn('deps.js: unknown step ' + c.k + ':' + id);
}
const ROUTE_WEIGHTS = [
  { unlock: 0.5, cont: 1.5, revisit: 1, chain: 0 },
  { unlock: 0.5, cont: 1.5, revisit: 1, chain: 0.3 },
  { unlock: 0.5, cont: 1.5, revisit: 2, chain: 0.5 },
  { unlock: 0.5, cont: 3, revisit: 1, chain: 0.5 },
];
let routeCache = { key: '', plan: null };
function currentRoute() {
  const cls = activeClasses();
  const from = P().routeFrom || null;
  const key = S.active + '|' + (from ? from.t : '') + '|' + cls.map(c => c.k + (P().custom[c.k] || []).length).join(',');
  if (routeCache.key !== key) {
    // The planner is greedy, so no single weighting wins for every mix of classes. Try a few and keep the
    // route with the fewest stops, then the fewest continent changes.
    const list = routeSteps(cls);
    const plans = ROUTE_WEIGHTS.map(W => planRoute(list, W, from));
    const cost = r => r.stops.length + 0.3 * r.hops;
    routeCache = { key, plan: plans.reduce((a, b) => cost(b) < cost(a) ? b : a) };
  }
  return routeCache.plan;
}
const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
function renderRoute() {
  const r = currentRoute(), p = P(), cls = activeClasses(), hide = !!S.opts.routeHide;
  const isDone = s => s.here.concat(s.any).every(x => p.done[x.id]);
  const next = r.stops.findIndex(s => !isDone(s));
  const total = r.stops.reduce((n, s) => n + s.here.length + s.any.length, 0) + r.prep.length;
  const left = r.stops.filter(s => !isDone(s)).length;
  const anyList = (xs, label) => xs.length ? `<div class="rany"><span>${label}</span>${xs.map(x => stepRow(x, 'route')).join('')}</div>` : '';
  const stopCard = (s, i) => {
    const d = isDone(s), here = s.z === cur.mapped, open = s.here.filter(x => !p.done[x.id]).length;
    return `<div class="rstop${d ? ' done' : ''}${i === next ? ' next' : ''}${here ? ' cur' : ''}" id="rs${i}"><h3><b>${i + 1}</b><span class="rz"><button class="zl" data-z="${esc(s.z)}">${esc(s.z)}</button><small>${esc(Z2C[s.z] || '')}${s.visits > 1 ? ' · ' + ord(s.visit) + ' of ' + s.visits + ' visits' : ''}${here ? ' · you are here' : ''}${i === next ? ' · next stop' : ''}</small></span><em>${d ? 'done' : open + ' of ' + s.here.length + ' left'}</em></h3>
    ${d && hide ? '' : s.here.map(x => stepRow(x, 'route')).join('') + anyList(s.any, 'Then, anywhere (combine, craft or buy):')}</div>`;
  };
  $('v-route').innerHTML = `<div class="card rhd"><div><h2>Route for ${cls.length === Q.length ? 'all 16 classes' : esc(cls.map(c => c.n).join(', '))}</h2>
    <p class="hint">${r.stops.length} stops across ${r.zones} zones, ${total} steps. ${left ? left + ' stop' + (left === 1 ? '' : 's') + ' still to go.' : 'Every stop is done.'} ${p.tracked.length ? '' : '★ Star your classes on the By class tab to plan just for them.'}</p>
    ${p.routeFrom ? `<p class="hint rfrom">Re-planned ${p.routeFrom.zone ? 'from ' + esc(p.routeFrom.zone) + ' ' : ''}(${esc(fmtTime(p.routeFrom.t))}). ${r.before} step${r.before === 1 ? '' : 's'} you had already done ${r.before === 1 ? 'is' : 'are'} left out.</p>` : ''}
    <p class="hint">Each stop lists everything you can do in that zone once the stops before it are done, including turn-ins that unlock the next part of a quest. Stops are ordered to get the most done per zone, stay on one continent when that costs nothing, and save zones you'd have to revisit until more of them is open. Kill and drop steps can be done earlier than shown.</p></div>
    <div class="tools" style="margin-top:0">${next >= 0 ? `<button class="btn pri" id="rNext">Jump to stop ${next + 1}</button>` : ''}<button class="btn" id="rFrom" title="Plan only what's left, starting in the zone you're in">Re-plan from where I am</button>${p.routeFrom ? '<button class="btn" id="rFull">Show the full plan</button>' : ''}<label class="chk"><input type="checkbox" data-opt="routeHide" ${hide ? 'checked' : ''}> Collapse finished stops</label></div></div>
    ${anyList(r.prep, 'Before you set out (buy or craft anywhere):') ? `<div class="rstop">${anyList(r.prep, 'Before you set out (buy or craft anywhere):')}</div>` : ''}
    ${r.stops.map(stopCard).join('')}
    ${r.stuck.length ? `<div class="card"><h3>Couldn't place</h3><p class="hint">These steps wait on something that isn't in the route.</p>${r.stuck.map(x => stepRow(x, 'route')).join('')}</div>` : ''}
    ${r.optional.length ? `<details class="card ropt"><summary>Optional and fallback steps, not in the route (${r.optional.length})</summary>${r.optional.map(x => stepRow(x, 'route')).join('')}</details>` : ''}`;
}

// ---------- Activity ----------
function renderActivity() {
  const a = S.activity;
  $('v-activity').innerHTML = `<div class="card"><h3>What the tracker has picked up</h3>${a.length ? `<ul class="feed">${a.map((e, i) => `<li><time>${esc(fmtTime(e.t))}</time><div class="what"><b>${esc(e.text)}</b><small>${esc(e.sub)}</small></div>${e.undo && e.undo.ids.length ? `<button class="btn" data-undo="${i}">Undo</button>` : '<span></span>'}</li>`).join('')}</ul>` : '<p class="empty">Nothing yet. Loot an epic item, forage one, or run <code>/outputfile inventory</code> in game.</p>'}</div>
  <div class="card"><h3>Other loot seen this session</h3><p class="hint">Items from your log that aren't on any epic list. If an epic item shows up here, its in-game name differs from the list: add it as a step on that class with the exact name.</p>${otherLoot.length ? `<ul class="feed">${otherLoot.map(o => `<li><time>${esc(fmtTime(o.t))}</time><div class="what"><b>${esc(o.item)}</b><small>${esc(o.via)}${o.from ? ' from ' + esc(o.from) : ''}</small></div><span></span></li>`).join('')}</ul>` : '<p class="empty" style="padding:12px 0">None yet.</p>'}</div>`;
}

// ---------- Settings ----------
function renderSettings() {
  const st = status, o = S.opts;
  const invs = Object.values(st.inventories || {});
  $('v-settings').innerHTML = `<div class="set">
  <div class="card"><h3>EverQuest Legends folder</h3><div class="row"><div class="path">${esc(st.gameDir || 'Not found yet')}</div></div>
  <p class="hint">${st.logsDir ? 'Logs: ' + esc(st.logsDir) : 'Pick the folder you installed EverQuest Legends to (the one with a Logs folder inside), or the Logs folder itself.'}</p>
  <div class="tools"><button class="btn pri" id="pick">Choose folder…</button><button class="btn" id="auto">Auto-detect</button>${st.gameDir ? '<button class="btn" id="openDir">Open in Explorer</button>' : ''}</div></div>
  <div class="card"><h3>Log file</h3><p>${st.logFile ? 'Following <code>' + esc(base(st.logFile)) + '</code>' + (st.char ? ' for <b>' + esc(st.char) + '</b>' : '') : esc(st.error || 'No log yet')}</p>
  <p class="hint">The tracker follows whichever character's log was written most recently. Loot from before the tracker was running isn't counted until you scan.</p>
  <div class="tools"><button class="btn" id="scan" ${st.logFile ? '' : 'disabled'}>Scan this whole log for past epic loot</button></div></div>
  <div class="card"><h3>Inventory files</h3>${invs.length ? invs.map(i => `<p><b>${esc(i.char)}</b>: ${i.count} items · <code>${esc(base(i.file))}</code> · ${esc(fmtTime(i.mtime))}</p>`).join('') : '<p class="hint">None found. In game, type <code>/outputfile inventory</code>. It writes <code>Name-Inventory.txt</code> to your game folder, and the tracker reads it within a few seconds.</p>'}
  <div class="tools"><button class="btn" id="rescan">Re-read inventory files</button></div></div>
  <div class="card"><h3>Behaviour</h3>
  <label class="chk"><input type="checkbox" data-opt="follow" ${o.follow ? 'checked' : ''}> Jump to the Here page when I change zones</label>
  <label class="chk"><input type="checkbox" data-opt="followChar" ${o.followChar ? 'checked' : ''}> Switch character when I log in on another one</label>
  <label class="chk"><input type="checkbox" data-opt="autoLoot" ${o.autoLoot ? 'checked' : ''}> Check off steps when I loot, forage or am given an epic item</label>
  <label class="chk"><input type="checkbox" data-opt="autoInv" ${o.autoInv ? 'checked' : ''}> Check off steps for epic items in my inventory files</label>
  <label class="chk"><input type="checkbox" data-opt="autoAch" ${o.autoAch ? 'checked' : ''}> Check off finished epics from the game's achievements file</label>
  <label class="chk"><input type="checkbox" data-opt="autoTrade" ${o.autoTrade ? 'checked' : ''}> Check off steps when I hand items to an NPC (a good guess: confirm with an inventory file)</label>
  <label class="chk"><input type="checkbox" data-opt="onTop" ${o.onTop ? 'checked' : ''}> Keep this window on top of the game</label>
  <label class="chk"><input type="checkbox" data-opt="light" ${o.light ? 'checked' : ''}> Light theme</label>
  <p class="hint">Auto-checking only touches the classes you've starred for that character (or every class if none are starred). If you untick something the tracker ticked, it won't tick it again from the same inventory.</p></div>
  <div class="card"><h3>Characters</h3><p class="hint">Each character keeps its own progress, stars and notes.</p>
  <form class="add" id="newChar"><input type="text" id="ncName" placeholder="Character name" required><button class="btn">Add character</button></form>
  <div class="tools">${Object.keys(S.profiles).length > 1 ? `<button class="btn warn" id="delChar">Delete ${esc(S.active)}</button>` : ''}</div></div>
  <div class="card"><h3>Backup</h3><p class="hint">Your progress is saved automatically on this PC. Copy it to move it to another PC.</p>
  <div class="tools"><button class="btn" id="exp">Copy backup to clipboard</button></div>
  <textarea id="impTxt" placeholder="Paste a backup here to restore it" style="margin-top:10px"></textarea><div class="tools"><button class="btn" id="imp">Restore from pasted backup</button></div></div>
  <div class="card"><h3>About</h3><p>EQL Epic Tracker ${esc(st.version || '')}${st.updateReady ? ' · version ' + esc(st.updateReady) + ' downloaded, restart to install' : ''}</p><p class="hint">Updates download automatically from GitHub when the app starts and every few hours while it's open. If something isn't working, the app log helps track it down.</p><div class="tools">${st.updateReady ? '<button class="btn pri" id="updPill2">Restart to install ' + esc(st.updateReady) + '</button>' : '<button class="btn" id="chkUpd">Check for updates</button>'}<button class="btn" id="appLog">Open the app log</button></div></div>
  <p class="hint">Quest data follows the EQProgression 1.0 epic guides, checked step by step on Dec 9 2026. Each class links its EQL Wiki page and lists where the two differ.${window.EQ_REDDIT_CHECKED ? ' Player tips from r/eqlegends last gathered on ' + esc(window.EQ_REDDIT_CHECKED) + '.' : ''} Not affiliated with Daybreak, Game Jawn or EQProgression.</p></div>`;
}

function renderAll() {
  document.documentElement.classList.toggle('light', !!S.opts.light);
  renderStrip();
  if (tab === 'here') renderHere();
  else if (tab === 'class') { renderTiles(); renderDetail(); }
  else if (tab === 'zone') renderZones();
  else if (tab === 'route') renderRoute();
  else if (tab === 'activity') renderActivity();
  else if (tab === 'settings') renderSettings();
}
function showTab(t, zone) {
  tab = t;
  for (const b of document.querySelectorAll('[data-tab]')) b.setAttribute('aria-selected', b.dataset.tab === t);
  for (const v of document.querySelectorAll('.view')) v.hidden = v.id !== 'v-' + t;
  if (t === 'activity') unread = 0;
  renderAll();
  $('main').scrollTop = 0;
  if (zone) {
    const el = [...document.querySelectorAll('.zone')].find(e => e.dataset.zone === zone);
    if (el) el.scrollIntoView({ block: 'start' });
  }
}

// ---------- interactions ----------
// Scroll the class detail into view just below the pinned class tiles (not hidden behind them).
function scrollToDetail() {
  const m = $('main'), d = $('det'), tiles = $('tiles');
  m.scrollTop += d.getBoundingClientRect().top - tiles.getBoundingClientRect().bottom - 10;
}
function toggleStar(k) { const p = P(); p.tracked = p.tracked.includes(k) ? p.tracked.filter(x => x !== k) : [...p.tracked, k]; save(); renderAll(); }
let armed = null;
document.addEventListener('click', async e => {
  const el = e.target.closest('button,[data-c],[data-tab-go]');
  if (!el) return;
  if (el.dataset.path) { const p = P(); p.path = p.path || {}; p.path[el.dataset.path] = el.dataset.opt; save(); return renderAll(); }
  if (el.dataset.tab) return showTab(el.dataset.tab);
  if (el.dataset.tabGo) return showTab(el.dataset.tabGo);
  if (el.id === 'zonePill') return showTab('here');
  if (el.dataset.star) { e.stopPropagation(); return toggleStar(el.dataset.star); }
  if (el.dataset.c) { sel = sel === el.dataset.c ? null : el.dataset.c; renderTiles(); renderDetail(); if (sel) scrollToDetail(); return; }
  if (el.dataset.z) { $('fTr').checked = false; $('fK').checked = false; $('q').value = ''; return showTab('zone', el.dataset.z); }
  if (el.dataset.url) return api.openUrl(el.dataset.url);
  if (el.dataset.del) { const id = el.dataset.del; P().custom[sel] = (P().custom[sel] || []).filter(x => x.id !== id); delete P().done[id]; save(); return renderAll(); }
  if (el.dataset.undo) {
    const a = S.activity[+el.dataset.undo]; if (!a || !a.undo) return;
    const p = S.profiles[a.undo.prof]; if (p) for (const id of a.undo.ids) { delete p.done[id]; delete p.auto[id]; p.dismiss[id] = 1; }
    a.undo = null; a.sub += ' (undone)'; save(); return renderAll();
  }
  switch (el.id) {
    case 'star2': return toggleStar(sel);
    case 'rst':
      if (armed !== 'rst') { armed = 'rst'; el.textContent = 'Click again to confirm reset'; setTimeout(() => { if (armed === 'rst') { armed = null; renderAll(); } }, 3000); return; }
      armed = null; for (const x of steps(BY[sel])) { delete P().done[x.id]; delete P().auto[x.id]; } save(); return renderAll();
    case 'pick': status = await api.chooseFolder(); return renderAll();
    case 'auto': status = await api.autodetect(); if (!status.gameDir) toast('Could not find EverQuest Legends. Use Choose folder.'); return renderAll();
    case 'openDir': return api.openFolder();
    case 'scan': el.disabled = true; el.textContent = 'Scanning…'; { const r = await api.scanLog(); if (!r.ok) toast(r.error); else if (!r.loot) toast('Scanned ' + r.lines + ' lines: no epic loot found'); } return renderAll();
    case 'rNext': { const i = currentRoute().stops.findIndex(s => !s.here.concat(s.any).every(x => P().done[x.id])); const el2 = $('rs' + i); if (el2) el2.scrollIntoView({ block: 'start' }); return; }
    case 'rFrom': {
      const done = {}; for (const id in P().done) done[id] = 1;
      P().routeFrom = { t: Date.now(), zone: cur.mapped || '', done };
      save(); renderAll(); $('main').scrollTop = 0;
      return toast(cur.mapped ? 'Route re-planned from ' + cur.mapped : 'Route re-planned from your progress');
    }
    case 'rFull': delete P().routeFrom; save(); renderAll(); $('main').scrollTop = 0; return;
    case 'updPill': case 'updPill2': return api.applyUpdate();
    case 'chkUpd': {
      el.disabled = true; el.textContent = 'Checking…';
      let r = null; try { r = await api.checkUpdate(); } catch (err) { r = { result: 'Failed' }; }
      const msg = { Ready: 'Version ' + (r.version || '') + ' is downloaded: restart to install', UpToDate: 'You have the latest version' + (r.current ? ' (' + r.current + ')' : ''), NotInstalled: 'This copy wasn\'t installed with the installer, so it doesn\'t update itself', Failed: 'Couldn\'t reach GitHub to check for updates. Try again later.' }[r.result] || 'Update check finished';
      toast(msg); return renderAll();
    }
    case 'appLog': return api.openAppLog();
    case 'rescan': status = await api.rescanInventory(); S.invSeen = {}; return renderAll();
    case 'delChar':
      if (armed !== 'del') { armed = 'del'; el.textContent = 'Click again to delete ' + S.active; setTimeout(() => { if (armed === 'del') { armed = null; renderAll(); } }, 3000); return; }
      armed = null; delete S.profiles[S.active]; S.active = Object.keys(S.profiles)[0]; save(); return renderAll();
    case 'exp': try { await navigator.clipboard.writeText(JSON.stringify(S)); toast('Backup copied to clipboard'); } catch (err) { toast('Could not copy'); } return;
    case 'imp':
      try { const n = JSON.parse($('impTxt').value); if (!n || !n.profiles) throw 0; S = Object.assign(S, n); save(); toast('Backup restored'); renderAll(); } catch (err) { toast('That doesn\'t look like a tracker backup'); }
      return;
  }
});
document.addEventListener('keydown', e => { const t = e.target.closest && e.target.closest('.tile'); if (t && e.target === t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); t.click(); } });
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.dataset && t.dataset.s) {
    const p = P(), id = t.dataset.s;
    if (t.checked) { p.done[id] = 1; delete p.dismiss[id]; }
    else { delete p.done[id]; if (p.auto[id]) p.dismiss[id] = 1; delete p.auto[id]; }
    save(); return renderAll();
  }
  if (t.id === 'charSel') { S.active = t.value; sel = null; save(); return renderAll(); }
  if (t.id === 'hereAll') { S.opts.hereAll = t.checked; save(); return renderAll(); }
  if (t.id === 'followZ') { S.opts.follow = t.checked; save(); return; }
  if (t.dataset && t.dataset.opt) {
    S.opts[t.dataset.opt] = t.checked;
    if (t.dataset.opt === 'onTop') await api.setOnTop(t.checked);
    save(); return renderAll();
  }
});
for (const id of ['q', 'fHide', 'fK', 'fTr']) $(id).addEventListener('input', renderZones);
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'addF') {
    const t = $('aT').value.trim(); if (!t) return;
    (P().custom[sel] = P().custom[sel] || []).push({ id: sel + '-c' + Date.now(), t, src: $('aS').value.trim() || '—', z: $('aZ').value });
    save(); renderAll();
  } else if (e.target.id === 'newChar') {
    const n = $('ncName').value.trim(); if (!n) return;
    profileFor(n); S.active = profileKey(n); save(); renderAll();
  }
});
let nT = null;
document.addEventListener('input', e => { if (e.target.id !== 'nt') return; P().notes[sel] = e.target.value; clearTimeout(nT); nT = setTimeout(save, 500); });

// Move progress saved under old step ids (position-based before Dec 9 2026, or since-renamed steps) to current ids.
function migrateIds() {
  const map = window.EQ_LEGACY_IDS || {};
  const legacy = /^[a-z]+-\d+-\d+$/;
  let moved = 0;
  for (const k in S.profiles) {
    const p = S.profiles[k];
    for (const field of ['done', 'auto', 'dismiss']) {
      const next = {};
      for (const id in p[field]) {
        if (map[id]) { next[map[id]] = p[field][id]; moved++; continue; }
        if (!legacy.test(id)) next[id] = p[field][id];
      }
      p[field] = next;
    }
    if (p.routeFrom && p.routeFrom.done) {
      const next = {};
      for (const id in p.routeFrom.done) { if (map[id]) { next[map[id]] = 1; continue; } if (!legacy.test(id)) next[id] = 1; }
      p.routeFrom.done = next;
    }
  }
  for (const a of S.activity) if (a.undo && a.undo.ids.some(id => legacy.test(id) || map[id])) a.undo = null;
  if (moved) { S.v = 3; save(); }
}

// ---------- start ----------
(async () => {
  const saved = await api.loadState();
  if (saved && saved.profiles) { S = Object.assign(S, saved); S.opts = Object.assign({ follow: true, followChar: true, autoLoot: true, autoInv: true, autoTrade: true, autoAch: true, hereAll: false, light: false, onTop: false }, saved.opts || {}); }
  for (const k in S.profiles) S.profiles[k] = Object.assign(blankProfile(), S.profiles[k]);
  migrateIds();
  if (!S.profiles[S.active]) S.active = Object.keys(S.profiles)[0];
  if (S.lastZone) cur = S.lastZone;
  status = await api.getStatus();
  if (!P().tracked.length && Object.values(P().done).length === 0) tab = 'class';
  ready = true;
  for (const b of pending.splice(0)) handleBatch(b);
  showTab(tab);
})();
}

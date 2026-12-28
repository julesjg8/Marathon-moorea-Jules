(function () {
'use strict';
// Note d'une séance sur 100, à partir des tours (laps) reconstruits par la synchro Garmin.
// Cinq critères, chacun expliqué en une ligne :
//   Volume (15)      distance ou durée faites / prévues
//   Allure (25)      tour par tour : part du temps de travail dans la fourchette cible
//   Cardio (25)      FC de chaque tour comparée à la zone attendue pour ce type d'effort
//   Régularité (15)  écart entre répétitions et fléchissement en fin de séance, ou dérive cardiaque
//   Efficacité (20)  allure obtenue à cette FC, comparée à ton habitude
// La note ne décide pas du conseil : celui-ci vient de verdict(), qui regarde ce qui s'est passé dans la séance.
// Les critères sans données (pas de tours, pas de FC) sont retirés et la note est ramenée sur 100.
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const pad = (n) => String(n).padStart(2, '0');
const fmtPace = (s) => { s = Math.round(s); return `${Math.floor(s / 60)}:${pad(s % 60)}`; };
const fmtMin = (s) => `${Math.round(s / 60)} min`;
const pct = (x) => `${Math.round(x * 100)} %`;
const flat = (steps) => steps.flatMap((s) => (s.repeat ? Array.from({ length: s.repeat }, () => s.steps).flat() : [s]));
const stepSec = (s) => (s.dur.type === 'time' ? s.dur.s : (s.dur.m / 1000) * s.est);
const tw = (ls, f) => { const t = ls.reduce((s, l) => s + l.t, 0); return t ? ls.reduce((s, l) => s + f(l) * l.t, 0) / t : NaN; };
const sumT = (ls) => ls.reduce((s, l) => s + l.t, 0);
const paceOf = (ls) => sumT(ls) / (ls.reduce((s, l) => s + l.d, 0) / 1000);
const NOT_KEY = new Set(['Footing', 'Endurance active', 'Acceleration']);
const INTERVAL = /^(\d+ m|\d+ min)$/;

// Zone de FC attendue pour un type d'effort (zones course Garmin : z3 = début Z3, z4 = début Z4 ;
// thr = FC mesurée sur tes meilleures séances au seuil, souvent bien au-dessus du début de Z4).
function hrBand(name, Z, thr) {
if (!Z) return null;
const z3 = Z.zone3Floor, z4 = Z.zone4Floor;
if (!z3 || !z4) return null;
if (thr > z4 + 4) {
if (name === 'Allure soutenue' || name === 'Allure marathon') return { lo: z4 - 4, hi: thr - 1, txt: `${z4}-${thr - 1} bpm, sous ton seuil` };
if (name === '2 km') return { lo: z4, hi: thr + 2, txt: `${z4}-${thr + 2} bpm` };
if (name === 'Seuil') return { lo: thr - 8, hi: thr + 6, txt: `${thr - 8}-${thr + 6} bpm, ton seuil` };
}
if (name === 'Footing' || name === 'Echauffement' || name === 'Retour au calme') return { hi: z3 - 1, txt: `≤ ${z3 - 1} bpm, Z1-Z2` };
if (name === 'Endurance active' || name === 'Recup footing' || name === 'Allure soutenue' || name === 'Allure marathon' || name === 'Départ prudent')
return { hi: z4 - 1, txt: `sous ${z4} bpm, sous le seuil` };
if (name === '2 km') return { hi: z4 + 4, txt: `≤ ${z4 + 4} bpm` };
if (name === 'Seuil' || name === 'Rapide') return { lo: z4 - 6, hi: z4 + 8, txt: `${z4 - 6}-${z4 + 8} bpm, seuil` };
if (INTERVAL.test(name)) return { lo: z4 - 2, txt: `≥ ${z4 - 2} bpm` };
return null;
}
const bandFit = (hr, b) => (b.hi && hr > b.hi ? clamp(1 - (hr - b.hi) / 8, 0, 1) : b.lo && hr < b.lo ? clamp(1 - (b.lo - hr) / 10, 0, 1) : 1);
const stepLabel = { Seuil: 'blocs au seuil', Rapide: 'relances', 'Allure soutenue': 'blocs soutenus', 'Allure marathon': 'blocs allure marathon',
'Endurance active': 'partie endurance', Footing: 'footing', '2 km': 'blocs allure semi' };

// Écart de FC avec les sorties comparables précédentes : même moment de la sortie, ramené à la même allure.
// BPM_PER_KMH : pente FC / vitesse mesurée sur les tours faciles des 8 dernières semaines (10,2 à 11,1 selon la date).
const BPM_PER_KMH = 10.4;
const GAP = 4, GAP_BIG = 8; // en dessous de 4 bpm, l'écart se confond avec les variations d'une sortie à l'autre
function easyLaps(raw) {
const out = []; let t0 = 0;
for (const [t, d, hr, , asc] of raw || []) {
const start = t0, pace = d > 0 ? t / (d / 1000) : Infinity; t0 += t;
if (d >= 300 && pace < 345) break; // les blocs font monter le cœur : on s'arrête avant
if (start >= 600 && d >= 400 && hr && pace < 540 && !((asc || 0) > 15 * d / 1000)) out.push({ at: start + t / 2, pace, hr });
}
return out;
}
function hrGap(raw, prev) {
const mine = easyLaps(raw), used = [];
for (const p of prev || []) {
const ref = easyLaps(p), diffs = [];
mine.forEach((l) => {
const near = ref.filter((x) => Math.abs(x.at - l.at) <= 360 && Math.abs(x.pace - l.pace) <= 30).sort((a, b) => Math.abs(a.at - l.at) - Math.abs(b.at - l.at))[0];
if (near) diffs.push(l.hr - near.hr - BPM_PER_KMH * (3600 / l.pace - 3600 / near.pace));
});
if (diffs.length >= 3) used.push(diffs.reduce((a, b) => a + b, 0) / diffs.length);
if (used.length === 2) break;
}
if (used.length < 2) return null;
// Un écart ne compte que si les deux sorties vont dans le même sens : sinon une seule mauvaise journée fausserait « d'habitude ».
const agree = used.every((x) => x >= 2) || used.every((x) => x <= -2);
return { bpm: agree ? Math.round((used[0] + used[1]) / 2) : 0 };
}

// Le conseil, dans l'ordre : le cœur comparé à d'habitude, puis chaque partie (allure et FC), puis le volume.
const cap = (t) => t[0].toUpperCase() + t.slice(1);
function verdict(session, v) {
const { groups, work, target, W, gap, volRatio, drift, fade, split, hasLaps, hilly, hr } = v;
const rows = [], issues = [];
const easyRun = session.type === 'long' || session.type === 'easy';
if (session.type === 'test' || session.type === 'race') {
if (hr) rows.push({ name: 'Cœur, en moyenne', val: `${Math.round(hr)} bpm`, note: '' });
const slow = split !== null && split > 3;
return { rows, head: split === null ? 'Séance faite.' : slow ? 'Tu as ralenti dans la 2e moitié.' : 'Effort bien réparti.', todo: slow ? 'La prochaine fois : pars un peu moins vite.' : '' };
}
groups.forEach((g) => {
const name = stepLabel[g.name] || g.name.toLowerCase(), isEasy = g.name === 'Endurance active' || g.name === 'Footing';
const limit = g.b.txt.split(',')[0], high = g.b.hi && g.hr > g.b.hi + 2;
const note = [isEasy ? `limite : ${limit.replace('≤ ', '').replace('sous ', 'sous ')}` : `cible ${limit}`];
let cls = high ? 'up' : '';
if (!isEasy && target) note.push(`allure demandée ${fmtPace(target.fast)}-${fmtPace(target.slow)}`);
if (isEasy && easyRun) {
if (gap && gap.bpm >= GAP) { note.unshift(`environ ${gap.bpm} bpm de plus que d'habitude à cette allure`); cls = 'up'; }
else if (gap && gap.bpm <= -GAP) { note.unshift(`environ ${-gap.bpm} bpm de moins que d'habitude à cette allure`); cls = cls || 'dn'; }
else if (gap) note.unshift('comme d\'habitude à cette allure');
else note.unshift(hilly ? 'parcours vallonné, pas de comparaison' : 'pas encore assez de sorties comparables');
}
rows.push({ name: `${cap(name)}, ${fmtPace(g.pace)}/km`, val: `${Math.round(g.hr)} bpm`, note: note.join(' · '), cls });
if (isEasy && high) issues.push({ head: `${cap(name)} : cœur au-dessus de la limite.`, todo: `La prochaine fois : ralentis pour rester ${limit.replace('≤', 'à').replace(/^à (\d+) bpm$/, 'à $1 bpm au plus')}.` });
});
if (target && hasLaps) {
const w = groups.find((g) => g.name === target.name), range = `${fmtPace(target.fast)}-${fmtPace(target.slow)}/km`;
const high = w && w.b.hi && w.hr > w.b.hi + 2;
if (!work) issues.unshift({ head: 'Les blocs n\'ont pas atteint l\'allure demandée.', todo: `Allure demandée : ${range}. Si tu étais fatigué ce jour-là, ne cherche pas à rattraper.` });
else if (work.pace < target.fast - 3) issues.unshift({ head: 'Blocs plus rapides que demandé.', todo: `La prochaine fois : reste dans ${range}, même si c'est facile.` });
else if (work.pace > target.slow + 3) issues.unshift(high ? { head: 'Blocs difficiles ce jour-là.', todo: 'Cœur haut et allure en dessous : ne force pas, récupère bien avant la prochaine séance dure.' } : { head: 'Blocs plus lents que demandé.', todo: `La prochaine fois : vise ${range}.` });
else if (high) issues.unshift({ head: 'Bonne allure, mais cœur plus haut que la cible dans les blocs.', todo: `La prochaine fois : reste vers ${fmtPace(target.slow)}/km.` });
else if (work.t < W * 0.85) issues.unshift({ head: 'Blocs écourtés.', todo: 'Les allures étaient bonnes. La prochaine fois : termine toutes les répétitions si tu te sens bien.' });
else if (fade > 6) issues.unshift({ head: 'Tu as ralenti sur les dernières répétitions.', todo: 'La prochaine fois : pars un peu moins vite.' });
}
if (easyRun && drift > 0.08) issues.push({ head: 'Ton cœur a beaucoup monté en cours de route.', todo: 'La prochaine fois : pars plus doucement et bois régulièrement.' });
if (volRatio < 0.85) issues.push({ head: 'Séance écourtée.', todo: 'Ne cherche pas à rattraper : reprends le plan normalement.' });
else if (volRatio > 1.2) issues.push({ head: 'Plus long que prévu.', todo: 'Reste sur la durée prévue : la récupération fait partie du plan.' });
if (!rows.length && hr) rows.push({ name: 'Cœur, en moyenne', val: `${Math.round(hr)} bpm`, note: hasLaps ? '' : 'détail des tours indisponible' });
const first = issues[0];
if (gap && gap.bpm >= GAP) return { rows, head: 'Ton cœur était plus haut que d\'habitude.',
todo: gap.bpm >= GAP_BIG ? 'Allège la prochaine séance, ou reporte-la si tu te sens fatigué.' : first ? first.todo : 'Prochaine sortie facile : ralentis si ton cœur monte encore autant.' };
if (first) return { rows, head: first.head, todo: first.todo };
if (gap && gap.bpm <= -GAP) return { rows, head: 'Ton cœur était plus bas que d\'habitude : bon signe.', todo: 'Rien à changer.' };
return { rows, head: hasLaps ? 'Conforme à ce qui était demandé.' : 'Séance faite.', todo: hasLaps ? 'Rien à changer.' : '' };
}

function score(session, run, rawLaps, ctx) {
ctx = ctx || {};
const Z = ctx.zones;
const laps = (rawLaps || []).map(([t, d, hr, mx, asc]) => ({ t, d, hr, mx, asc: asc || 0, pace: d > 0 ? t / (d / 1000) : Infinity }))
.filter((l) => l.t > 0 && l.d > 0);
const runKm = run.distance / 1000, runPace = run.duration / runKm;
const all = flat(session.steps);
const keys = all.filter((s) => s.intensity === 'active' && !NOT_KEY.has(s.name));
const paced = keys.filter((s) => s.target && s.target.type === 'pace');
const maxEffort = session.type === 'test' || session.type === 'race';
const zones = [1, 2, 3, 4, 5].map((z) => run['hrTimeInZone_' + z] || 0);
const zoneTot = zones.reduce((a, b) => a + b, 0);
const hilly = run.elevationGain > 15 * runKm;
const parts = [];
let approx = !laps.length;
const facts = { easy: zoneTot ? (zones[0] + zones[1]) / zoneTot : null, hard: zoneTot ? zones[3] + zones[4] : null };
let groupList = [], splitS = null, fadeS = 0;
const W = paced.reduce((s, x) => s + stepSec(x), 0);
facts.W = W;

// 1. Volume
const timeBased = session.type === 'easy';
const volRatio = timeBased ? run.duration / session.sec : runKm / session.km;
let volPts = 15 * clamp((volRatio - 0.7) / 0.25, 0, 1);
if (volRatio > 1.2) volPts *= clamp(1 - (volRatio - 1.2) / 0.4, 0.5, 1);
parts.push({ key: 'vol', name: 'Volume', pts: volPts, max: 15,
txt: (timeBased ? `${fmtMin(run.duration)} sur ${fmtMin(session.sec)} prévues` : `${runKm.toFixed(1).replace('.', ',')} km sur ${String(session.km).replace('.', ',')} prévus`)
+ (volRatio > 1.2 ? ' : nettement plus que prévu' : volRatio < 0.85 ? ' : séance écourtée' : '') });

// Tours de travail : ceux qui tournent à l'allure des blocs (ou plus vite).
let work = [], workSteps = paced;
if (paced.length && laps.length) {
const fast = Math.min(...paced.map((s) => s.target.fast)), slow = Math.max(...paced.map((s) => s.target.slow));
const minLap = Math.min(30, 0.4 * Math.min(...paced.map(stepSec)));
work = laps.filter((l) => l.pace <= slow + 20 && l.t >= minLap);
// En sortie longue, les blocs sont à la fin : on ne garde pas un départ trop rapide comme « bloc ».
if (session.type === 'long' && work.length) {
const need = W * 1.6; let acc = 0; const keep = new Set();
for (let i = laps.length - 1; i >= 0 && acc < need; i--) { acc += laps[i].t; keep.add(laps[i]); }
work = work.filter((l) => keep.has(l));
}
}
const isWork = new Set(work);
if (work.length) {
const t = sumT(work);
facts.work = { t, pace: paceOf(work), hr: tw(work, (l) => l.hr), sustained: t / work.length >= 170 };
// Un bloc = des tours de travail qui se suivent (la montre coupe aussi tous les kilomètres).
const bl = []; laps.forEach((l, i) => { if (!isWork.has(l)) return; if (i && isWork.has(laps[i - 1])) bl[bl.length - 1].push(l); else bl.push([l]); });
if (paced.length > 1) facts.blocks = bl.map((ls) => ({ t: sumT(ls), d: ls.reduce((a, l) => a + l.d, 0), pace: paceOf(ls), hr: tw(ls, (l) => l.hr) }));
const ms = paced.map((x) => (x.dur.type === 'time' ? 0 : x.dur.m));
facts.goal = { fast: Math.min(...paced.map((x) => x.target.fast)), slow: Math.max(...paced.map((x) => x.target.slow)), m: ms.every((m) => m === ms[0]) ? ms[0] : 0 };
}

// 2. Allure
if (maxEffort) {
if (laps.length >= 4) {
let c = 0; const tot = sumT(laps), h1 = [], h2 = [];
laps.forEach((l) => { (c < tot / 2 ? h1 : h2).push(l); c += l.t; });
const split = paceOf(h2) - paceOf(h1); splitS = split;
parts.push({ key: 'pace', name: 'Allure', pts: 25 * clamp(1 - Math.max(0, split - 3) / 15, 0, 1), max: 25,
txt: `2e moitié ${split <= 0 ? `${Math.round(-split)} s/km plus rapide` : `${Math.round(split)} s/km plus lente`} que la 1re (bon : écart de moins de 3 s)` });
}
} else if (paced.length && laps.length) {
const fast = Math.min(...paced.map((s) => s.target.fast)), slow = Math.max(...paced.map((s) => s.target.slow));
if (work.length) {
const t = sumT(work), p = paceOf(work);
const lapFit = (l) => clamp(1 - Math.max(fast - 3 - l.pace, l.pace - slow - 3, 0) / 15, 0, 1);
const inRange = tw(work, (l) => (l.pace >= fast - 3 && l.pace <= slow + 3 ? 1 : 0));
let pts = 0.35 * clamp(t / W, 0, 1) + 0.65 * tw(work, lapFit);
let extra = '';
if (session.type === 'long') {
// Partie endurance : tours hors échauffement et hors blocs.
const r = ctx.ranges && ctx.ranges.long;
let acc = 0;
const endu = laps.filter((l) => { acc += l.t; return acc > 600 && !isWork.has(l) && l.pace < 600; });
if (r && sumT(endu) > 600) {
const ep = paceOf(endu);
const ef = tw(endu, (l) => clamp(1 - Math.max(r.fast - 5 - l.pace, 0) / 20, 0, 1));
pts = 0.6 * pts + 0.4 * ef;
extra = ` · endurance à ${fmtPace(ep)}/km (cible ${fmtPace(r.fast)}-${fmtPace(r.slow)})`;
}
}
const off = p < fast - 3 ? ` : ${Math.round(fast - p)} s trop rapide` : p > slow + 3 ? ` : ${Math.round(p - slow)} s trop lent` : '';
parts.push({ key: 'pace', name: 'Allure', pts: 25 * pts, max: 25,
txt: `${fmtMin(t)} de travail sur ${fmtMin(W)} prévues, à ${fmtPace(p)}/km pour ${fmtPace(fast)}-${fmtPace(slow)}${off} · ${pct(inRange)} du temps dans la cible${extra}` });
} else parts.push({ key: 'pace', name: 'Allure', pts: 0, max: 25, txt: `aucun bloc à l'allure cible (${fmtPace(fast)}-${fmtPace(slow)}/km)` });
} else if (paced.length) {
const planned = session.sec / session.km;
parts.push({ key: 'pace', name: 'Allure', pts: 25 * clamp(1 - Math.abs(runPace - planned) / 45, 0, 1), max: 25,
txt: `allure moyenne ${fmtPace(runPace)}/km pour ${fmtPace(planned)} prévue (détail des tours indisponible)` });
}

// 3. Cardio : FC de chaque tour (≥ 90 s, le cœur met du temps à monter) contre la zone de son effort.
if (!maxEffort) {
const groups = new Map();
const add = (name, l) => { const b = hrBand(name, Z, ctx.thrHr); if (!b || !l.hr || l.t < 90) return; if (!groups.has(name)) groups.set(name, { b, ls: [] }); groups.get(name).ls.push(l); groups.get(name).w = name === 'Endurance active' || name === 'Footing' ? 1 : 2; };
if (laps.length) {
const workName = (workSteps[0] || {}).name;
let acc = 0;
laps.forEach((l) => {
const start = acc; acc += l.t;
if (isWork.has(l)) add(workName, l);
else if (session.type === 'easy') add('Footing', l);
else if (session.type === 'long' && start >= 600 && l.pace < 600) add('Endurance active', l);
});
}
const gs = [...groups].map(([name, g]) => ({ name, b: g.b, w: g.w, pace: paceOf(g.ls), t: sumT(g.ls), hr: tw(g.ls, (l) => l.hr), fit: tw(g.ls, (l) => bandFit(l.hr, g.b)), up: sumT(g.ls.filter((l) => g.b.hi && l.hr > g.b.hi)), low: sumT(g.ls.filter((l) => g.b.lo && l.hr < g.b.lo)) }));
groupList = gs;
if (gs.length) {
// Les blocs de travail comptent double : ce sont eux qui font la séance.
const T = gs.reduce((s, g) => s + g.t * g.w, 0);
const fit = gs.reduce((s, g) => s + g.fit * g.t * g.w, 0) / T;
const worst = gs.slice().sort((a, b) => a.fit - b.fit)[0];
const txt = gs.map((g) => `${stepLabel[g.name] || g.name.toLowerCase()} à ${Math.round(g.hr)} bpm (cible ${g.b.txt})`).join(' · ')
+ (worst.fit < 0.8 ? (worst.b.hi && worst.hr > worst.b.hi ? ' : trop haut, l\'effort était plus dur que prévu' : worst.b.lo && worst.hr < worst.b.lo ? ' : trop bas, effort trop retenu' : worst.up >= worst.low ? ` : bonne moyenne, mais une partie au-dessus de ${worst.b.hi} bpm` : ` : bonne moyenne, mais une partie sous ${worst.b.lo} bpm`) : '');
parts.push({ key: 'heart', name: 'Cardio', pts: 25 * fit, max: 25, txt });
} else if (zoneTot) {
if (!laps.length) approx = true;
if (paced.length && session.type !== 'long') {
const hard = zones[3] + zones[4], ratio = hard / W;
const p = ratio < 0.6 ? ratio / 0.6 : ratio <= 1.3 ? 1 : Math.max(0, 1 - (ratio - 1.3));
parts.push({ key: 'heart', name: 'Cardio', pts: 25 * p, max: 25, txt: `${fmtMin(hard)} en Z4-Z5 pour ${fmtMin(W)} de travail prévues${ratio > 1.3 ? ' : cœur trop haut trop longtemps' : ratio < 0.6 ? ' : effort trop retenu' : ''}` });
} else {
const easy = (zones[0] + zones[1]) / zoneTot;
const target = session.type === 'easy' ? 0.85 : 0.5;
parts.push({ key: 'heart', name: 'Cardio', pts: 25 * clamp(easy / target, 0, 1), max: 25, txt: `${pct(easy)} du temps en Z1-Z2 (cible ${pct(target)})` });
}
}
}

// 4. Régularité
if (!maxEffort) {
const reps = work.filter((l) => l.t >= 50);
if (paced.length && session.type !== 'long' && reps.length >= 3) {
const m = tw(reps, (l) => l.pace);
const sd = Math.sqrt(tw(reps, (l) => (l.pace - m) ** 2));
const n = Math.max(1, Math.floor(reps.length / 3));
const fade = paceOf(reps.slice(-n)) - paceOf(reps.slice(0, n));
fadeS = fade;
const pts = clamp(1 - Math.max(0, sd - 4) / 14, 0, 1) * clamp(1 - Math.max(0, fade - 4) / 12, 0, 1);
parts.push({ key: 'reg', name: 'Régularité', pts: 15 * pts, max: 15,
txt: `écart de ± ${Math.round(sd)} s/km entre les répétitions${fade > 4 ? `, les dernières ${Math.round(fade)} s plus lentes que les premières` : fade < -6 ? ', finies plus vite : bien géré' : ', allure tenue jusqu\'au bout'}` });
} else if (session.type === 'long' || session.type === 'easy') {
let acc = 0;
const mov = laps.filter((l) => { acc += l.t; return acc > 600 && l.hr > 0 && l.pace < 600 && !isWork.has(l); });
const tot = sumT(mov);
if (tot >= 1500) {
const eff = (ls) => (ls.reduce((s, l) => s + l.d, 0) / sumT(ls)) / tw(ls, (l) => l.hr);
let c = 0; const h1 = [], h2 = [];
mov.forEach((l) => { (c < tot / 2 ? h1 : h2).push(l); c += l.t; });
const drift = 1 - eff(h2) / eff(h1);
facts.drift = drift;
parts.push({ key: 'reg', name: 'Régularité', pts: 15 * clamp(1 - (drift - 0.04) / 0.08, 0, 1), max: 15,
txt: `dérive cardiaque ${drift <= 0 ? 'nulle' : pct(drift)} entre la 1re et la 2e moitié${session.type === 'long' ? ' (hors blocs)' : ''} (bon : moins de 4 %)` });
}
}
}

// 5. Efficacité : allure obtenue à cette FC, comparée à ton habitude.
if (!maxEffort && !hilly && ctx.paceAtHr) {
const ref = paced.length && session.type !== 'long' ? (facts.work && facts.work.sustained ? { p: facts.work.pace, hr: facts.work.hr } : null)
: run.averageHR ? { p: runPace, hr: run.averageHR } : null;
if (ref && ref.hr > 0) {
const expected = ctx.paceAtHr(ref.hr), delta = (expected - ref.p) / expected;
parts.push({ key: 'eff', name: 'Efficacité', pts: clamp(14 + delta * (delta > 0 ? 120 : 140), 0, 20), max: 20,
txt: `${ref.p === runPace ? 'moyenne de toute la séance : ' : ''}${fmtPace(ref.p)}/km à ${Math.round(ref.hr)} bpm, contre ${fmtPace(expected)}/km d'habitude à cette FC` });
}
}

const max = parts.reduce((s, p) => s + p.max, 0);
const total = Math.round((parts.reduce((s, p) => s + p.pts, 0) / max) * 100);
parts.forEach((p) => { p.pts = Math.round(p.pts); });
const v = verdict(session, { groups: groupList, work: facts.work, W, volRatio, hilly, split: splitS, fade: fadeS, drift: facts.drift || 0, hasLaps: laps.length > 0, hr: run.averageHR,
gap: maxEffort || hilly ? null : hrGap(rawLaps, ctx.prev),
target: paced.length ? { name: paced[0].name, fast: Math.min(...paced.map((s) => s.target.fast)), slow: Math.max(...paced.map((s) => s.target.slow)) } : null });
return { total, parts, approx, facts, verdict: v };
}
function weekScore(sessions) {
const rated = sessions.filter((s) => s.score || s.missed);
if (!rated.length) return null;
const wOf = (s) => (s.type === 'long' || s.type === 'test' || s.type === 'race' ? 2 : 1);
const sum = rated.reduce((a, s) => a + wOf(s) * (s.score ? s.score.total : 0), 0);
return { score: Math.round(sum / rated.reduce((a, s) => a + wOf(s), 0)), missed: rated.filter((s) => s.missed).length, n: rated.length };
}
function decide(hist) {
if (!hist.length) return { level: 0, force: false, avg: null, n: 0 };
const avg = Math.round(hist.reduce((s, w) => s + w.score, 0) / hist.length);
const last2 = hist.slice(-2);
const force = last2.length === 2 && last2.every((w) => w.score < 50);
const level = avg >= 85 && hist.every((w) => !w.missed) ? 1 : avg < 70 || hist[hist.length - 1].missed ? -1 : 0;
return { level, force, avg, n: hist.length };
}
window.SessionScore = { score, weekScore, decide };
})();

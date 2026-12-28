// Kit commun à Prépa Moorea et Prépa Builder : icônes, confettis, médaille, fourchette d'objectif,
// bilan de semaine et image à partager, frise, chaussures, « Quoi de neuf ». Le même fichier est copié dans les deux dépôts.
// Les couleurs viennent des variables CSS de chaque appli (--accent, --surface…).
window.Kit = (function () {
'use strict';
const CSS = String.raw`
.sic{flex:none;position:relative;width:42px;height:42px;border-radius:12px;display:grid;place-items:center;color:#fff;background:linear-gradient(145deg,color-mix(in srgb,var(--v) 78%,#fff),var(--v) 45%,color-mix(in srgb,var(--v) 78%,#000));box-shadow:0 2px 8px color-mix(in srgb,var(--v) 38%,transparent)}
.sic svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2.1;stroke-linecap:round;stroke-linejoin:round}.sic .f{fill:currentColor;fill-opacity:.32;stroke:none}.sic .d{fill:currentColor;stroke:none}
.sic.go{background:linear-gradient(135deg,#fff3b0,#ffcc1f 40%,#e09600 75%,#ffe07a);color:#3a2300;box-shadow:0 0 0 2px #e6a500,0 2px 14px rgba(255,190,20,.55)}.sic.go svg{stroke-width:1.8}.sic.go .f{fill-opacity:1}
.sic.dn::after{content:"";position:absolute;right:-4px;bottom:-4px;width:18px;height:18px;box-sizing:border-box;border-radius:50%;border:2px solid #fff;background:#14171a url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 18 18' fill='none' stroke='white' stroke-width='2.6' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M5 9.5l2.6 2.500L13 6.500'/%3E%3C/svg%3E") center/100%}
.gj{position:relative;overflow:hidden;background:radial-gradient(circle at 50% 34%,rgba(255,255,255,.85),transparent 42%),linear-gradient(150deg,#fff0a0,#ffc91a 38%,#e39a00 78%,#ffdf70);color:#1c1500;border:2px solid #e6a500;box-shadow:0 6px 26px rgba(255,185,0,.35);text-align:center;gap:10px}.gj p{margin:0}.gj .m{color:#3d2e00;font-size:14px}.gj .big{font:700 44px/1.1 var(--f-display,system-ui,-apple-system,sans-serif)}.gj .b{font-weight:650}
.tr{width:150px;margin:0 auto;display:block;filter:drop-shadow(0 5px 6px rgba(110,65,0,.4))}
.gj::after{content:"";position:absolute;inset:-20% auto -20% -60%;width:45%;transform:skewX(-20deg);pointer-events:none;background:linear-gradient(90deg,transparent,rgba(255,255,255,.75),transparent);animation:sh 3.6s ease-in-out infinite}@keyframes sh{0%,45%{left:-60%}85%,100%{left:130%}}@media(prefers-reduced-motion:reduce){.gj::after{display:none}}
.cf{position:fixed;z-index:99;width:8px;height:12px;border-radius:2px;pointer-events:none;animation:cff 1.1s ease-out forwards}@keyframes cff{to{transform:translate(var(--x),var(--y)) rotate(var(--r));opacity:0}}
.kt-m{color:var(--muted);font-size:14px;margin:0}.kt-b{font-weight:650;margin:0}.kt-big{font-size:28px;font-weight:750;line-height:1.1;letter-spacing:-.01em;font-variant-numeric:tabular-nums;margin:0}
.kt-r{display:flex;justify-content:space-between;align-items:center;gap:10px}.kt-st{display:grid;gap:12px}
.kt-w{display:flex;flex-wrap:wrap;gap:8px}.kt-w.g>button{flex:1}
.kt-o{min-height:44px;border:1px solid var(--border);border-radius:12px;background:var(--surface-2);color:var(--text);padding:8px 13px;cursor:pointer;font:600 14px/1.2 inherit;font-family:inherit}.kt-o[aria-pressed=true]{background:var(--accent-soft);border-color:var(--accent-ink);color:var(--accent-ink)}
.kt-sh{height:10px;border-radius:5px;background:var(--track,var(--border));overflow:hidden}.kt-sh i{display:block;height:100%;border-radius:5px;background:var(--k)}
.kt-g{position:relative;height:124px;margin:0 6px}.kt-g>*{position:absolute}.kt-g .gb{left:0;right:0;top:56px;height:14px;border-radius:7px;background:var(--track,var(--border))}.kt-g .z{top:56px;height:14px;border-radius:7px;background:linear-gradient(90deg,var(--good),var(--warning,var(--warn)))}.kt-g .o{top:40px;width:4px;height:46px;border-radius:2px;background:var(--accent);margin-left:-2px}.kt-g b,.kt-g i{font-style:normal;white-space:nowrap;transform:translateX(-50%)}.kt-g b{top:10px;color:var(--accent-ink);font-size:17px}.kt-g i{top:92px;font-size:13px;color:var(--muted);font-variant-numeric:tabular-nums}
.kt-es{display:grid;grid-template-columns:86px 1fr 94px;gap:10px;align-items:center;font-size:14px}.kt-es span:nth-child(2){position:relative;height:10px;border-radius:5px;background:var(--track,var(--border))}.kt-es u{position:absolute;top:0;height:10px;border-radius:5px;background:var(--k)}.kt-es b{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.kt-im{background:linear-gradient(150deg,color-mix(in srgb,var(--accent) 94%,#000),color-mix(in srgb,var(--accent) 48%,#000));color:#fff;border:0;border-radius:16px;padding:18px;display:grid;gap:16px}.kt-im p{margin:0}.kt-im .kt-m{color:rgba(255,255,255,.86)}
.kt-bars{display:flex;gap:8px;align-items:end;height:96px}.kt-bars i{flex:1;border-radius:6px 6px 0 0;background:#fff}.kt-bars i.v{background:rgba(255,255,255,.25)}.kt-jj{display:flex;gap:8px;font-size:13px;margin-top:-10px}.kt-jj span{flex:1;text-align:center;min-height:38px}
.kt-fr{width:100%;max-width:520px;margin:auto;display:block}.kt-fr text{font-family:system-ui,sans-serif;font-weight:650;text-anchor:middle}
.kt-shoe{width:52px;height:52px;flex:none;border-radius:14px;display:grid;place-items:center;background:var(--k);color:#fff}.kt-shoe svg{width:34px;height:34px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.kt-shoe .f{fill:#fff;fill-opacity:.32;stroke:none}
.kt-pair{display:flex;gap:12px;align-items:center}.kt-pair>div{flex:1;min-width:0;display:grid;gap:6px}.kt-wi{color:var(--warn-ink,var(--text));font-size:14px;font-weight:600}
.kt-det{border-top:1px solid var(--border);padding-top:10px}.kt-det summary{cursor:pointer;font-weight:600;font-size:14px;color:var(--accent-ink);min-height:32px;display:flex;align-items:center}
.kt-f{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px 10px;padding:8px 0;align-items:end}.kt-f label{display:grid;gap:4px;font-size:13px;color:var(--muted)}.kt-f .l{grid-column:1/-1}.kt-f input{min-height:44px;width:100%;box-sizing:border-box;padding:8px 10px;border-radius:10px;border:1px solid var(--border);background:var(--surface-2);color:var(--text);font:16px system-ui,-apple-system,sans-serif}.kt-f+.kt-f{border-top:1px solid var(--border);padding-top:14px}.kt-err{color:var(--critical,var(--bad));font-size:13px;margin:0}
.kt-voile{position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;animation:kt-a .2s}.kt-feu{background:var(--surface);color:var(--text);border-radius:24px 24px 0 0;padding:22px 18px calc(18px + env(safe-area-inset-bottom,0px));width:100%;max-width:520px;max-height:88vh;overflow:auto;box-sizing:border-box;display:grid;gap:16px;animation:kt-u .28s ease-out;overscroll-behavior:contain}@media(min-width:640px){.kt-voile{align-items:center}.kt-feu{border-radius:24px}}
@keyframes kt-a{from{opacity:0}}@keyframes kt-u{from{transform:translateY(40px)}}@media(prefers-reduced-motion:reduce){.kt-voile,.kt-feu{animation:none}}
.kt-nv{display:flex;gap:12px;align-items:center}.kt-nv .kt-m{line-height:1.3}.kt-hv{border-top:1px solid var(--border);padding:10px 0}.kt-go{min-height:48px;border-radius:12px;border:0;background:var(--accent);color:#fff;font:650 16px system-ui,-apple-system,sans-serif;cursor:pointer}.kt-old{min-height:44px;border-radius:12px;border:1px solid var(--border);background:none;color:var(--text);font:600 15px system-ui,-apple-system,sans-serif;cursor:pointer}
.kt-o:focus-visible,.kt-go:focus-visible,.kt-old:focus-visible{outline:3px solid var(--accent-ink);outline-offset:2px}
.kt-bl{--h:132px;display:grid;gap:8px;width:100%;min-width:0;--mut:var(--muted)}.kt-bl .hd>b{display:flex;justify-content:space-between;align-items:baseline;gap:10px;font-size:14px;font-weight:650;color:var(--text)}.kt-bl .hd small{font-size:12px;font-weight:400;color:var(--muted)}.kt-bl .hd span,.kt-bl .lg{font-size:12px;color:var(--text-2)}
.kt-bl .ch{position:relative;margin-left:34px;height:var(--h);margin-top:8px}.kt-bl .g{position:absolute;left:0;right:0;height:1px;background:var(--grid)}.kt-bl .g i{position:absolute;right:calc(100% + 8px);top:-8px;font:12px/16px system-ui,-apple-system,sans-serif;color:var(--muted);font-variant-numeric:tabular-nums}.kt-bl .g.z{background:var(--axis,var(--border))}
.kt-bl .cs{position:absolute;inset:0;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)}.kt-bl .cs button{position:relative;height:100%;min-width:0;min-height:0;padding:0;border:0;border-radius:0;background:none;color:inherit;font:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}.kt-bl .cs button:disabled{cursor:default;opacity:1}
.kt-bl .bd{position:absolute;left:0;right:0;background:color-mix(in srgb,var(--mut) 13%,transparent);border-block:1.5px dashed var(--mut);pointer-events:none}
.kt-bl .ba{position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:min(72%,22px);border-radius:5px 5px 0 0;background:linear-gradient(to bottom,var(--k),color-mix(in srgb,var(--k) 18%,transparent)) bottom/100% var(--h) no-repeat}.kt-bl .ba.v{height:6px;background:var(--axis,var(--border));border-radius:3px 3px 0 0}.kt-bl [aria-pressed=true] .ba{box-shadow:0 0 0 2px var(--surface),0 0 0 4px var(--text)}
.kt-bl .xs{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);margin-left:34px;text-align:center;font:12px/16px system-ui,-apple-system,sans-serif;color:var(--muted);font-variant-numeric:tabular-nums}.kt-bl .xs b{color:var(--text);font-weight:650}
.kt-bl .tp{display:none;position:absolute;z-index:3;width:max-content;padding:8px 10px;border-radius:8px;border:1px solid var(--axis,var(--border));background:var(--tip-bg,var(--surface));color:var(--text-2);font:12px/1.4 system-ui,-apple-system,sans-serif;text-align:left;pointer-events:none;box-shadow:0 4px 14px rgba(0,0,0,.18)}.kt-bl .tp b{display:block;color:var(--text)}.kt-bl .tp.l{left:0}.kt-bl .tp.r{right:0}.kt-bl .tp.c{left:50%;transform:translateX(-50%)}.kt-bl [aria-pressed=true] .tp{display:block}@media(hover:hover){.kt-bl .cs:not(:has([aria-pressed=true])) button:hover .tp{display:block}}
.kt-bl .lg{display:flex;flex-wrap:wrap;gap:4px 14px}.kt-bl .lg span{display:inline-flex;align-items:center;gap:6px}.kt-bl .lg i{width:10px;height:10px;border-radius:3px;background:var(--k)}.kt-bl .lg i.d{width:16px;height:0;border-radius:0;background:none;border-top:2px dashed var(--mut)}.kt-bl button:focus-visible{outline:2px solid var(--accent-ink);outline-offset:1px;border-radius:6px}
`;
const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const f1 = (x) => (Math.round(x * 10) / 10).toLocaleString('fr-FR');
const ICN = {
f:['Footing','easy','<path class="f" d="M3 16.500V8c2 1.500 4.500 1 5.500-1.500l6 5.500 4 1c1.700.4 2.500 1.600 2.500 3.500z"/><path d="M3 16.500V8c2 1.500 4.500 1 5.500-1.500l6 5.500 4 1c1.700.4 2.500 1.600 2.500 3.500zM3 19.500h18M10.300 11.600l1.700-1.600M12.900 13.900l1.700-1.600"/>'],
l:['Sortie longue','long','<path d="M7 19.800h10a3.200 3.200 0 0 0 0-6.400H7.300a3.100 3.100 0 0 1 0-6.200h3.200"/><circle class="d" cx="4.600" cy="19.800" r="2.200"/><path class="d" fill-rule="evenodd" d="M17.300 11.300c-2.600-2.600-3.900-4.400-3.900-6.100a3.900 3.900 0 0 1 7.800 0c0 1.700-1.300 3.500-3.900 6.100zM17.300 6.700a1.500 1.500 0 1 0 0-3 1.500 1.500 0 0 0 0 3z"/>'],
s:['Seuil','q','<path class="f" d="M3.500 18a8.500 8.500 0 1 1 17 0z"/><path d="M3.500 18a8.500 8.500 0 1 1 17 0M12 17.500l3.800-5M7 12.600l.9.8M12 9.500v1"/><circle class="d" cx="12" cy="17.500" r="1.700"/>'],
r:['Fractionné','q','<rect class="f" x="2" y="5.500" width="20" height="13" rx="6.500"/><rect x="2" y="5.500" width="20" height="13" rx="6.500"/><rect x="6" y="9.500" width="12" height="5" rx="2.500"/><path d="M12 14.500v4"/>'],
a:['Variations','q','<path class="f" d="M2 19v-4l4-7 4 7 4-10 4 10 4-4v8z"/><path d="M2 15l4-7 4 7 4-10 4 10 4-4"/>'],
v:['VMA','q','<path class="f" d="M13.500 2.500L5 13.500h6l-1 8 9-11.500h-6.200z"/><path d="M13.500 2.500L5 13.500h6l-1 8 9-11.500h-6.200z"/>'],
t:['Test','test','<circle class="f" cx="12" cy="14" r="7.500"/><circle cx="12" cy="14" r="7.500"/><path d="M12 14V9.800M9.500 2.500h5M12 2.500v4M18.300 6.700l1.200 1.200"/>'],
c:['Course','or','<path class="f" d="M7 2.500h4l2 6-3 1.500zM17 2.500h-4l-2 6 3 1.500z"/><path d="M7 2.500l3.200 7M17 2.500l-3.200 7M11 2.500l1 2.500 1-2.500M7 2.500h4M13 2.500h4"/><circle class="f" cx="12" cy="15.500" r="6"/><circle cx="12" cy="15.500" r="6"/><path class="d" d="M12 12.300l1 2 2.200.3-1.600 1.500.4 2.200-2-1.100-2 1.100.4-2.200-1.600-1.500 2.200-.3z"/>'],
m:['Renfo','mu','<path class="f" d="M5 7h3v10H5zM16 7h3v10h-3z"/><path d="M5 7h3v10H5zM16 7h3v10h-3zM8 12h8M2.500 10v4M21.500 10v4"/>']};
const VV = { easy: '#138553', long: '#2567c4', q: '#d04c14', test: '#6a4fd0', mu: '#565e65', or: '#e09600' };
const icon = (k, done, label) => `<span class="sic${done ? ' dn' : ''}${k === 'c' ? ' go' : ''}" style="--v:${VV[ICN[k][1]]}" role="img" aria-label="${esc((label || ICN[k][0]) + (done ? ', faite' : ''))}"${label ? ` title="${esc(label)}"` : ''}><svg viewBox="0 0 24 24">${ICN[k][2]}</svg></span>`;
const MEDAL = '<svg class="tr" viewBox="0 0 160 150" role="img" aria-label="Médaille d\'or"><defs><linearGradient id="md1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6c8"/><stop offset=".35" stop-color="#ffd02e"/><stop offset=".7" stop-color="#d98e00"/><stop offset="1" stop-color="#ffe27a"/></linearGradient><linearGradient id="md2" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff0a8"/><stop offset=".5" stop-color="#f0a800"/><stop offset="1" stop-color="#b87400"/></linearGradient></defs><path d="M48 0h26l16 50-20 10z" fill="#c43d12"/><path d="M112 0H86L70 50l20 10z" fill="#e8622a"/><circle cx="80" cy="98" r="46" fill="url(#md2)"/><circle cx="80" cy="98" r="38" fill="url(#md1)" stroke="#a86a00" stroke-width="1.500"/><path d="M80 72l7.600 15.400 17 2.500-12.300 12 2.900 16.900L80 115.8l-15.200 8 2.900-16.900-12.300-12 17-2.500z" fill="#a86400"/></svg>';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Confettis : partent de l'endroit touché (du bouton au clavier).
const ptOf = (e, t) => { const q = t.getBoundingClientRect(); return e.detail ? [e.clientX, e.clientY] : [q.left + q.width / 2, q.top + q.height / 2]; };
const fete = ([x, y]) => { if (calm) return; for (let i = 0; i < 30; i++) { const s = document.createElement('i'), a = Math.random() * 6.28, d = 70 + Math.random() * 130; s.className = 'cf';
s.style.cssText = `left:${x}px;top:${y}px;background:${[VV.easy, VV.q, VV.long, '#ffc91a'][i % 4]};--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d + 40}px;--r:${Math.random() * 500}deg`; document.body.append(s); setTimeout(() => s.remove(), 1200); } };

// ---------- Objectif en fourchette ----------
// { lo, hi, goal } en secondes, goalTxt, fmt(s), src : [[nom, texte, de, à, couleur]] facultatif.
const gauge = ({ lo, hi, goal, goalTxt, fmt, src }) => {
const ends = [lo, hi, goal].filter((x) => isFinite(x)), a = Math.min(...ends), b = Math.max(...ends), pad = Math.max(60, (b - a) * 0.22), X = (t) => (t - a + pad) / (b - a + 2 * pad) * 100;
const one = hi - lo < 30, g = isFinite(goal), gl = Math.max(24, Math.min(76, X(goal))), near = X(hi) - X(lo) < 26;
return `<div class="kt-g" role="img" aria-label="${one ? `Estimé ${fmt(lo)}` : `Entre ${fmt(lo)} et ${fmt(hi)}`}${g ? `, objectif ${goalTxt}` : ''}"><span class="gb"></span><span class="z" style="left:${X(lo)}%;width:${Math.max(2, X(hi) - X(lo))}%"></span>${g ? `<span class="o" style="left:${X(goal)}%"></span><b style="left:${gl}%">Objectif ${goalTxt}</b>` : ''}${one ? `<i style="left:${Math.max(16, Math.min(84, X(lo)))}%">Estimé ${fmt(lo)}</i>` : `<i style="left:${X(lo)}%${near ? ';transform:translateX(-90%)' : ''}">${fmt(lo)}</i><i style="left:${X(hi)}%${near ? ';transform:translateX(-10%)' : ''}">${fmt(hi)}</i>`}</div>
${(src || []).map(([n, t, x, y, k]) => `<div class="kt-es"><span>${n}</span><span><u style="--k:${k};left:${X(Math.min(x, y)) - (x === y ? 1.5 : 0)}%;width:${x === y ? 3 : Math.max(3, X(y) - X(x))}%"></u></span><b>${t}</b></div>`).join('')}`; };

// ---------- Bilan de la semaine ----------
// w = { top, big, km: [7 valeurs, lundi → dimanche], lines: [[gras, texte, privé ?]] }. Les lignes « privé » ne vont jamais dans l'image.
const recap = (w, note) => { const mx = Math.max(...w.km, 1);
return `<div class="kt-im"><div><p class="kt-m">${esc(w.top)}</p><p class="kt-big">${esc(w.big)}</p></div>
<div class="kt-bars" aria-hidden="true">${w.km.map((k) => `<i class="${k ? '' : 'v'}" style="height:${k ? Math.max(6, k / mx * 100) : 4}%"></i>`).join('')}</div><div class="kt-jj">${w.km.map((k, i) => `<span>${'LMMJVSD'[i]}<br><b>${k ? f1(k) : ''}</b></span>`).join('')}</div>
${w.lines.map(([b, t]) => `<p><b>${esc(b)}</b> ${esc(t)}</p>`).join('')}</div>
<div class="kt-w g" style="margin-top:10px"><button type="button" class="btn primary" data-kt="share" style="min-height:46px">Partager l'image</button></div><p class="kt-m" data-ktmsg role="status" style="margin-top:8px">${note}</p>`; };
const recapImage = (w, app) => { const c = document.createElement('canvas'), W = c.width = 1080, H = c.height = 1350, x = c.getContext('2d');
// Couleur de l'appli, lue sur un élément réel (l'accent peut être personnalisé).
const p = document.createElement('i'); p.style.color = 'var(--accent)'; document.body.append(p); const rgb = (getComputedStyle(p).color.match(/[\d.]+/g) || [217, 89, 38]).slice(0, 3).map(Number); p.remove();
const sh = (k) => `rgb(${rgb.map((v) => Math.round(v * k)).join(',')})`, F = (s, b) => `${b || 700} ${s}px -apple-system,system-ui,"Segoe UI",sans-serif`;
const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, sh(0.94)); g.addColorStop(1, sh(0.48)); x.fillStyle = g; x.fillRect(0, 0, W, H);
x.fillStyle = 'rgba(255,255,255,.86)'; x.font = F(44, 500); x.fillText(w.top, 80, 170);
let s = 104; x.fillStyle = '#fff'; do { x.font = F(s, 750); s -= 4; } while (x.measureText(w.big).width > W - 160 && s > 50); x.fillText(w.big, 80, 290);
const mx = Math.max(...w.km, 1), bw = 104, gap = (W - 160 - 7 * bw) / 6, base = 860, max = 420; x.textAlign = 'center';
w.km.forEach((k, i) => { const h = k ? Math.max(24, k / mx * max) : 14, l = 80 + i * (bw + gap); x.fillStyle = k ? '#fff' : 'rgba(255,255,255,.25)'; x.beginPath(); if (x.roundRect) x.roundRect(l, base - h, bw, h, [16, 16, 0, 0]); else x.rect(l, base - h, bw, h); x.fill();
x.fillStyle = 'rgba(255,255,255,.86)'; x.font = F(38, 500); x.fillText('LMMJVSD'[i], l + bw / 2, base + 56); if (k) { x.fillStyle = '#fff'; x.font = F(40); x.fillText(f1(k), l + bw / 2, base + 108); } });
x.textAlign = 'left'; let y = 1070; w.lines.filter((l) => !l[2]).slice(0, 2).forEach(([b, t]) => { let z = 44; const txt = `${b} ${t}`; do { x.font = F(z, 600); z -= 2; } while (x.measureText(txt).width > W - 160 && z > 26); x.fillStyle = '#fff'; x.fillText(txt, 80, y); y += 72; });
x.fillStyle = 'rgba(255,255,255,.7)'; x.font = F(36, 500); x.fillText(app, 80, H - 70); return c; };
const shareRecap = (w, app, btn) => { const msg = btn.closest('.kt-rc') && btn.closest('.kt-rc').querySelector('[data-ktmsg]'), say = (t) => { if (msg) msg.textContent = t; };
const url = recapImage(w, app).toDataURL('image/png'), bin = atob(url.split(',')[1]), u8 = Uint8Array.from(bin, (c) => c.charCodeAt(0)), file = new File([u8], 'bilan-semaine.png', { type: 'image/png' });
if (navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file] }).catch((e) => { if (e.name !== 'AbortError') say('Le partage n\'a pas marché. Réessaie.'); }); return; }
const a = document.createElement('a'); a.href = url; a.download = 'bilan-semaine.png'; document.body.append(a); a.click(); a.remove(); say('Image téléchargée.'); };

// ---------- Frise : 5 semaines par ligne, en serpentin, la course au bout ----------
// { n semaines, done : dernière semaine faite, cur : index en cours ou -1, curTxt, marks : { index: [icône, texte] }, skip : Set d'index sans séance faite, name, label }
const frise = ({ n, done, cur, curTxt, marks, skip, name, label }) => { const m = n - 1, R = Math.max(1, Math.ceil(m / 5)), DX = 70, DY = 78, ARC = Math.PI * 39;
const X = (i) => { const r = Math.floor(i / 5), c = i % 5; return [40 + DX * (r % 2 ? 4 - c : c), 34 + r * DY]; };
let d = 'M40 34'; const yf = (R - 1) * DY + 34 + 114;
for (let r = 0; r < R; r++) { const last = r === R - 1, dir = r % 2 ? -1 : 1; if (!last) { d += ` H${dir > 0 ? 320 : 40} a39 39 0 0 ${dir > 0 ? 1 : 0} 0 ${DY}`; continue; }
if (m < 1) { d += ` V${yf}`; break; }
const [x, y] = X(m - 1), before = (180 - x) * dir; // distance restante jusqu'au milieu, dans le sens de la ligne
if (before > 0) d += ` H${180 - dir * 35} q${dir * 35} 0 ${dir * 35} 35 V${yf}`; else if (before === 0) d += ` H180 V${yf}`; else d += ` H${x} C${x + dir * 46} ${y} ${x + dir * 46} ${yf} ${x} ${yf} H180`; }
const len = (i) => Math.floor(i / 5) * (280 + ARC) + (i % 5) * DX, H = yf + 58;
const ico = (k, x, y, s) => `<svg x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICN[k][2].replaceAll('class="f"', 'fill="#fff" fill-opacity=".3" stroke="none"').replaceAll('class="d"', 'fill="#fff" stroke="none"')}</svg>`;
let h = `<path d="${d}" fill="none" stroke="var(--track,var(--border))" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`;
if (done >= n) h += `<path d="${d}" fill="none" stroke="var(--good)" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`; else if (done > 1) h += `<path d="${d}" fill="none" stroke="var(--good)" stroke-width="12" stroke-linecap="round" stroke-dasharray="${len(Math.min(done, m) - 1)} 99999"/>`;
const chk = (x, y, c) => `<path d="M${x - 5} ${y}l4 4 7-8" fill="none" stroke="${c || '#fff'}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
for (let i = 0; i < m; i++) { const [x, y] = X(i), k = marks[i], isC = i === cur;
if (k) h += `${isC ? `<circle cx="${x}" cy="${y}" r="25" fill="none" stroke="var(--accent)" stroke-width="4"/>` : ''}<circle cx="${x}" cy="${y}" r="21" fill="${i < done ? 'var(--good)' : VV[ICN[k[0]][1]]}"/>${ico(k[0], x, y, 25)}<text x="${x}" y="${y + 38}" font-size="13" fill="var(--text)">${esc(k[1])}</text>`;
else if (isC) h += `<circle cx="${x}" cy="${y}" r="18" fill="var(--accent)" stroke="var(--surface)" stroke-width="3"/><text x="${x}" y="${y + 5}" font-size="13" fill="#fff">S${i + 1}</text><text x="${x}" y="${y + 36}" font-size="13" fill="var(--accent-ink)">${curTxt || 'En cours'}</text>`;
else if (i < done) h += skip && skip.has(i) ? `<circle cx="${x}" cy="${y}" r="13" fill="var(--surface-2)" stroke="var(--good)" stroke-width="2"/><text x="${x}" y="${y + 4.5}" font-size="13" fill="var(--muted)">–</text>` : `<circle cx="${x}" cy="${y}" r="14" fill="var(--good)"/>${chk(x, y)}`;
else h += `<circle cx="${x}" cy="${y}" r="13" fill="var(--surface-2)" stroke="var(--track,var(--border))" stroke-width="2"/><text x="${x}" y="${y + 4.5}" font-size="13" fill="var(--muted)">${i + 1}</text>`; }
h += `<svg x="138" y="${yf - 46}" width="84" height="80" viewBox="0 0 160 150">${MEDAL.replace(/^<svg[^>]*>|<\/svg>$/g, '').replace(/md1/g, 'md3').replace(/md2/g, 'md4')}</svg><text x="180" y="${yf + 48}" font-size="14" fill="var(--t-race-ink,var(--text))">${esc(name)}</text>`;
return `<svg class="kt-fr" viewBox="-8 4 376 ${H}" role="img" aria-label="${esc(label)}">${h}</svg>`; };

// ---------- Chaussures ----------
// État gardé sur le téléphone : { pairs: [{ id, n, k0, max }], of: { idSortie: [idPaire ou 0, km] }, cur, pre: [préfixes déjà vus] }.
// runs = sorties faites, de la plus ancienne à la plus récente : { id, km, label }. Les km sont gardés avec la sortie : ils restent même si elle sort des données.
const SHC = ['#2567c4', '#d04c14', '#138553', '#6a4fd0'];
const shoes = ({ load, save }) => { let runs = [], pre = '', own = false, open = '', err = '';
const S = () => { const s = load(); return s && Array.isArray(s.pairs) ? { cur: 0, ...s, of: s.of || {}, pre: s.pre || [] } : { pairs: [], of: {}, cur: 0, pre: [] }; };
const kmOf = (s, p) => p.k0 + Object.values(s.of).reduce((a, v) => a + (v && v[0] === p.id ? Number(v[1]) || 0 : 0), 0);
// Toute nouvelle sortie part sur la paire en cours. Celles d'avant le premier usage ne comptent pas (elles sont dans les km de départ).
// pre : préfixe des identifiants. own : la liste est complète, une sortie absente a été décochée.
const sync = (list, p, o) => { runs = list; pre = p; own = !!o; const s = S(); if (!s.pairs.length) return; let ch = false; const ids = new Set(runs.map((r) => r.id)), first = !s.pre.includes(pre);
if (first) { s.pre.push(pre); ch = true; }
runs.forEach((r) => { const v = s.of[r.id]; if (!v) { s.of[r.id] = [first ? 0 : s.cur, r.km]; ch = true; } else if (Math.abs(v[1] - r.km) > 0.05) { v[1] = r.km; ch = true; } });
if (own) Object.keys(s.of).forEach((k) => { if (k.startsWith(pre) && !ids.has(k)) { delete s.of[k]; ch = true; } });
if (ch) save(s); };
const worn = () => { const s = S(); return s.pairs.filter((p) => p.id === s.cur && kmOf(s, p) >= p.max).map((p) => ({ n: p.n, km: Math.round(kmOf(s, p)) })); };
const html = () => { const s = S(), last = runs[runs.length - 1], v = last && s.of[last.id];
const form = `<details class="kt-det" data-ktd="add"${open === 'add' || !s.pairs.length ? ' open' : ''}><summary>Ajouter une paire</summary><div class="kt-f" data-ktadd><label class="l">Nom<input name="n" maxlength="30" autocomplete="off" placeholder="Paire bleue"></label><label>Km déjà faits<input name="k0" inputmode="numeric" value="0"></label><label>Alerte à (km)<input name="max" inputmode="numeric" value="600"></label><button type="button" class="btn primary l" data-kt="add" style="min-height:44px">Ajouter</button></div>${err ? `<p class="kt-err" role="alert">${err}</p>` : ''}</details>`;
return `<div class="kt-st">${s.pairs.map((p, i) => { const k = Math.round(kmOf(s, p)), c = k >= p.max - 100; return `<div class="kt-pair"><span class="kt-shoe" style="--k:${SHC[i % 4]}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICN.f[2]}</svg></span><div><div class="kt-r"><b>${esc(p.n)}</b><b style="white-space:nowrap">${k} km</b></div><div class="kt-sh" style="--k:${c ? 'var(--warning,var(--warn))' : SHC[i % 4]}"><i style="width:${Math.min(100, k / p.max * 100)}%"></i></div>${k >= p.max ? `<span class="kt-wi">Usée : ${k - p.max} km de trop</span>` : c ? `<span class="kt-wi">Bientôt usée : encore ${p.max - k} km</span>` : ''}</div></div>`; }).join('')}
${s.pairs.length && last ? `<p class="kt-m">Paire de la dernière sortie (${esc(last.label)})</p><div class="kt-w g">${s.pairs.map((p) => `<button type="button" class="kt-o" data-kt="pick" data-id="${p.id}" aria-pressed="${!!v && v[0] === p.id}">${esc(p.n)}</button>`).join('')}</div>` : ''}
${s.pairs.length ? '<p class="kt-m">Les prochaines sorties comptent sur la dernière paire choisie. Alerte à 600 km (mon choix), réglable par paire.</p>' : '<p class="kt-m">Ajoute ta paire : ses km montent tout seuls après chaque sortie.</p>'}${form}
${s.pairs.length ? `<details class="kt-det" data-ktd="ed"${open === 'ed' ? ' open' : ''}><summary>Modifier mes paires</summary>${s.pairs.map((p) => `<div class="kt-f" data-kted="${p.id}"><label class="l">Nom<input name="n" maxlength="30" value="${esc(p.n)}"></label><label>Km avant l'appli<input name="k0" inputmode="numeric" value="${p.k0}"></label><label>Alerte à (km)<input name="max" inputmode="numeric" value="${p.max}"></label><button type="button" class="btn sm l" data-kt="del" data-id="${p.id}">Supprimer cette paire</button></div>`).join('')}</details>` : ''}</div>`; };
const num = (v, lo, hi) => { const x = Math.round(Number(String(v).replace(',', '.'))); return x >= lo && x <= hi ? x : NaN; };
const bind = (el) => { if (!el) return; const draw = () => { el.innerHTML = html(); }; draw();
el.addEventListener('toggle', (e) => { const k = e.target.dataset && e.target.dataset.ktd; if (k) open = e.target.open ? k : open === k ? '' : open; }, true);
el.addEventListener('change', (e) => { const b = e.target.closest('[data-kted]'); if (!b) return; const s = S(), p = s.pairs.find((x) => x.id === Number(b.dataset.kted)); if (!p) return; const v = e.target.value;
if (e.target.name === 'n') { if (v.trim()) p.n = v.trim(); } else { const x = e.target.name === 'k0' ? num(v, 0, 5000) : num(v, 100, 3000); if (isFinite(x)) p[e.target.name] = x; } save(s); draw(); });
el.addEventListener('click', (e) => { const b = e.target.closest('[data-kt]'); if (!b) return; const s = S(), a = b.dataset.kt, id = Number(b.dataset.id); err = '';
if (a === 'add') { const f = b.closest('[data-ktadd]'), q = (n) => f.querySelector(`[name=${n}]`).value, n = q('n').trim(), k0 = num(q('k0') || 0, 0, 5000), max = num(q('max') || 600, 100, 3000);
if (!n || !isFinite(k0) || !isFinite(max)) { err = !n ? 'Donne un nom à la paire.' : 'Km déjà faits : 0 à 5000. Alerte : 100 à 3000.'; open = 'add'; const p = f.parentElement.querySelector('.kt-err'); if (p) p.textContent = err; else f.insertAdjacentHTML('afterend', `<p class="kt-err" role="alert">${err}</p>`); return; }
const nid = s.pairs.reduce((m, p) => Math.max(m, p.id), 0) + 1; s.pairs.push({ id: nid, n, k0, max }); if (!s.cur) s.cur = nid; open = ''; save(s); sync(runs, pre, own); draw(); return; }
if (a === 'pick') { const l = runs[runs.length - 1], v = s.of[l.id], off = v && v[0] === id; s.of[l.id] = [off ? 0 : id, l.km]; if (!off) s.cur = id; save(s); draw(); return; }
if (a === 'del') { if (!b.dataset.ok) { b.dataset.ok = '1'; b.textContent = 'Confirmer : effacer cette paire et ses km ?'; b.classList.add('danger'); return; }
s.pairs = s.pairs.filter((p) => p.id !== id); Object.values(s.of).forEach((v) => { if (v[0] === id) v[0] = 0; }); if (s.cur === id) s.cur = s.pairs.length ? s.pairs[s.pairs.length - 1].id : 0; if (!s.pairs.length) { s.of = {}; s.pre = []; open = ''; } save(s); draw(); } }); };
return { sync, bind, worn }; };

// ---------- Quoi de neuf ----------
// news = [{ v, d, items: [[icône, titre, texte]], more, fix, old }], de la plus récente à la plus ancienne. Une version « 1.x.y » n'y figure pas.
const cmp = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); return x[0] - y[0] || x[1] - y[1]; };
const openNews = (news, from) => { const back = document.activeElement, fresh = from ? news.filter((n) => n.items && cmp(n.v, from) > 0) : news.filter((n) => n.items).slice(0, 1), top = fresh[0]; if (!top) return;
const items = fresh.flatMap((n) => n.items).slice(0, 3), left = fresh.flatMap((n) => n.items).length - items.length, more = fresh.map((n) => n.more).filter(Boolean), fix = fresh.reduce((a, n) => a + (n.fix || 0), 0);
const el = document.createElement('div'); el.className = 'kt-voile'; el.innerHTML = `<div class="kt-feu" role="dialog" aria-modal="true" aria-label="Quoi de neuf" tabindex="-1"><div><p class="kt-m">Version ${esc(top.v)}</p><p class="kt-big">Quoi de neuf</p></div><div class="kt-st">${items.map(([k, t, x]) => `<div class="kt-nv">${icon(k)}<div><p class="kt-b">${esc(t)}</p><p class="kt-m">${esc(x)}</p></div></div>`).join('')}${more.length || left ? `<p class="kt-m">${more.length ? `Aussi : ${esc(more.join(', '))}.` : `Et ${left} autre${left > 1 ? 's' : ''}.`}</p>` : ''}${fix ? `<p class="kt-m">Et ${fix} correction${fix > 1 ? 's' : ''}.</p>` : ''}</div>
<button type="button" class="kt-go">C'est parti</button><button type="button" class="kt-old" aria-expanded="false">Versions précédentes</button><div hidden>${news.filter((n) => !fresh.includes(n)).map((n) => `<div class="kt-hv"><p class="kt-b">${esc(n.v)} <span class="kt-m">${esc(n.d)}</span></p><p class="kt-m">${esc(n.old || (n.items || []).map((i) => i[1]).join(', '))}</p></div>`).join('')}</div></div>`;
const box = el.firstElementChild, old = el.querySelector('.kt-old'), ov = document.documentElement.style.overflow; document.body.append(el); document.documentElement.style.overflow = 'hidden'; box.focus({ preventScroll: true });
const close = () => { document.removeEventListener('keydown', keys, true); document.documentElement.style.overflow = ov; el.remove(); if (back && back.isConnected && back.focus) back.focus({ preventScroll: true }); };
const keys = (e) => { if (e.key === 'Escape') { e.preventDefault(); close(); } else if (e.key === 'Tab') { const f = [...box.querySelectorAll('button')], i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? f.length - 1 : 1)) % f.length].focus(); } };
document.addEventListener('keydown', keys, true);
el.addEventListener('click', (e) => { if (e.target === el || e.target.closest('.kt-go')) close(); else if (e.target.closest('.kt-old')) { const h = old.nextElementSibling; h.hidden = !h.hidden; old.setAttribute('aria-expanded', String(!h.hidden)); if (!h.hidden) h.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); } }); };
// Une seule fois par version. Nouvel utilisateur (known = false) : on retient la version, sans message.
const autoNews = (news, { seen, setSeen, known, base }) => { const v = news[0].v; if (seen === v) return; setSeen(v); if (!known) return; const from = seen || base; if (cmp(v, from) > 0) openNews(news, from); };

// ---------- Blocs d'une séance ----------
// Un par barre, dans le style des autres graphiques (barre haute = plus vite, cible en pointillés).
// v : temps de chaque bloc en secondes (0 = vide) ; lo, hi : cible (nombre, ou un par bloc), facultative ; u : unité (« /km » ou rien).
// tol : marge acceptée autour de la cible ; tip(i) : lignes de la bulle ; sel : barre ouverte ; act : attributs du bouton d'une barre (sinon la bulle s'ouvre toute seule).
const mss = (x) => { x = Math.round(x); return `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`; };
const blocs = ({ v, lo, hi, tol = .5, u = '', tip, sel = -1, act, k = 'var(--accent)', title = 'Tes blocs', avg }) => {
const n = v.length, L = (i) => (Array.isArray(lo) ? lo[i] : lo), H = (i) => (Array.isArray(hi) ? hi[i] : hi), tg = lo != null, ok = v.filter((x) => x > 0);
const inn = (i) => !tg || (v[i] >= L(i) - tol && v[i] <= H(i) + tol), all = [...ok, ...(tg ? v.flatMap((_, i) => [L(i), H(i)]) : [])]; if (!all.length) all.push(60, 120);
const a = Math.min(...all), b = Math.max(...all), st = [2, 5, 10, 15, 20, 30, 60, 120, 300].find((x) => (b - a) / x <= 2.6) || 600, top = Math.floor((a - st * .15) / st) * st, bot = Math.ceil((b + st * .5) / st) * st, y = (x) => (bot - x) / (bot - top) * 100;
const ticks = []; for (let x = top; x <= bot; x += st) ticks.push(x);
const few = n <= 6, one = tg && !Array.isArray(lo), good = v.filter((x, i) => x > 0 && inn(i)).length, m = avg != null ? avg : ok.reduce((s, x) => s + x, 0) / (ok.length || 1);
return `<div class="kt-bl" style="--k:${k}"><div class="hd"><b>${title}<small>haut = plus vite</small></b><span>${ok.length ? `Moyenne ${mss(m)}${u}${tg ? ` · ${good} sur ${ok.length} dans la cible` : ''}` : 'Rien de rempli pour l\'instant'}</span></div>
<div class="ch">${ticks.map((x) => `<div class="g${x === bot ? ' z' : ''}" style="bottom:${y(x)}%"><i>${mss(x)}</i></div>`).join('')}${one ? `<div class="bd" style="bottom:${y(hi)}%;height:${y(lo) - y(hi)}%"></div>` : ''}
<div class="cs">${v.map((x, i) => { const t = x > 0 && tip ? tip(i) : null, h = Math.max(3, y(x)); return `<button type="button" ${act ? act(i) : 'data-ktb'} aria-pressed="${i === sel}" aria-label="Bloc ${i + 1}${x > 0 ? ` : ${mss(x)}${u}${inn(i) ? '' : ', hors cible'}` : ', vide'}">${tg && !one ? `<span class="bd" style="bottom:${y(H(i))}%;height:${y(L(i)) - y(H(i))}%"></span>` : ''}<span class="ba${x > 0 ? '' : ' v'}"${x > 0 ? ` style="height:${h}%"` : ''}></span>${t ? `<span class="tp ${i < n / 3 ? 'l' : i >= n * 2 / 3 ? 'r' : 'c'}" style="bottom:calc(${Math.min(h, 62)}% + 8px)"><b>Bloc ${i + 1}</b>${t.map((z) => `<span style="display:block">${z}</span>`).join('')}</span>` : ''}</button>`; }).join('')}</div></div>
<div class="xs" aria-hidden="true">${v.map((x, i) => `<span>${few && x > 0 ? `<b>${mss(x)}</b>` : i + 1}</span>`).join('')}</div>
<div class="lg"><span><i></i>${u ? 'Allure du bloc' : 'Temps du bloc'}</span>${tg ? `<span><i class="d"></i>Cible${one ? ` ${mss(lo)} à ${mss(hi)}` : ' de chaque bloc'}</span>` : ''}</div></div>`; };
document.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-ktb]'), on = b && b.getAttribute('aria-pressed') === 'true';
document.querySelectorAll('[data-ktb][aria-pressed=true]').forEach((x) => x.setAttribute('aria-pressed', 'false')); if (b && !on) b.setAttribute('aria-pressed', 'true'); });
return { esc, ICN, VV, icon, MEDAL, calm, ptOf, fete, gauge, recap, recapImage, shareRecap, frise, shoes, blocs, openNews, autoNews };
})();

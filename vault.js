// Carnet partagé : notes, gels, chaussures et check-list, chiffrés dans private.json.
// Le dépôt est public : le fichier est illisible sans le code secret, créé ici au hasard (80 bits)
// et gardé seulement dans le localStorage de chaque appareil. Le code n'est jamais envoyé.
// Fusion à trois : « base » = dernier état partagé connu ; ce qui diffère de la base est à envoyer.
(function () {
  'use strict';
  var FILE = 'https://api.github.com/repos/julesjg8/Marathon-moorea-Jules/contents/private.json';
  var ABC = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', ITER = 200000;
  var state = 'off', lastErr = '', busy = null, timer = 0, dk = null, box = null, form = '', msg = '';

  var ls = function (k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
  var put = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  var token = function () { try { return localStorage.getItem('ghSyncKey') || ''; } catch (e) { return ''; } };
  var code = function () { return ls('vaultCode', ''); };
  var same = function (a, b) { return JSON.stringify(a) === JSON.stringify(b); };

  // ----- État local <-> liste à plat { chemin: valeur } -----
  var flat = function () {
    var o = {}, n = ls('notes', {}), g = ls('gels', {}), s = ls('shoes', null);
    Object.keys(n).forEach(function (k) { o['n|' + k] = n[k]; });
    Object.keys(g).forEach(function (k) { o['g|' + k] = g[k]; });
    ls('check', []).forEach(function (i) { o['c|' + i] = 1; });
    if (s && s.pairs && s.pairs.length) {
      s.pairs.forEach(function (p) { o['p|' + p.id] = p; });
      Object.keys(s.of || {}).forEach(function (k) { o['o|' + k] = s.of[k]; });
      (s.pre || []).forEach(function (k) { o['q|' + k] = 1; });
      o.cur = s.cur || 0;
    }
    return o;
  };
  var unflat = function (o) {
    var n = {}, g = {}, c = [], s = { pairs: [], of: {}, pre: [], cur: o.cur || 0 };
    Object.keys(o).forEach(function (k) {
      var t = k.slice(0, 2), r = k.slice(2);
      if (t === 'n|') n[r] = o[k]; else if (t === 'g|') g[r] = o[k]; else if (t === 'c|') c.push(Number(r));
      else if (t === 'p|') s.pairs.push(o[k]); else if (t === 'o|') s.of[r] = o[k]; else if (t === 'q|') s.pre.push(r);
    });
    s.pairs.sort(function (a, b) { return a.id - b.id; });
    if (!s.pairs.some(function (p) { return p.id === s.cur; })) s.cur = s.pairs.length ? s.pairs[s.pairs.length - 1].id : 0;
    put('notes', n); put('gels', g); put('check', c.sort(function (a, b) { return a - b; }));
    put('shoes', s.pairs.length ? s : null);
  };
  var isShoe = function (k) { return /^(p\||o\||q\||cur$)/.test(k); };
  var diff = function (base, now) {
    var d = {};
    Object.keys(now).forEach(function (k) { if (!same(base[k], now[k])) d[k] = now[k]; });
    Object.keys(base).forEach(function (k) { if (!(k in now)) d[k] = null; });
    return d;
  };
  var apply = function (remote, base, ops) {
    var o = Object.assign({}, remote);
    Object.keys(ops).forEach(function (k) {
      if (ops[k] === null) { delete o[k]; return; }
      // Sortie comptée toute seule sur deux appareils : la version déjà partagée gagne.
      if (k.slice(0, 2) === 'o|' && !(k in base) && k in remote) return;
      o[k] = ops[k];
    });
    return o;
  };
  // Premier branchement d'un appareil qui a déjà des données : rien n'est perdu côté notes.
  var join = function (remote, now) {
    var o = Object.assign({}, remote), hasShoes = Object.keys(remote).some(isShoe);
    Object.keys(now).forEach(function (k) {
      if (isShoe(k)) { if (!hasShoes) o[k] = now[k]; return; }
      if (!(k in remote)) { o[k] = now[k]; return; }
      if (k.slice(0, 2) !== 'n|' || same(remote[k], now[k])) return;
      o[k] = remote[k].indexOf(now[k]) >= 0 ? remote[k] : now[k].indexOf(remote[k]) >= 0 ? now[k] : remote[k] + ', ' + now[k];
    });
    return o;
  };

  // ----- Chiffrement : PBKDF2 puis AES-GCM (un mauvais code est détecté au déchiffrement) -----
  var b64 = function (u) { var s = ''; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); };
  var un64 = function (t) { return Uint8Array.from(atob(t.replace(/\s/g, '')), function (c) { return c.charCodeAt(0); }); };
  var rnd = function (n) { return crypto.getRandomValues(new Uint8Array(n)); };
  var keyFor = function (c, salt) {
    if (dk && dk.c === c && dk.s === salt) return dk.p;
    var p = crypto.subtle.importKey('raw', new TextEncoder().encode(c), 'PBKDF2', false, ['deriveKey']).then(function (m) {
      return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: un64(salt), iterations: ITER }, m, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    });
    dk = { c: c, s: salt, p: p }; return p;
  };
  var lock = function (c, obj, rev, salt) {
    var iv = rnd(12); salt = salt || b64(rnd(16));
    return keyFor(c, salt).then(function (k) { return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, new TextEncoder().encode(JSON.stringify(obj))); })
      .then(function (d) { return { v: 1, rev: rev, salt: salt, iv: b64(iv), data: b64(new Uint8Array(d)) }; });
  };
  var isEnv = function (e) { return !!(e && e.v === 1 && e.salt && e.iv && e.data); };
  var unlock = function (c, e) {
    return keyFor(c, e.salt).then(function (k) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(e.iv) }, k, un64(e.data)); })
      .then(function (d) { return JSON.parse(new TextDecoder().decode(d)); }, function () { throw new Error('code'); });
  };
  var newCode = function () { return Array.from(rnd(16), function (b) { return ABC[b & 31]; }).join(''); };
  var clean = function (t) { return String(t).toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1').replace(/[^0-9A-Z]/g, ''); };
  var pretty = function (c) { return c.replace(/(.{4})(?=.)/g, '$1-'); };

  // ----- GitHub -----
  var gh = function (method, body) {
    return fetch(FILE + (body ? '' : '?ref=main'), { method: method, body: body && JSON.stringify(body), cache: 'no-store', headers: { Authorization: 'Bearer ' + token(), Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } });
  };
  var read = function () {
    return gh('GET').then(function (r) {
      if (r.status === 404) return { sha: null, env: null };
      if (!r.ok) throw r.status;
      return r.json().then(function (j) { var e = null; try { e = JSON.parse(new TextDecoder().decode(un64(j.content))); } catch (x) { /* vérifié dessous */ } if (!isEnv(e)) throw new Error('fichier'); return { sha: j.sha, env: e }; });
    });
  };
  var write = function (env, sha) {
    var b = { message: 'Carnet', content: b64(new TextEncoder().encode(JSON.stringify(env) + '\n')), branch: 'main' };
    if (sha) b.sha = sha;
    return gh('PUT', b).then(function (r) { if (!r.ok) throw r.status; });
  };
  var why = function (e) {
    if (e === 401 || e === 403) return 'Ta clé GitHub ne peut pas écrire. Ajoute-lui la permission « Contents : Read and write ».';
    if (e && e.message === 'code') return 'Ce code n\'ouvre pas ton carnet.';
    if (e && e.message === 'fichier') return 'Le carnet partagé est illisible. Rien n\'a été modifié.';
    return typeof e === 'number' ? 'GitHub ne répond pas bien (erreur ' + e + '). Réessaie plus tard.' : 'Pas de connexion. Réessaie plus tard.';
  };

  // ----- À l'ouverture, avant app.js. Ne bloque jamais l'app. -----
  var open = function (env) {
    var c = code(); if (!c) return Promise.resolve();
    state = 'on';
    if (!isEnv(env)) return Promise.resolve();
    var b = ls('vaultBase', { rev: 0, o: {} });
    if (env.rev < b.rev) return Promise.resolve(); // copie en retard
    return unlock(c, env).then(function (remote) {
      unflat(apply(remote, b.o, diff(b.o, flat()))); put('vaultBase', { rev: env.rev, o: remote });
    }).catch(function () { state = 'bad'; });
  };

  var pending = function () { return Object.keys(diff(ls('vaultBase', { o: {} }).o, flat())).length; };
  var push = function () {
    clearTimeout(timer); timer = 0;
    if (state !== 'on' || !token() || !pending()) { draw(); return Promise.resolve(); }
    if (busy) return busy.then(push);
    var c = code(), attempt = function (n) {
      var b = ls('vaultBase', { rev: 0, o: {} }), now = flat(), ops = diff(b.o, now);
      return read().then(function (cur) {
        return (cur.env ? unlock(c, cur.env) : Promise.resolve({})).then(function (remote) {
          var rev = Math.max(b.rev, cur.env ? cur.env.rev : 0) + 1;
          return lock(c, apply(remote, b.o, ops), rev, cur.env && cur.env.salt).then(function (env) { return write(env, cur.sha); })
            // La base n'avance que de ce que cet appareil connaît ; le reste arrive à la prochaine ouverture.
            .then(function () { put('vaultBase', { rev: rev, o: now }); });
        });
      }).catch(function (e) { if ((e === 409 || e === 422) && n < 3) return attempt(n + 1); throw e; });
    };
    lastErr = '';
    busy = attempt(0).catch(function (e) { if (e && e.message === 'code') state = 'bad'; lastErr = why(e); }).then(function () { busy = null; draw(); });
    draw(); return busy;
  };
  var changed = function () { if (state !== 'on') return; clearTimeout(timer); timer = setTimeout(push, 4000); draw(); };
  document.addEventListener('visibilitychange', function () { if (document.hidden && timer) push(); });
  window.addEventListener('online', function () { push(); });

  // ----- Créer ou saisir le code -----
  var create = function (replace) {
    return read().then(function (cur) {
      if (cur.env && !replace) { form = 'join'; msg = 'Un carnet existe déjà : entre son code.'; draw(); return; }
      var c = newCode(), now = flat(), rev = (cur.env ? cur.env.rev : 0) + 1;
      // Le code est gardé avant l'envoi : si la réponse se perd, le carnet reste lisible.
      if (!put('vaultCode', c) || !put('vaultBase', { rev: 0, o: {} })) throw new Error('stockage');
      return lock(c, now, rev).then(function (env) { return write(env, cur.sha); }).then(function () {
        put('vaultBase', { rev: rev, o: now }); state = 'on'; form = 'show'; msg = ''; lastErr = ''; draw();
      }, function (e) { if (typeof e === 'number') { localStorage.removeItem('vaultCode'); localStorage.removeItem('vaultBase'); } else { state = 'on'; form = 'show'; } throw e; });
    });
  };
  var enter = function (t) {
    var c = clean(t);
    if (c.length !== 16) return Promise.reject(new Error('long'));
    return read().then(function (cur) {
      if (!cur.env) throw new Error('vide');
      return unlock(c, cur.env).then(function (remote) {
        unflat(join(remote, flat())); put('vaultCode', c); put('vaultBase', { rev: cur.env.rev, o: remote });
        location.reload();
      });
    });
  };

  // ----- Carte « Carnet partagé » (Données) -----
  var draw = function () {
    if (!box) return;
    var had = box.contains(document.activeElement) && document.activeElement.name === 'code'; if (had && form === 'join' && !msg) return;
    var typed = (box.querySelector('[name=code]') || {}).value || '', h = '';
    if (state === 'on') {
      var n = pending();
      h = '<p class="kt-b" role="status">' + (busy ? 'Envoi…' : n ? 'Pas encore envoyé' : 'À jour ✓') + '</p>' +
        '<p class="kt-m">Notes, gels, chaussures et check-list, chiffrés. Tes autres appareils les voient à leur prochaine ouverture.</p>' +
        (form === 'show' ? '<p class="vt-code" aria-label="Ton code secret">' + pretty(code()) + '</p><p class="kt-m">Garde-le dans ton gestionnaire de mots de passe, puis entre-le une fois sur chaque appareil. Ne le partage pas.</p><div class="kt-w g"><button type="button" class="kt-o" data-vt="copy">Copier</button><button type="button" class="kt-o" data-vt="hide">Masquer</button></div>'
          : '<div class="kt-w g"><button type="button" class="kt-o" data-vt="show">Voir mon code</button>' + (n && !busy ? '<button type="button" class="kt-o" data-vt="push">Envoyer</button>' : '') + '</div>');
      if (!token()) h += '<p class="kt-err">Il manque la clé GitHub sur cet appareil : tes changements ne partent pas.</p><button type="button" class="btn" data-vt="key">Ajouter la clé</button>';
    } else if (!token()) {
      h = '<p class="kt-m">Notes, gels, chaussures et check-list restent sur cet appareil. Pour les partager, il faut d\'abord la clé GitHub du bouton de synchro.</p><button type="button" class="btn primary" data-vt="key">Ajouter la clé</button>';
    } else {
      h = state === 'bad' ? '<p class="kt-err" role="alert">Le code a changé. Entre le nouveau pour reprendre le partage.</p>' : '<p class="kt-m">Partage tes notes, gels, chaussures et check-list entre tes appareils. Sans ton code, personne ne peut les lire.</p>';
      if (form === 'join' || state === 'bad') h += '<form class="kt-f"><label class="l">Code secret<input name="code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX-XXXX-XXXX"></label><button class="btn primary l">Ouvrir mon carnet</button></form>' +
        '<button type="button" class="kt-o" data-vt="lost">Code perdu</button>';
      else h += '<button type="button" class="btn primary" data-vt="new">Créer mon code</button><button type="button" class="kt-o" data-vt="join">J\'ai déjà un code</button>';
    }
    var e = msg || (state === 'on' ? lastErr : ''); if (e) h += '<p class="kt-err" role="alert">' + e + '</p>';
    box.innerHTML = '<div class="kt-st">' + h + '</div>';
    var i = box.querySelector('[name=code]'); if (i) { i.value = typed; if (had) i.focus({ preventScroll: true }); }
  };
  var wait = function (b, p) {
    b.disabled = true; msg = '';
    return p.catch(function (e) {
      var m = e && e.message;
      msg = m === 'long' ? 'Le code compte 16 lettres et chiffres.' : m === 'vide' ? 'Aucun carnet partagé : crée ton code sur ton premier appareil.' : m === 'stockage' ? 'Impossible d\'enregistrer le code (navigation privée ?).' : why(e);
    }).then(function () { b.disabled = false; draw(); });
  };
  var bind = function (el) {
    box = el; if (!box) return; draw();
    box.addEventListener('submit', function (e) { e.preventDefault(); wait(e.target.querySelector('button'), enter(e.target.code.value)); });
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-vt]'); if (!b) return; var a = b.dataset.vt; msg = '';
      if (a === 'new') wait(b, create(false));
      else if (a === 'join') { form = 'join'; draw(); box.querySelector('[name=code]').focus(); }
      else if (a === 'show' || a === 'hide') { form = a === 'show' ? 'show' : ''; draw(); }
      else if (a === 'push') push();
      else if (a === 'key') { if (window.openGhSetup) window.openGhSetup(); }
      else if (a === 'copy') { (navigator.clipboard ? navigator.clipboard.writeText(pretty(code())) : Promise.reject()).then(function () { b.textContent = 'Copié ✓'; }, function () { b.textContent = 'Copie-le à la main'; }); }
      else if (a === 'lost') {
        if (!b.dataset.ok) { b.dataset.ok = '1'; b.classList.add('danger'); b.textContent = 'Confirmer : repartir des notes de cet appareil ? Ce qui n\'est que sur les autres ne sera plus partagé.'; return; }
        wait(b, create(true));
      }
    });
  };
  setTimeout(push, 5000);
  window.Vault = { open: open, changed: changed, bind: bind, push: push };
})();

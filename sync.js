// "Synchroniser maintenant": asks GitHub to run the Garmin sync workflow right away, then waits
// for the new data.json to be online and reloads the page.
// The GitHub key (fine-grained, this repository only, Actions read/write) is pasted once by the
// user and stays in this phone's localStorage. It is never sent anywhere but api.github.com.
(function () {
  'use strict';
  var REPO = 'julesjg8/Marathon-moorea-Jules';
  var WF = 'https://api.github.com/repos/' + REPO + '/actions/workflows/sync-garmin.yml';
  var KEY = 'ghSyncKey';
  var MAX_WAIT = 8 * 60000, EVERY = 15000;

  var getKey = function () { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } };
  var setKey = function (v) { try { if (v) localStorage.setItem(KEY, v); else localStorage.removeItem(KEY); return true; } catch (e) { return false; } };
  var gh = function (url, key, opts) {
    opts = opts || {};
    return fetch(url, { method: opts.method || 'GET', body: opts.body, cache: 'no-store', headers: { Authorization: 'Bearer ' + key, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } });
  };
  var btn = function () { return document.getElementById('syncBtn'); };
  var label = function () { return document.querySelector('.sync > span'); };
  var setState = function (busy, txt) {
    var b = btn(); if (b) { b.classList.toggle('busy', busy); b.disabled = busy; }
    var l = label(); if (l && txt) l.textContent = txt;
    var s = document.querySelector('.sync'); if (s) s.classList.toggle('running', busy);
  };

  // ----- First-time setup: paste the key -----
  var STEPS = [
    'Ouvre <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">cette page GitHub</a> (connecte-toi si besoin).',
    '<b>Token name</b> : « Bouton synchro ». <b>Expiration</b> : choisis une date après le marathon.',
    '<b>Repository access</b> : « Only select repositories », puis choisis <b>Marathon-moorea-Jules</b>.',
    '<b>Permissions</b> › <b>Repository permissions</b> › <b>Actions</b> et <b>Contents</b> : « Read and write ». Ne touche à rien d\'autre.',
    'Appuie sur <b>Generate token</b>, copie la clé (elle commence par <code>github_pat_</code>) et colle-la ci-dessous.'
  ];
  var openSetup = function (err) {
    var old = document.querySelector('.gh-bg'); if (old) old.remove();
    var bg = document.createElement('div');
    bg.className = 'gh-bg';
    bg.innerHTML = '<div class="gh-box card" role="dialog" aria-modal="true" aria-labelledby="ghT">' +
      '<button type="button" class="icon-btn gh-x" aria-label="Fermer">×</button>' +
      '<h2 id="ghT">Activer « Synchroniser maintenant »</h2>' +
      '<p class="sub">À faire une seule fois, environ 2 minutes. La clé sert à lancer la synchro et à partager tes ressentis et tes notes. Elle ne touche que ce dépôt et reste sur cet appareil.</p>' +
      '<ol>' + STEPS.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' +
      '<form class="gh-form"><label for="ghKey" class="sub">Ta clé GitHub</label>' +
      '<input id="ghKey" name="k" type="password" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="github_pat_…">' +
      '<p class="gh-msg" role="status"></p>' +
      '<button type="submit" class="btn primary">Enregistrer et synchroniser</button></form></div>';
    document.body.appendChild(bg);
    var msg = bg.querySelector('.gh-msg');
    if (err) { msg.textContent = err; msg.classList.add('err'); }
    var close = function () { bg.remove(); document.removeEventListener('keydown', onKey); };
    var onKey = function (e) { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    bg.addEventListener('click', function (e) { if (e.target === bg || e.target.closest('.gh-x')) close(); });
    bg.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var k = e.target.k.value.trim();
      msg.classList.remove('err');
      if (!/^(github_pat_|ghp_)[A-Za-z0-9_]{20,}$/.test(k)) { msg.textContent = 'Ça ne ressemble pas à une clé GitHub : elle commence par github_pat_.'; msg.classList.add('err'); return; }
      msg.textContent = 'Vérification…';
      gh(WF, k).then(function (r) {
        if (!r.ok) { msg.textContent = r.status === 404 ? 'Clé refusée : vérifie que le dépôt Marathon-moorea-Jules est bien choisi.' : 'Clé refusée par GitHub (erreur ' + r.status + ').'; msg.classList.add('err'); return; }
        if (!setKey(k)) { msg.textContent = 'Impossible d\'enregistrer la clé (navigation privée ?).'; msg.classList.add('err'); return; }
        close(); run();
      }, function () { msg.textContent = 'Pas de connexion internet.'; msg.classList.add('err'); });
    });
    setTimeout(function () { var i = bg.querySelector('#ghKey'); if (i) i.focus(); }, 50);
  };

  window.openGhSetup = function () { openSetup(); };

  // ----- Launch the sync and wait for the new data -----
  var since = function () { return (window.GARMIN_DATA && window.GARMIN_DATA.fetchedAt) || ''; };
  var waitForData = function (t0) {
    var start = Date.now();
    var tick = function () {
      window.loadShared('data.json').then(function (d) {
        if (d && d.fetchedAt && d.fetchedAt !== t0) { setState(true, 'Nouvelles données !'); location.reload(); return; }
        next();
      }, next);
    };
    var next = function () {
      var m = Math.round((Date.now() - start) / 60000);
      if (Date.now() - start > MAX_WAIT) { setState(false, 'Synchro trop longue, réessaie plus tard'); return; }
      setState(true, m ? 'Synchro en cours… ' + m + ' min' : 'Synchro en cours…');
      setTimeout(tick, EVERY);
    };
    next();
  };
  var run = function () {
    var k = getKey();
    if (!k) { openSetup(); return; }
    setState(true, 'Synchro lancée…');
    gh(WF + '/dispatches', k, { method: 'POST', body: JSON.stringify({ ref: 'main' }) }).then(function (r) {
      if (r.status === 204) { waitForData(since()); return; }
      setState(false, 'Synchro non lancée');
      if (r.status === 401 || r.status === 403 || r.status === 404) { setKey(''); openSetup('Ta clé ne fonctionne plus (expirée ou supprimée). Crée-en une nouvelle.'); }
    }, function () { setState(false, 'Pas de connexion'); });
  };

  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#syncBtn')) run(); });

  // ----- Garmin predictions: share the ones noted on this phone with every device -----
  // predictions.json in the repository holds [date, 'h:mm:ss'] pairs. Any entry in this phone's
  // gpUser that is missing or different there is written through the contents API (needs the
  // key's "Contents: Read and write" permission). Runs after "Ajouter" and at each opening, so
  // an entry noted offline goes out the next time the app is opened with a connection.
  var FILE = 'https://api.github.com/repos/' + REPO + '/contents/predictions.json';
  var local = function () { try { var a = JSON.parse(localStorage.getItem('gpUser') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
  var missing = function (shared) {
    var m = {}; (shared || []).forEach(function (p) { m[p[0]] = p[1]; });
    return local().filter(function (p) { return Array.isArray(p) && m[p[0]] !== p[1]; });
  };
  var b64 = function (t) { return btoa(unescape(encodeURIComponent(t))); };
  var unb64 = function (t) { return decodeURIComponent(escape(atob(t.replace(/\s/g, '')))); };
  window.pushGpPreds = function () {
    var k = getKey();
    if (!missing(window.GP_SHARED).length) return Promise.resolve(null);
    if (!k) return Promise.resolve({ txt: 'Enregistrée sur ce téléphone seulement : active « Synchroniser maintenant » pour la partager.', err: true });
    var attempt = function (n) {
      return gh(FILE + '?ref=main', k).then(function (r) {
        if (r.status === 404) return { sha: null, list: [] };
        if (!r.ok) throw r.status;
        return r.json().then(function (j) { var l = []; try { l = JSON.parse(unb64(j.content)); } catch (e) { /* rebuilt below */ } return { sha: j.sha, list: Array.isArray(l) ? l : [] }; });
      }).then(function (cur) {
        var add = missing(cur.list);
        if (!add.length) return null;
        var m = {}; cur.list.concat(add).forEach(function (p) { m[p[0]] = p[1]; });
        var out = Object.keys(m).sort().map(function (d) { return [d, m[d]]; });
        var body = { message: 'Prédiction Garmin ' + add.map(function (p) { return p[0]; }).join(', '), content: b64(JSON.stringify(out) + '\n'), branch: 'main' };
        if (cur.sha) body.sha = cur.sha;
        return gh(FILE, k, { method: 'PUT', body: JSON.stringify(body) }).then(function (r) {
          if (r.ok) { window.GP_SHARED = out; return { txt: 'Enregistrée ✓ — visible sur tes autres appareils d\'ici 5 min.' }; }
          if ((r.status === 409 || r.status === 422) && n < 2) return attempt(n + 1); // someone wrote in between
          throw r.status;
        });
      });
    };
    return attempt(0).catch(function (st) {
      if (st === 403 || st === 401) return { txt: 'Enregistrée sur ce téléphone. Pour la partager, ajoute la permission « Contents : Read and write » à ta clé GitHub.', err: true };
      return { txt: 'Enregistrée sur ce téléphone. Pas de connexion : elle partira à la prochaine ouverture.', err: true };
    });
  };
  // Catch up at opening (entries noted offline, or before this feature existed)
  setTimeout(function () { if (window.GP_READY) window.GP_READY.then(function () { window.pushGpPreds(); }); }, 3000);

  // ----- Session feelings: same idea, feel.json holds { sessionKey: 'facile'|'bien'|... } -----
  // This device's changes wait in feelOps (value, or null for a removal) until GitHub has them.
  var FEEL = 'https://api.github.com/repos/' + REPO + '/contents/feel.json';
  var readObj = function (k) { try { var o = JSON.parse(localStorage.getItem(k) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } };
  var feelBusy = null;
  window.pushFeel = function () {
    var k = getKey(), ops = readObj('feelOps');
    if (!k || !Object.keys(ops).length) return Promise.resolve();
    if (feelBusy) return feelBusy.then(window.pushFeel);
    var attempt = function (n) {
      return gh(FEEL + '?ref=main', k).then(function (r) {
        if (r.status === 404) return { sha: null, obj: {} };
        if (!r.ok) throw r.status;
        return r.json().then(function (j) { var o = {}; try { o = JSON.parse(unb64(j.content)) || {}; } catch (e) { /* rebuilt */ } return { sha: j.sha, obj: o }; });
      }).then(function (cur) {
        var o = cur.obj; Object.keys(ops).forEach(function (x) { if (ops[x]) o[x] = ops[x]; else delete o[x]; });
        var body = { message: 'Ressentis', content: b64(JSON.stringify(o) + '\n'), branch: 'main' };
        if (cur.sha) body.sha = cur.sha;
        return gh(FEEL, k, { method: 'PUT', body: JSON.stringify(body) }).then(function (r) {
          if (r.ok) {
            var now = readObj('feelOps'); Object.keys(ops).forEach(function (x) { if (now[x] === ops[x]) delete now[x]; });
            try { localStorage.setItem('feelOps', JSON.stringify(now)); } catch (e) { /* kept for next time */ }
            return;
          }
          if ((r.status === 409 || r.status === 422) && n < 2) return attempt(n + 1);
          throw r.status;
        });
      });
    };
    feelBusy = attempt(0).catch(function () { /* stays queued for the next opening */ }).then(function () { feelBusy = null; });
    return feelBusy;
  };
  setTimeout(function () { if (window.FEEL_READY) window.FEEL_READY.then(function () { window.pushFeel(); }); }, 4000);
})();

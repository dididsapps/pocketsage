// PocketSage — Espace Parents : journal des réponses, révision espacée (J+1, J+3, J+7) et bilan de la semaine.
// Tout reste sur l'appareil (dans le profil de l'enfant : p.jr = journal, p.rev = questions à revoir).
// Aucune donnée n'est envoyée nulle part ; « Supprimer toutes les données » et l'export/import les couvrent déjà.
(function () {
  'use strict';
  const DAY = 86400000, MAX_JR = 1200, MAX_JOURS = 120;
  const MATIERES = {
    MA: ['Mathématiques', '🔢'], FR: ['Français', '📖'], SC: ['Sciences', '🔬'], HI: ['Histoire', '🏛️'],
    GE: ['Géographie', '🗺️'], LG: ['Logique', '🧩'], AN: ['Anglais', '🇬🇧'], ES: ['Espagnol', '🇪🇸'],
    FLE: ['Français langue étrangère', '🇫🇷'], CG: ['Culture générale', '💡'], PO: ['Politesse', '💬']
  };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const jour = t => new Date(t).toISOString().slice(0, 10);

  function matiereDe(item) {
    const pre = String((item && item.id) || '').split('-')[0];
    if (MATIERES[pre]) return MATIERES[pre];
    if (item && item.type && !/Module$/.test(item.type)) return [item.type, '📚'];
    return ['Autres', '📚'];
  }

  // Enregistre une réponse (appelé par markDone) et met à jour le planning de révision.
  window.psaJournal = function (item, ok) {
    try {
      const p = (typeof P === 'function') ? P() : null;
      if (!p || !item || !item.id) return;
      const now = Date.now();
      const m = matiereDe(item)[0];
      const mod = (typeof APP !== 'undefined' && APP.curEx && APP.curEx.mod) || 'savoirs';
      p.jr = (p.jr || []).filter(e => now - e.t < MAX_JOURS * DAY);
      p.jr.push({ t: now, id: item.id, m: m, ok: ok ? 1 : 0 });
      if (p.jr.length > MAX_JR) p.jr = p.jr.slice(-MAX_JR);
      p.rev = p.rev || {};
      const r = p.rev[item.id];
      if (!ok) p.rev[item.id] = { s: 0, due: now + DAY, mod: mod };           // raté : on le reverra demain
      else if (r) {
        if (r.s >= 2) delete p.rev[item.id];                                   // réussi 3 fois d'affilée : acquis
        else { r.s += 1; r.due = now + (r.s === 1 ? 3 : 7) * DAY; }            // puis J+3, puis J+7
      }
      if (typeof saveApp === 'function') saveApp();
      if (ok) setTimeout(verifierCeinture, 900);
    } catch (e) { }
  };

  function questionsDues(p) {
    const now = Date.now();
    return Object.keys(p.rev || {}).filter(id => p.rev[id].due <= now);
  }

  let _index = null;
  function trouver(id) {
    if (!_index) {
      _index = {};
      const ajoute = a => { if (Array.isArray(a)) a.forEach(i => { if (i && i.id && !_index[i.id]) _index[i.id] = i; }); };
      try { if (typeof DATA !== 'undefined') Object.keys(DATA).forEach(k => ajoute(DATA[k])); } catch (e) { }
      try { ajoute(window.QUESTIONS_PLUS); } catch (e) { }
    }
    return _index[id] || null;
  }

  window.psaReviser = function () {
    try {
      const p = P(); if (!p) return;
      const dues = questionsDues(p);
      const items = dues.map(trouver).filter(i => i && (i.enonce || i.situation));
      if (!items.length) { try { toast('Rien à réviser pour le moment 🎉', 'info'); } catch (e) { } return; }
      const l = items.slice().sort(() => Math.random() - .5).slice(0, 10);
      const mod = (p.rev[l[0].id] && p.rev[l[0].id].mod) || 'savoirs';
      const po = document.getElementById('parent-overlay'); if (po) po.style.display = 'none';
      startEx(l[0], mod, 0, l);
    } catch (e) { }
  };

  // Calcule le bilan des 7 derniers jours pour un profil.
  function calcul(p, idx) {
    const now = Date.now(), debut = now - 7 * DAY;
    const jr = (p.jr || []).filter(e => e.t >= debut);
    const pid = p.id || idx;
    let sec = 0;
    for (let i = 0; i < 7; i++) {
      const d = jour(now - i * DAY);
      try { sec += parseInt(localStorage.getItem('psa3_time_' + pid + '_' + d) || '0') || 0; } catch (e) { }
    }
    const par = {};
    jr.forEach(e => { const o = par[e.m] || (par[e.m] = { n: 0, ok: 0 }); o.n++; o.ok += e.ok; });
    const liste = Object.keys(par).map(k => ({ m: k, n: par[k].n, ok: par[k].ok, pct: Math.round(100 * par[k].ok / par[k].n) }));
    const classables = liste.filter(x => x.n >= 3);
    const forts = classables.filter(x => x.pct >= 70).sort((a, b) => b.pct - a.pct || b.n - a.n).slice(0, 2);
    const arevoir = classables.filter(x => x.pct < 70).sort((a, b) => a.pct - b.pct || b.n - a.n).slice(0, 1);
    const total = jr.length, bon = jr.reduce((s, e) => s + e.ok, 0);
    return { min: Math.round(sec / 60), total, pct: total ? Math.round(100 * bon / total) : 0, liste, forts, arevoir, dues: questionsDues(p).length };
  }

  const icoDe = m => { const k = Object.keys(MATIERES).find(x => MATIERES[x][0] === m); return k ? MATIERES[k][1] : '📚'; };

  function phrase(p, b) {
    const nom = p.name || 'L’enfant';
    if (!b.total && !b.min) return `Pas encore d’activité cette semaine pour ${esc(nom)}.`;
    let t = `Cette semaine, ${esc(nom)} a travaillé ${b.min} min et répondu à ${b.total} question${b.total > 1 ? 's' : ''} (${b.pct} % de réussite).`;
    if (b.forts.length) t += ` Points forts : ${b.forts.map(x => esc(x.m) + ' (' + x.pct + ' %)').join(', ')}.`;
    if (b.arevoir.length) t += ` À revoir : ${esc(b.arevoir[0].m)} (${b.arevoir[0].pct} %).`;
    if (!b.forts.length && !b.arevoir.length && b.total) t += ' Il faudra quelques réponses de plus par matière pour dégager des tendances.';
    return t;
  }

  window.psaBilanHTML = function () {
    const profils = (typeof APP !== 'undefined' && APP.profiles) || [];
    if (!profils.length) return '<div style="font-size:13px;color:#666;padding:10px 0">Aucun profil pour le moment.</div>';
    let h = '';
    profils.forEach((p, idx) => {
      const b = calcul(p, idx);
      h += `<div style="background:#F6F8FC;border-radius:14px;padding:14px;margin-bottom:12px">`;
      h += `<div style="font-weight:800;font-size:15px;margin-bottom:6px">${esc(p.avatar || '🧒')} ${esc(p.name)} · ${esc(p.age)} ans</div>`;
      h += `<div style="font-size:13px;line-height:1.5;margin-bottom:10px">${phrase(p, b)}</div>`;
      h += niveauEtCeinturesHTML(p);
      if (b.liste.length) {
        h += `<div style="font-size:12px;font-weight:700;color:#555;margin-bottom:4px">Réussite par matière (7 jours)</div>`;
        b.liste.sort((x, y) => y.n - x.n).slice(0, 6).forEach(x => {
          const c = x.pct >= 70 ? '#06A884' : x.pct >= 50 ? '#E8A317' : '#CC4444';
          h += `<div style="display:flex;align-items:center;gap:8px;font-size:12px;margin:3px 0"><span style="width:118px">${icoDe(x.m)} ${esc(x.m)}</span><span style="flex:1;background:#E4E7EF;border-radius:6px;height:8px;overflow:hidden"><span style="display:block;height:8px;width:${x.pct}%;background:${c}"></span></span><span style="width:64px;text-align:right;color:#666">${x.pct} % · ${x.n}</span></div>`;
        });
      }
      h += `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px">`;
      if (b.dues) h += `<button onclick="psaChoisirProfilReviser(${idx})" style="flex:1;min-width:140px;min-height:44px;border:none;border-radius:10px;background:#6C63FF;color:#fff;font-weight:800;cursor:pointer">🔁 Réviser (${b.dues})</button>`;
      h += `<button onclick="psaTestNiveau(${idx})" style="flex:1;min-width:140px;min-height:44px;border:none;border-radius:10px;background:#E0FBF4;color:#06A884;font-weight:800;cursor:pointer">🧭 Test de niveau (5 min)</button>`;
      h += `<button onclick="psaBilanPartager(${idx})" style="flex:1;min-width:140px;min-height:44px;border:none;border-radius:10px;background:#EAE9FF;color:#5A52D5;font-weight:800;cursor:pointer">📤 Partager le bilan</button>`;
      h += `</div></div>`;
    });
    h += `<div style="font-size:11.5px;color:#888;line-height:1.45">Ces chiffres sont calculés sur l’appareil, sans compte ni envoi. Les questions ratées reviennent le lendemain, puis 3 jours et 7 jours plus tard. Le bilan décrit l’activité : ce n’est ni un diagnostic ni un avis de spécialiste.</div>`;
    return h;
  };

  // Réviser pour un profil précis : on le sélectionne s'il n'est pas déjà actif.
  window.psaChoisirProfilReviser = function (idx) {
    try { if (APP.cur !== idx) { APP.cur = idx; if (typeof saveApp === 'function') saveApp(); } } catch (e) { }
    window.psaReviser();
  };

  // Partage du bilan : image PNG (feuille de partage du téléphone, sinon téléchargement).
  window.psaBilanPartager = function (idx) {
    try {
      const p = APP.profiles[idx]; if (!p) return;
      const b = calcul(p, idx);
      const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
      const g = cv.getContext('2d');
      g.fillStyle = '#F6F8FC'; g.fillRect(0, 0, W, H);
      g.fillStyle = '#6C63FF'; g.fillRect(0, 0, W, 190);
      g.fillStyle = '#fff'; g.font = '800 64px sans-serif'; g.fillText('PocketSage Academy', 60, 90);
      g.font = '600 36px sans-serif'; g.fillText('Bilan de la semaine', 60, 150);
      g.fillStyle = '#222'; g.font = '800 58px sans-serif'; g.fillText(String(p.name || '').slice(0, 24), 60, 290);
      const ligne = (t, y, f, c) => { g.fillStyle = c || '#333'; g.font = f || '500 38px sans-serif'; g.fillText(t, 60, y); };
      ligne(`${b.min} min de travail · ${b.total} questions · ${b.pct} % de réussite`, 360);
      let y = 450;
      if (b.forts.length) { ligne('Points forts', y, '800 40px sans-serif', '#06A884'); y += 54; b.forts.forEach(x => { ligne(`${x.m} : ${x.pct} %`, y); y += 52; }); y += 20; }
      if (b.arevoir.length) { ligne('À revoir', y, '800 40px sans-serif', '#CC4444'); y += 54; ligne(`${b.arevoir[0].m} : ${b.arevoir[0].pct} %`, y); y += 72; }
      ligne('Réussite par matière', y, '800 40px sans-serif', '#444'); y += 30;
      b.liste.sort((a, c) => c.n - a.n).slice(0, 6).forEach(x => {
        y += 62; ligne(x.m.slice(0, 22), y, '500 34px sans-serif');
        g.fillStyle = '#E4E7EF'; g.fillRect(500, y - 26, 420, 24);
        g.fillStyle = x.pct >= 70 ? '#06A884' : x.pct >= 50 ? '#E8A317' : '#CC4444'; g.fillRect(500, y - 26, 4.2 * x.pct, 24);
        ligne(x.pct + ' %', y, '500 30px sans-serif', '#666');
      });
      ligne('pocketsage.org', H - 60, '600 34px sans-serif', '#6C63FF');
      cv.toBlob(async blob => {
        if (!blob) return;
        const f = new File([blob], 'bilan-pocketsage.png', { type: 'image/png' });
        try {
          if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], title: 'Bilan PocketSage' }); return; }
        } catch (e) { if (e && e.name === 'AbortError') return; }
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'bilan-pocketsage.png';
        document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      }, 'image/png');
    } catch (e) { try { toast('Partage impossible sur cet appareil', 'info'); } catch (x) { } }
  };

  // ═══ Ceintures du Sensei : une par matière, de blanche à noire, selon les questions réussies ═══
  const CEINTURES = [['blanche', '#F5F5F5', 0], ['jaune', '#F7D547', 10], ['orange', '#F29B38', 25], ['verte', '#4CAF50', 50], ['bleue', '#3B82F6', 90], ['marron', '#8B5A2B', 140], ['noire', '#222222', 200]];
  const SUJETS = ['MA', 'FR', 'SC', 'HI', 'GE', 'LG', 'AN', 'ES'];
  function comptes(p) {
    const c = {};
    Object.keys(p.done || {}).forEach(id => { if (p.done[id] !== true) return; const pre = id.split('-')[0]; if (SUJETS.indexOf(pre) >= 0) c[pre] = (c[pre] || 0) + 1; });
    return c;
  }
  const rangCeinture = n => { let k = 0; CEINTURES.forEach((c, i) => { if (n >= c[2]) k = i; }); return k; };

  function verifierCeinture() {
    try {
      const p = P(); if (!p) return;
      const c = comptes(p), avant = p.belts;
      const now = {}; SUJETS.forEach(k => { now[k] = rangCeinture(c[k] || 0); });
      p.belts = now;
      if (avant) {
        const up = SUJETS.filter(k => now[k] > (avant[k] || 0));
        if (up.length) { const k = up[0]; try { toast('🥋 Ceinture ' + CEINTURES[now[k]][0] + ' en ' + MATIERES[k][0] + ' ! Bravo !', 'info'); sndStar(); } catch (e) { } }
      }
      if (typeof saveApp === 'function') saveApp();
    } catch (e) { }
  }

  function ceinturesHTML(p, compact) {
    const c = comptes(p);
    return SUJETS.map(k => {
      const n = c[k] || 0, r = rangCeinture(n), cur = CEINTURES[r], nxt = CEINTURES[r + 1];
      const pct = nxt ? Math.round(100 * (n - cur[2]) / (nxt[2] - cur[2])) : 100;
      const bord = r === 0 ? '#BBB' : cur[1];
      const detail = nxt ? `${n}/${nxt[2]} vers la ceinture ${nxt[0]}` : 'Ceinture noire : bravo, maître !';
      if (compact) return `<span style="display:inline-flex;align-items:center;gap:4px;margin:2px 8px 2px 0;font-size:12px"><span style="width:22px;height:8px;border-radius:3px;background:${cur[1]};border:1px solid ${bord}"></span>${MATIERES[k][1]} ${cur[0]}</span>`;
      return `<div style="display:flex;align-items:center;gap:10px;margin:10px 0"><div style="font-size:26px;width:34px;text-align:center">${MATIERES[k][1]}</div><div style="flex:1"><div style="display:flex;justify-content:space-between;font-size:14px;font-weight:800"><span>${MATIERES[k][0]}</span><span>Ceinture ${cur[0]}</span></div><div style="height:14px;border-radius:7px;background:${cur[1]};border:2px solid ${bord};margin:4px 0"></div><div style="height:6px;border-radius:3px;background:#E4E7EF;overflow:hidden"><div style="height:6px;width:${pct}%;background:#6C63FF"></div></div><div style="font-size:11.5px;color:#666;margin-top:2px">${detail}</div></div></div>`;
    }).join('');
  }

  window.psaCeintures = function () {
    try {
      const p = P(); if (!p) return;
      verifierCeinture();
      let o = document.getElementById('psa-ceintures');
      if (!o) { o = document.createElement('div'); o.id = 'psa-ceintures'; o.style.cssText = 'position:fixed;inset:0;z-index:9000;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center'; document.body.appendChild(o); }
      o.innerHTML = `<div style="background:#fff;color:#222;border-radius:18px;width:92%;max-width:420px;max-height:86vh;overflow-y:auto;padding:18px"><div style="font-size:20px;font-weight:900;margin-bottom:4px">🥋 Mes ceintures</div><div style="font-size:13px;color:#555;margin-bottom:8px">Bonne réponse après bonne réponse, tu montes de ceinture dans chaque matière.</div>${ceinturesHTML(p, false)}<button onclick="document.getElementById('psa-ceintures').style.display='none'" style="width:100%;min-height:48px;margin-top:10px;border:none;border-radius:12px;background:#6C63FF;color:#fff;font-weight:800;font-size:15px;cursor:pointer">Fermer</button></div>`;
      o.style.display = 'flex';
    } catch (e) { }
  };

  // ═══ Test de niveau : 16 questions (4 matières × 4), la difficulté s'adapte aux réponses ═══
  const CLS = ['GS', 'CP', 'CE1', 'CE2', 'CM1', 'CM2', '6ème', '5ème', '4ème', '3ème', 'Lycée'];
  const TEST_MATIERES = [['MA', 'Mathématiques', '🔢'], ['FR', 'Français', '📖'], ['LG', 'Logique', '🧩'], ['SC', 'Sciences', '🔬']];
  const nomClasse = i => (window.CLASSE_NOM && CLASSE_NOM[CLS[i]]) || CLS[i];
  let _pool = null;

  function pool() {
    if (_pool) return _pool;
    trouver('');
    _pool = Object.keys(_index).map(k => _index[k]).filter(i => typeof i.enonce === 'string' && typeof i.rep === 'string' && Array.isArray(i.choix) && i.choix.length >= 2 && i.choix.indexOf(i.rep) >= 0 && CLS.indexOf(i.classe) >= 0);
    return _pool;
  }
  function tirer(pre, lvl, vus) {
    for (const d of [0, 1, -1, 2, -2]) {
      const L = lvl + d; if (L < 0 || L >= CLS.length) continue;
      const c = pool().filter(i => i.id.split('-')[0] === pre && i.classe === CLS[L] && vus.indexOf(i.id) < 0);
      if (c.length) return { item: c[Math.floor(Math.random() * c.length)], lvl: L };
    }
    return null;
  }

  window.psaTestNiveau = function (idx) {
    try {
      const prof = APP.profiles[idx]; if (!prof) return;
      if (APP.cur !== idx) { APP.cur = idx; if (typeof saveApp === 'function') saveApp(); }
      const po = document.getElementById('parent-overlay'); if (po) po.style.display = 'none';
      const dep = Math.max(0, Math.min(10, Math.round(parseFloat(prof.age) || 8) - 5));
      const lv = TEST_MATIERES.map(() => dep), hist = TEST_MATIERES.map(() => []), vus = [];
      let n = 0; const TOT = TEST_MATIERES.length * 4;
      let o = document.getElementById('psa-test');
      if (!o) { o = document.createElement('div'); o.id = 'psa-test'; o.style.cssText = 'position:fixed;inset:0;z-index:9100;background:#F6F8FC;color:#222;overflow-y:auto'; document.body.appendChild(o); }
      o.style.display = 'block';
      const quitter = () => { o.style.display = 'none'; window._parentTab = 'bilan'; try { _showParentPanel(); } catch (e) { } };

      function suivante() {
        if (n >= TOT) return fin();
        const s = n % TEST_MATIERES.length, m = TEST_MATIERES[s];
        const t = tirer(m[0], lv[s], vus);
        if (!t) { n++; hist[s].push({ L: lv[s], ok: 0, saute: 1 }); return suivante(); }
        vus.push(t.item.id);
        const it = t.item, choix = it.choix.slice().sort(() => Math.random() - .5);
        o.innerHTML = `<div style="max-width:440px;margin:0 auto;padding:16px">
          <div style="display:flex;justify-content:space-between;align-items:center;font-size:13px;color:#666"><span>Question ${n + 1} / ${TOT}</span><button id="pt-q" style="border:none;background:none;color:#CC2222;font-weight:700;min-height:44px;cursor:pointer">Quitter</button></div>
          <div style="height:8px;border-radius:4px;background:#E4E7EF;margin:6px 0 16px;overflow:hidden"><div style="height:8px;width:${Math.round(100 * n / TOT)}%;background:#6C63FF"></div></div>
          <div style="font-size:13px;font-weight:700;color:#6C63FF;margin-bottom:6px">${m[2]} ${m[1]}</div>
          <div style="font-size:19px;font-weight:800;line-height:1.4;margin-bottom:6px">${esc(it.enonce)}</div>
          <button id="pt-s" style="border:none;background:#EAE9FF;color:#5A52D5;border-radius:10px;min-height:44px;padding:0 14px;font-weight:700;cursor:pointer;margin-bottom:12px">🔊 Écouter</button>
          <div id="pt-c">${choix.map((c, i) => `<button data-i="${i}" style="display:block;width:100%;text-align:left;min-height:52px;margin:8px 0;padding:12px 14px;border-radius:12px;border:2px solid #D8DCE8;background:#fff;color:#222;font-size:16px;font-weight:600;cursor:pointer">${esc(c)}</button>`).join('')}</div>
          <div style="font-size:12px;color:#888;margin-top:10px">Pas de stress : on cherche juste le bon niveau pour commencer. Il n'y a pas de note.</div></div>`;
        o.querySelector('#pt-q').onclick = quitter;
        o.querySelector('#pt-s').onclick = () => { try { if (!_playMp3(it.id, it.enonce)) ttsSpeak(it.enonce, _detectLang(it.enonce)); } catch (e) { } };
        o.querySelectorAll('#pt-c button').forEach(b => {
          b.onclick = () => {
            const ok = choix[+b.dataset.i] === it.rep ? 1 : 0;
            o.querySelectorAll('#pt-c button').forEach(x => x.disabled = true);
            hist[s].push({ L: t.lvl, ok: ok });
            lv[s] = Math.max(0, Math.min(10, t.lvl + (ok ? 1 : -1)));
            n++; setTimeout(suivante, 250);
          };
        });
      }

      function fin() {
        const res = {};
        let lignes = '';
        TEST_MATIERES.forEach((m, s) => {
          const h = hist[s].filter(x => !x.saute);
          if (!h.length) { lignes += `<div style="padding:8px 0;color:#888">${m[2]} ${m[1]} : pas assez de questions disponibles</div>`; return; }
          const lvls = h.slice(1).map(x => x.L).concat([lv[s]]);                          // escalier : niveaux visités après la 1re question + niveau suivant
          const est = Math.max(0, Math.min(10, Math.round(lvls.reduce((a, b) => a + b, 0) / lvls.length)));
          res[m[0]] = est;
          const bons = h.filter(x => x.ok).length;
          lignes += `<div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid #E4E7EF"><span style="font-weight:700">${m[2]} ${m[1]}</span><span style="font-weight:800;color:#6C63FF">environ ${esc(nomClasse(est))} <small style="color:#888;font-weight:500">(${bons}/${h.length})</small></span></div>`;
        });
        prof.niv = { d: jour(Date.now()), r: res };
        if (typeof saveApp === 'function') saveApp();
        o.innerHTML = `<div style="max-width:440px;margin:0 auto;padding:20px"><div style="font-size:24px;font-weight:900;margin-bottom:4px">🧭 Niveau estimé</div><div style="font-size:13px;color:#555;margin-bottom:10px">Pour ${esc(prof.name)}, au ${new Date().toLocaleDateString('fr-FR')}.</div>${lignes}<div style="font-size:12px;color:#777;line-height:1.5;margin:14px 0">Ce résultat est indicatif : 4 questions par matière ne remplacent ni une évaluation scolaire ni l'avis d'un professionnel. Il sert à choisir un point de départ ; l'enfant peut ensuite choisir sa classe librement.</div><button id="pt-f" style="width:100%;min-height:52px;border:none;border-radius:12px;background:#6C63FF;color:#fff;font-weight:800;font-size:16px;cursor:pointer">Terminer</button></div>`;
        o.querySelector('#pt-f').onclick = quitter;
      }
      suivante();
    } catch (e) { try { toast('Test indisponible pour le moment', 'info'); } catch (x) { } }
  };

  function niveauEtCeinturesHTML(p) {
    let h = `<div style="margin:6px 0 10px"><div style="font-size:12px;font-weight:700;color:#555;margin-bottom:4px">🥋 Ceintures</div>${ceinturesHTML(p, true)}</div>`;
    if (p.niv && p.niv.r) {
      const parts = TEST_MATIERES.filter(m => p.niv.r[m[0]] != null).map(m => `${m[2]} ${esc(nomClasse(p.niv.r[m[0]]))}`);
      if (parts.length) h += `<div style="font-size:12.5px;margin-bottom:8px"><b>🧭 Niveau estimé</b> (test du ${esc(String(p.niv.d).split('-').reverse().join('/'))}, indicatif) : ${parts.join(' · ')}</div>`;
    }
    return h;
  }
})();

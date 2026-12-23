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
      if (b.liste.length) {
        h += `<div style="font-size:12px;font-weight:700;color:#555;margin-bottom:4px">Réussite par matière (7 jours)</div>`;
        b.liste.sort((x, y) => y.n - x.n).slice(0, 6).forEach(x => {
          const c = x.pct >= 70 ? '#06A884' : x.pct >= 50 ? '#E8A317' : '#CC4444';
          h += `<div style="display:flex;align-items:center;gap:8px;font-size:12px;margin:3px 0"><span style="width:118px">${icoDe(x.m)} ${esc(x.m)}</span><span style="flex:1;background:#E4E7EF;border-radius:6px;height:8px;overflow:hidden"><span style="display:block;height:8px;width:${x.pct}%;background:${c}"></span></span><span style="width:64px;text-align:right;color:#666">${x.pct} % · ${x.n}</span></div>`;
        });
      }
      h += `<div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:12px">`;
      if (b.dues) h += `<button onclick="psaChoisirProfilReviser(${idx})" style="flex:1;min-width:140px;min-height:44px;border:none;border-radius:10px;background:#6C63FF;color:#fff;font-weight:800;cursor:pointer">🔁 Réviser (${b.dues})</button>`;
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
})();

// Contenus des Savoirs dans la langue maternelle du profil (anglais pour commencer).
// data/savoirs/<lg>.json = {"<id>": {enonce, choix, rep, hint, expl}} — versions adaptées et vérifiées.
// Quand la langue du profil a un fichier : les questions traduites s'affichent dans cette langue,
// et les questions des Savoirs pas encore adaptées sont masquées (on ne mélange pas les langues).
(function () {
  'use strict';
  const SAVOIRS = /^(MA|LG|SC|HI|GE|FR|CG)-/;   // matières des Savoirs (pas les langues vivantes)
  const CHAMPS = ['enonce', 'choix', 'rep', 'hint', 'expl'];
  // questions propres à une langue (ex. histoire du Royaume-Uni, grammaire anglaise) : "_nouvelles" du fichier
  const MODULE_DE = { HI: 'histoire', GE: 'geo', EN: 'francais', LE: 'francais', SC: 'sciences', MA: 'maths', LG: 'suites' };   // LE = lengua española
  const D = () => (typeof DATA !== 'undefined' ? DATA : window.DATA);
  let applique = null; const absent = {};   // langues sans fichier : on ne redemande pas sans arrêt

  function langue() {
    // langue maternelle du profil actif ; avant la création d'un profil : langue du téléphone
    // (APP est déclaré avec « let » dans index.html : il n'est pas dans window, on le lit par son nom)
    try {
      const p = (typeof P === 'function') ? P() : null;
      return String((p && p.native) || window._uiLang || 'FR').slice(0, 2).toUpperCase();
    } catch (e) { return 'FR'; }
  }
  function paysProfil() { try { const lg = langue(); if (lg === 'IT') return 'IT'; const p = (typeof P === 'function') ? P() : null; const def = ({ FR: 'FR', EN: 'GB', ES: 'ES', IT: 'IT', PT: 'BR', NL: 'NL', DE: 'DE' })[lg] || ''; let pays = String((p && p.pays) || ''); if ((lg === 'PT' || lg === 'NL' || lg === 'DE') && (!pays || pays === 'OT')) pays = def; return pays || def; } catch (e) { return ''; } }   // PT : Brésil par défaut ; NL : Pays-Bas   // profils créés avant le champ : pays déduit de la langue
  function cle() { return langue() + '|' + paysProfil(); }   // la langue ET le pays décident du contenu
  function tableaux(o, out, prof) {   // tous les tableaux de questions de DATA
    if (!o || prof > 3) return out;
    if (Array.isArray(o)) { if (o.length && o[0] && typeof o[0] === 'object' && 'id' in o[0]) out.push(o); return out; }
    if (typeof o === 'object') for (const k in o) tableaux(o[k], out, prof + 1);
    return out;
  }

  function retablir() {   // retour au français (changement de langue du profil)
    for (const arr of tableaux((typeof DATA !== 'undefined' ? DATA : window.DATA), [], 0)) for (const q of arr) {
      if (q && q._fr) { for (const c in q._fr) q[c] = q._fr[c]; delete q._fr; delete q._lg; }
      if (q && q._masque) delete q._masque;
    }
    for (const k in D()) if (Array.isArray(D()[k])) { const a = D()[k]; for (let i = a.length - 1; i >= 0; i--) if (a[i] && a[i]._ajout) a.splice(i, 1); }
    applique = null; window._savoirsLangue = null;
  }

  async function appliquer() {
    const lg = langue(), k = cle();
    if (applique === k) return;
    if (applique) retablir();
    if (lg === 'FR') {   // français : on garde tout, et on ajoute l'histoire-géo du pays de scolarité s'il y en a une (Belgique, Suisse…)
      const pf = 'fr-' + paysProfil().toLowerCase();
      if (!paysProfil() || absent[pf]) return;
      let tp = null;
      try { const r = await fetch('data/savoirs/' + pf + '.json'); if (r.ok) tp = await r.json(); } catch (e) { }
      if (!tp) { absent[pf] = 1; return; }
      applique = k; ajouter(tp, 'FR'); return;
    }
    const fic = (lg === 'PT' && paysProfil().toUpperCase() === 'BR') ? 'pt-br' : lg.toLowerCase();   // portugais du Brésil / du Portugal
    if (absent[fic]) return;
    let tr = null;
    try { const r = await fetch('data/savoirs/' + fic + '.json'); if (r.ok) tr = await r.json(); } catch (e) { }
    if (!tr) { absent[fic] = 1; return; }   // pas encore de contenu dans cette langue : on garde le français
    applique = k;
    window._savoirsLangue = lg;
    for (const arr of tableaux((typeof DATA !== 'undefined' ? DATA : window.DATA), [], 0)) {
      for (const q of arr) {
        if (!q || !q.id || !SAVOIRS.test(q.id)) continue;
        const t = tr[q.id];
        if (t && !t.omettre && Array.isArray(t.choix) && t.choix.includes(t.rep)) {
          if (!q._fr) q._fr = {};
          for (const c of CHAMPS) if (t[c] != null) { if (!(c in q._fr)) q._fr[c] = q[c]; q[c] = t[c]; }
          // pas d'explication dans cette langue : on n'affiche pas l'explication française
          if (t.expl == null && q.expl) { if (!('expl' in q._fr)) q._fr.expl = q.expl; q.expl = ''; }
          q._lg = lg;
        } else q._masque = lg;
      }
    }
    ajouter(tr, lg);
    // variantes de pays au sein d'une même langue (Autriche pour l'allemand, Flandre pour le néerlandais) :
    // data/savoirs/de-at.json et nl-be.json ne contiennent que les champs qui changent {ID:{enonce,choix,rep,hint,expl}}
    const pv = paysProfil().toUpperCase();
    const fo = (lg === 'DE' && pv === 'AT') ? 'de-at' : (lg === 'NL' && pv === 'BE') ? 'nl-be' : null;
    if (fo && !absent[fo]) {
      let ov = null;
      try { const r = await fetch('data/savoirs/' + fo + '.json'); if (r.ok) ov = await r.json(); } catch (e) { }
      if (!ov) absent[fo] = 1;
      else if (applique === k) for (const arr of tableaux((typeof DATA !== 'undefined' ? DATA : window.DATA), [], 0)) for (const q of arr) {
        const t = q && q.id && ov[q.id]; if (!t) continue;
        if (!q._fr) q._fr = {};
        for (const c of CHAMPS) if (t[c] != null) { if (!(c in q._fr)) q._fr[c] = q[c]; q[c] = t[c]; }
      }
    }
  }
  function ajouter(tr, lg) {   // questions propres à une langue ou à un pays
    for (const q of (tr._nouvelles || [])) {
      // histoire-géo propre à un pays (ex. HI-ES-… = Espagne) : seulement pour un enfant scolarisé dans ce pays
      const mp = /^(HI|GE)-([A-Z]{2})-/.exec(String(q.id));
      if (mp && !['GS','CP'].includes(mp[2]) && paysProfil().toUpperCase().replace('GB','UK').replace('QC','CA') !== mp[2].replace('GB','UK').replace('QC','CA')) continue;   // HI-ES-… : réservé à l'Espagne ; HI-QC-… (Québec) : profil « Canada »

      const mod = MODULE_DE[String(q.id).split('-')[0]];
      if (!mod || !Array.isArray(D()[mod]) || !Array.isArray(q.choix) || !q.choix.includes(q.rep)) continue;
      D()[mod].push(Object.assign({}, q, { _ajout: lg, _lg: lg }));
    }
  }

  // filtre : à appeler sur une liste de questions des Savoirs avant de les proposer
  window.savoirsVisibles = function (items) {
    if (!window._savoirsLangue || !Array.isArray(items)) return items;
    return items.filter(q => !q || !q._masque);
  };
  window.savoirsLangue = { appliquer };
  let dernier = null; setInterval(() => { const k = cle(); if (k !== dernier) { dernier = k; appliquer(); } }, 2000);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => setTimeout(appliquer, 300));
  else setTimeout(appliquer, 300);
})();

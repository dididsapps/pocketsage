// Traduction de l'interface à l'affichage.
// Les textes de l'appli sont écrits en français dans le code ; quand la langue du profil n'est pas le français,
// chaque texte affiché est remplacé par sa traduction (data/i18n/<lg>.json, préparé par tools/i18n_extraire.py).
// Les contenus pédagogiques (questions, fiches…) ont leurs propres traductions et ne passent pas par ici.
(function () {
  'use strict';
  const ORIG = new WeakMap();          // nœud → texte français d'origine
  const ATTRS = ['placeholder', 'title', 'aria-label'];
  let dico = null, modeles = [], langue = 'FR', obs = null, charge = {};

  function langueVoulue() {
    try { return String((window.APP && APP.lang) || window._uiLang || 'FR').slice(0, 2).toUpperCase(); } catch (e) { return 'FR'; }
  }
  function echap(s) { return s.replace(/[.*+?^$()|[\]\\]/g, '\\$&'); }

  function charger(lg) {
    if (charge[lg]) return charge[lg];
    charge[lg] = fetch('data/i18n/' + lg.toLowerCase() + '.json').then(r => r.ok ? r.json() : null).catch(() => null).then(d => {
      if (!d) return null;
      const m = Object.entries(d.modeles || {}).map(([fr, tr]) => {
        // « Bravo {0} ! » → /^Bravo (.+?) !$/
        const re = new RegExp('^' + echap(fr).replace(/\\\{(\d+)\\\}|\{(\d+)\}/g, '([\\s\\S]*?)') + '$');
        const ordre = (fr.match(/\{(\d+)\}/g) || []).map(x => +x.slice(1, -1));
        return { re, tr, ordre };
      });
      return { textes: d.textes || {}, modeles: m };
    });
    return charge[lg];
  }

  function traduire(t) {
    const s = t.replace(/\s+/g, ' ').trim();
    if (!s || !/[A-Za-zÀ-ÿ]/.test(s)) return null;
    const d = dico[s];
    if (d) return d;
    for (const m of modeles) {
      const r = m.re.exec(s);
      if (r) {
        const val = {}; m.ordre.forEach((n, i) => { val[n] = r[i + 1]; });
        return m.tr.replace(/\{(\d+)\}/g, (_, n) => val[n] != null ? val[n] : '');
      }
    }
    return null;
  }

  function horsZone(el) { return el && el.closest && el.closest('.no-i18n,script,style,textarea,[contenteditable]'); }

  function noeudTexte(n) {
    if (horsZone(n.parentElement)) return;
    const fr = ORIG.has(n) ? ORIG.get(n) : n.nodeValue;
    if (langue === 'FR') { if (ORIG.has(n) && n.nodeValue !== fr) n.nodeValue = fr; return; }
    const tr = traduire(fr);
    if (!tr && window.__i18nMiss) window.__i18nMiss.add(fr.replace(/\s+/g, ' ').trim());
    if (tr) {
      if (!ORIG.has(n)) ORIG.set(n, fr);
      const lead = fr.match(/^\s*/)[0], trail = fr.match(/\s*$/)[0];
      const v = lead + tr + trail;
      if (n.nodeValue !== v) n.nodeValue = v;
    }
  }

  function element(el) {
    if (horsZone(el)) return;
    for (const a of ATTRS) {
      if (!el.hasAttribute || !el.hasAttribute(a)) continue;
      const k = 'data-i18n-fr-' + a;
      const fr = el.getAttribute(k) || el.getAttribute(a);
      if (langue === 'FR') { if (el.hasAttribute(k)) el.setAttribute(a, fr); continue; }
      const tr = traduire(fr);
      if (tr) { if (!el.hasAttribute(k)) el.setAttribute(k, fr); if (el.getAttribute(a) !== tr) el.setAttribute(a, tr); }
    }
  }

  function parcourir(racine) {
    if (!racine) return;
    if (racine.nodeType === 3) { noeudTexte(racine); return; }
    if (racine.nodeType !== 1) return;
    element(racine);
    const w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n;
    while ((n = w.nextNode())) { if (n.nodeType === 3) noeudTexte(n); else element(n); }
  }

  async function appliquer() {
    langue = langueVoulue();
    if (langue === 'FR') { if (dico) parcourir(document.body); return; }
    const d = await charger(langue);
    if (!d) { langue = 'FR'; return; }   // langue pas encore traduite : on reste en français
    dico = d.textes; modeles = d.modeles;
    parcourir(document.body);
    if (document.title) { const t = traduire(document.title); if (t) document.title = t; }
    if (!obs) {
      obs = new MutationObserver(ms => {
        if (langue === 'FR' || !dico) return;
        for (const m of ms) {
          if (m.type === 'characterData') noeudTexte(m.target);
          else if (m.type === 'attributes') element(m.target);
          else m.addedNodes.forEach(parcourir);
        }
      });
      obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    }
  }

  // Textes construits dans le code (alertes de l'appli, voix…) : i18nUI.t('Texte français')
  window.i18nUI = { appliquer, t: s => (langue !== 'FR' && dico && traduire(s)) || s, langue: () => langue };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', appliquer); else appliquer();
  // le profil peut changer de langue : on vérifie régulièrement (peu coûteux)
  setInterval(() => { if (langueVoulue() !== langue) appliquer(); }, 1500);
})();

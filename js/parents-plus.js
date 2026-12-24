// 🎁 Récompense des parents + 📅 Bilan de la semaine (Espace Parents). Par enfant, sur le téléphone.
// p.recompense = {txt, type:'coupe'|'serie'|'coffres', n, base, d, ok, fete} · p.recompensesDonnees = [{txt,d}]
// p.coffres = coffres de quête ouverts · p.histo = {jour:{n,ok,m,mat:{clé:[réponses,réussites]}}} (30 jours)
(function(){
  'use strict';
  const jour=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000);
  const profil=()=>(typeof P==='function'?P():null);
  const MAT={MA:['maths','🔢 Maths'],LG:['logique','🧩 Logique'],SC:['sciences','🔬 Sciences'],HI:['histoire','📜 Histoire'],
    GE:['geo','🌍 Géographie'],FR:['francais','📖 Français'],AN:['anglais','🇬🇧 Anglais'],ES:['espagnol','🇪🇸 Espagnol']};
  const NOMS={};Object.values(MAT).forEach(v=>NOMS[v[0]]=v[1]);
  const IDEES=['Une sortie à vélo','Choisir le dessert','Une soirée jeux','Une histoire en plus'];
  const COUPES=['','Coupe de bronze 🥉','Coupe d\'argent 🥈','Coupe d\'or 🥇'];

  // ── Suivi ───────────────────────────────────
  function entree(p){
    const j=jour(),H=p.histo||(p.histo={});
    if(!H[j]){
      H[j]={n:0,ok:0,m:0,mat:{}};
      Object.keys(H).forEach(k=>{if(+k<=j-30)delete H[k];});
    }
    return H[j];
  }
  // un coffre par jour au maximum : on retient le jour déjà compté
  function compterCoffre(p){
    const q=p&&p.quete;
    if(q&&q.coffre&&p.coffreJour!==q.d){p.coffreJour=q.d;p.coffres=(p.coffres||0)+1;saveApp();}
  }
  function envelopper(nom,fn){
    const avant=window[nom];if(typeof avant!=='function')return;
    window[nom]=function(){
      const p=profil(),ok=p?(p.carnetOk||0):0;
      const r=avant.apply(this,arguments);
      try{if(p)fn(p,arguments,ok);}catch(e){console.error('parents-plus:',e);}
      return r;
    };
  }
  envelopper('queteReponse',(p,a)=>{
    const item=a[0],ok=!!a[1],h=entree(p),m=MAT[String(item&&item.id||'').split('-')[0]];
    h.n++;if(ok)h.ok++;
    if(m){const x=h.mat[m[0]]||(h.mat[m[0]]=[0,0]);x[0]++;if(ok)x[1]++;}
    compterCoffre(p);saveApp();
  });
  envelopper('queteActivite',p=>{entree(p);compterCoffre(p);saveApp();});
  envelopper('markStreakToday',p=>{const neuf=!(p.histo&&p.histo[jour()]);entree(p);if(neuf)saveApp();});
  envelopper('carnetNote',(p,a,avant)=>{const d=(p.carnetOk||0)-avant;if(d>0){entree(p).m+=d;saveApp();}});

  // ── Médailles (js/medailles.js, facultatif) ─
  function medailles(p){try{return (window.medaillesResume&&window.medaillesResume(p))||null;}catch(e){return null;}}
  function jourDe(d){
    if(typeof d==='number'&&d<100000)return d;
    const t=new Date(d);if(isNaN(t))return -1;
    // « AAAA-MM-JJ » est déjà un jour civil
    if(typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d))return Math.floor(t.getTime()/86400000);
    return Math.floor((t.getTime()-t.getTimezoneOffset()*60000)/86400000);
  }

  // ── Récompense ──────────────────────────────
  function serie(){try{return getStreak().count||0;}catch(e){return 0;}}
  function valeur(p,r){
    if(r.type==='coupe'){const m=medailles(p);return m?+m.coupe||0:0;}
    if(r.type==='serie')return serie();
    return Math.max(0,(p.coffres||0)-(r.base||0));
  }
  function progres(p){
    const r=p.recompense;if(!r)return null;
    const v=r.ok?r.n:Math.min(valeur(p,r),r.n);
    if(!r.ok&&v>=r.n){r.ok=true;saveApp();}   // acquise : une série perdue ne la retire pas
    return {r:r,v:v};
  }
  function condition(r){
    if(r.type==='coupe')return COUPES[r.n];
    if(r.type==='serie')return r.n+' jours de suite 🔥';
    return r.n===1?'1 coffre de quête 🎁':r.n+' coffres de quête 🎁';
  }

  // ── Petits outils d'affichage ───────────────
  function el(tag,css,txt){
    const e=document.createElement(tag);if(css)e.style.cssText=css;
    if(txt!=null)e.textContent=txt;return e;
  }
  function barre(v,n,fond,couleur){
    const b=el('div','height:12px;border-radius:8px;overflow:hidden;margin:8px 0 4px;background:'+fond);
    b.appendChild(el('div','height:100%;border-radius:8px;background:'+couleur+';width:'+Math.round(v/n*100)+'%'));
    return b;
  }

  // ── Accueil ─────────────────────────────────
  function carte(){
    const p=profil(),sc=document.querySelector('#scr-home .sc');if(!sc)return;
    const vieux=document.getElementById('h-recompense');if(vieux)vieux.remove();
    if(!p)return;
    compterCoffre(p);
    const s=progres(p);if(!s)return;
    const r=s.r,d=el('div','background:var(--w);color:var(--t);border-radius:18px;padding:14px;margin:4px 0 10px;box-shadow:var(--sh);text-align:center');
    d.id='h-recompense';
    d.appendChild(el('div','font-weight:900;font-size:17px',r.ok?'🎉 Bravo, tu as gagné !':'🎁 Ta récompense'));
    const t=el('div','font-weight:900;font-size:20px;margin:6px 0;overflow-wrap:anywhere',r.txt);
    t.className='no-i18n';t.dir='auto';d.appendChild(t);
    if(r.ok)d.appendChild(el('div','font-size:14px;font-weight:800;color:var(--tl)','Montre cet écran à tes parents.'));
    else{
      d.appendChild(el('div','font-size:13px;font-weight:800;color:var(--tl)',condition(r)));
      d.appendChild(barre(s.v,r.n,'#E5E7EB','#6C63FF'));
      const c=el('div','font-size:13px;font-weight:900',s.v+' / '+r.n);c.dir='ltr';d.appendChild(c);
    }
    const mods=sc.querySelector('.home-modules');
    if(mods)sc.insertBefore(d,mods);else sc.appendChild(d);
    if(r.ok&&!r.fete)setTimeout(()=>{
      if(r.fete||profil()!==p||!document.querySelector('#scr-home.on'))return;
      r.fete=true;saveApp();try{celebrate();sndStar();}catch(e){}
    },700);
  }

  // ── Espace Parents : récompense ─────────────
  const BTN='min-height:48px;padding:10px 14px;border-radius:12px;border:none;font-weight:800;font-size:14px;cursor:pointer;';
  const CHAMP='width:100%;box-sizing:border-box;min-height:48px;padding:10px;border-radius:10px;border:2px solid #DDD;background:#fff;color:#222;font-size:15px;margin-top:6px';
  function blocRecompense(p,boite){
    boite.textContent='';
    boite.appendChild(el('b','display:block;margin-bottom:6px','🎁 Récompense des parents'));
    const qui=el('div','font-size:13px;margin-bottom:6px');
    qui.appendChild(el('span',null,'Pour : '));
    const nom=el('span','font-weight:800',p.name);nom.className='no-i18n';qui.appendChild(nom);
    boite.appendChild(qui);
    const s=progres(p);
    if(s){
      const t=el('div','font-weight:900;font-size:16px;overflow-wrap:anywhere',s.r.txt);t.className='no-i18n';boite.appendChild(t);
      boite.appendChild(el('div','font-size:13px',condition(s.r)));
      boite.appendChild(barre(s.v,s.r.n,'#E5E7EB','#16A34A'));
      boite.appendChild(el('div','font-size:13px;font-weight:800;margin-bottom:8px',s.r.ok?'✅ Débloquée ! À vous de jouer.':s.v+' / '+s.r.n));
      if(s.r.ok){
        const fait=el('button',BTN+'width:100%;background:#16A34A;color:#fff;margin-bottom:6px','✔️ Récompense donnée');
        fait.onclick=()=>{
          p.recompensesDonnees=(p.recompensesDonnees||[]).concat({txt:s.r.txt,d:jour()}).slice(-10);
          delete p.recompense;saveApp();toast('🎉 C\'est noté !','success');blocRecompense(p,boite);
        };
        boite.appendChild(fait);
      }
      const x=el('button',BTN+'width:100%;background:#eee;color:#333','Changer de récompense');
      x.onclick=()=>{delete p.recompense;saveApp();blocRecompense(p,boite);};
      boite.appendChild(x);
      return;
    }
    const inp=el('input',CHAMP);inp.type='text';inp.maxLength=60;inp.placeholder='Votre récompense';inp.setAttribute('aria-label','Votre récompense');
    const idees=el('div','display:flex;flex-wrap:wrap;gap:6px');
    IDEES.forEach(i=>{
      const b=el('button',BTN+'background:#fff;color:#333;border:2px solid #DDD;font-size:13px',i);b.type='button';
      b.onclick=()=>{inp.value=b.textContent;};idees.appendChild(b);
    });
    boite.appendChild(idees);boite.appendChild(inp);
    boite.appendChild(el('div','font-size:13px;font-weight:800;margin-top:10px','Elle se débloque avec :'));
    const sel=el('select',CHAMP);sel.setAttribute('aria-label','Elle se débloque avec');
    const opt=(v,txt)=>{const o=el('option',null,txt);o.value=v;sel.appendChild(o);};
    const m=medailles(p);
    if(m)for(let i=(+m.coupe||0)+1;i<=3;i++)opt('coupe:'+i,COUPES[i]);
    [3,5,7,14,30].filter(n=>n>serie()).forEach(n=>opt('serie:'+n,n+' jours de suite 🔥'));
    [1,3,5,10].forEach(n=>opt('coffres:'+n,condition({type:'coffres',n:n})));
    boite.appendChild(sel);
    const ok=el('button',BTN+'width:100%;background:#6C63FF;color:#fff;margin-top:8px','Choisir cette récompense');
    ok.onclick=()=>{
      const txt=inp.value.replace(/\s+/g,' ').trim().slice(0,60);
      if(!txt){toast('✍️ Écrivez ou choisissez une récompense');inp.focus();return;}
      const v=sel.value.split(':');
      compterCoffre(p);
      p.recompense={txt:txt,type:v[0],n:+v[1],base:p.coffres||0,d:jour()};
      saveApp();blocRecompense(p,boite);
      try{window.buildHome();}catch(e){}
    };
    boite.appendChild(ok);
  }

  // ── Espace Parents : bilan de la semaine ────
  function bilan(p){
    const j=jour(),H=p.histo||{},mat={};
    let jours=0,n=0,ok=0,maitrise=0;
    for(let d=j-6;d<=j;d++){
      const h=H[d];if(!h)continue;
      jours++;n+=h.n;ok+=h.ok;maitrise+=h.m||0;
      Object.keys(h.mat||{}).forEach(k=>{const x=mat[k]||(mat[k]=[0,0]);x[0]+=h.mat[k][0];x[1]+=h.mat[k][1];});
    }
    const m=medailles(p);
    const med=((m&&m.liste)||[]).filter(x=>x&&x.date&&jourDe(x.date)>j-7);
    // à encourager : la moins réussie (au moins 5 réponses), sauf si tout est déjà très bien réussi
    const faible=Object.keys(mat).filter(k=>mat[k][0]>=5&&mat[k][1]/mat[k][0]<0.8)
      .sort((a,b)=>mat[a][1]/mat[a][0]-mat[b][1]/mat[b][0])[0];
    return {jours,n,ok,mat,maitrise,med,faible};
  }
  // chaque ligne = [libellé fixe, valeur] dans deux éléments, pour la traduction
  function ligne(boite,lib,val,fixe){
    const l=el('div','display:flex;justify-content:space-between;gap:10px;font-size:13px;padding:3px 0');
    l.setAttribute('data-l','');
    l.appendChild(el('span',null,lib));
    const v=el('span','font-weight:800;text-align:end',val);if(fixe)v.className='no-i18n';l.appendChild(v);
    boite.appendChild(l);
  }
  function blocBilan(p,boite){
    const b=bilan(p);
    boite.appendChild(el('b','display:block;margin-bottom:6px','📅 Bilan de la semaine'));
    ligne(boite,'Jours joués',b.jours+' / 7',true);
    ligne(boite,'Questions répondues',String(b.n),true);
    if(b.n)ligne(boite,'Réussite',Math.round(b.ok/b.n*100)+' %',true);
    Object.keys(b.mat).forEach(k=>{const x=b.mat[k];ligne(boite,NOMS[k]||k,x[1]+' / '+x[0]+' ('+Math.round(x[1]/x[0]*100)+' %)',true);});
    ligne(boite,'Questions du carnet maîtrisées',String(b.maitrise),true);
    if(medailles(p)){
      ligne(boite,'Médailles gagnées',String(b.med.length),true);
      b.med.forEach(x=>{
      const noms={maths:'Mathématiques',logique:'Logique',sciences:'Sciences',histoire:'Histoire',geo:'Géographie'};
      ligne(boite,['','🥉','🥈','🥇'][x.niveau]||'🏅',noms[x.matiere]||x.matiere);
    });
    }
    if(b.faible)ligne(boite,'Matière à encourager',NOMS[b.faible]||b.faible);
    const mot=el('div','font-size:13px;margin:8px 0',b.jours?'Chaque petit pas compte. Bravo pour les efforts !':'Une nouvelle semaine commence : une petite partie ensemble ?');
    mot.setAttribute('data-l','');boite.appendChild(mot);
    const s=el('button',BTN+'width:100%;background:#6C63FF;color:#fff','📤 Partager');
    s.onclick=()=>partager(p,boite);
    boite.appendChild(s);
  }
  // le texte est lu à l'écran : il est donc déjà dans la langue affichée ; prénom seul
  function partager(p,boite){
    const prenom=String(p.name||'').trim().split(/\s+/)[0];
    const titre=boite.querySelector('b').textContent;
    const lignes=Array.from(boite.querySelectorAll('[data-l]'),l=>
      l.children.length?Array.from(l.children,c=>c.textContent).join(' : '):l.textContent);
    const texte=titre+' · '+prenom+'\n'+lignes.join('\n')+'\nPocketSage Academy';
    if(navigator.share){
      navigator.share({text:texte}).catch(e=>{if(!e||e.name!=='AbortError')copier(texte);});
    }else copier(texte);
  }
  function copier(texte){
    const reussi=()=>toast('📋 Bilan copié !','success');
    const repli=()=>{
      const z=el('textarea','position:fixed;opacity:0');z.value=texte;document.body.appendChild(z);z.select();
      let ok=false;try{ok=document.execCommand('copy');}catch(e){}
      z.remove();if(ok)reussi();else toast('La copie n\'a pas fonctionné','err');
    };
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(texte).then(reussi,repli);
    else repli();
  }

  function panneau(){
    const p=profil(),box=document.getElementById('parent-box');
    if(!p||!box||!box.firstElementChild)return;
    const corps=box.firstElementChild,repere=corps.children[2]||null; // après le titre et le résumé de l'enfant
    const a=el('div','background:#FFF6EC;color:#222;border-radius:12px;padding:12px 14px;margin-bottom:12px');a.id='pp-recompense';
    const b=el('div','background:#F0FBF6;color:#222;border-radius:12px;padding:12px 14px;margin-bottom:14px');b.id='pp-bilan';
    compterCoffre(p);
    blocRecompense(p,a);blocBilan(p,b);
    corps.insertBefore(a,repere);corps.insertBefore(b,repere);
  }
  const panneauAvant=window._showParentPanel;
  window._showParentPanel=function(){panneauAvant.apply(this,arguments);try{panneau();}catch(e){console.error('parents-plus:',e);}};

  const avant=window.buildHome;
  window.buildHome=function(){avant.apply(this,arguments);try{carte();}catch(e){console.error('parents-plus:',e);}};
  if(profil()&&document.querySelector('#scr-home.on'))window.buildHome();
})();

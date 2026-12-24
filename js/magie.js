// 🎩 Magie : des tours à débloquer en avançant. Par enfant, sur le téléphone.
(function(){
  'use strict';
  const GRADES=[[0,'🪄','Apprenti'],[5,'🎩','Magicien'],[12,'✨','Grand magicien'],[24,'🌟','Maître magicien']];
  const profil=()=>(typeof P==='function'?P():null);
  const el=(t,css,txt)=>{const e=document.createElement(t);if(css)e.style.cssText=css;if(txt!==undefined)e.textContent=txt;return e;};
  const CARTE='background:var(--w);border-radius:18px;padding:14px;margin-bottom:10px;box-shadow:var(--sh);color:var(--t)';
  const BOUTON='display:flex;align-items:center;gap:12px;width:100%;min-height:56px;border:none;border-radius:16px;padding:10px 14px;margin-bottom:8px;font-family:var(--f);font-weight:800;font-size:15px;text-align:start;cursor:pointer;';

  // Liste de l'enfant : d'abord les tours de sa tranche d'âge, en alternance avec les plus faciles
  function liste(p){
    const a=ageNum(p.age),ok=(window.MAGIE_TOURS||[]).filter(t=>t.ageMin<=a).sort((x,y)=>x.rang-y.rang);
    if(!ok.length)return ok;
    const haut=Math.max(...ok.map(t=>t.ageMin)),A=ok.filter(t=>t.ageMin===haut),B=ok.filter(t=>t.ageMin!==haut),r=[];
    while(A.length||B.length){if(A.length)r.push(A.shift());if(B.length)r.push(B.shift());}
    return r;
  }
  // 3 tours au départ, puis 1 toutes les 15 étoiles et 1 par coffre de quête ouvert ; jamais repris
  function etat(p){
    const m=p.magie||(p.magie={n:3,faits:{}});
    const n=3+Math.floor((p.score||0)/15)+(p.coffres||0);
    if(n>m.n){m.n=n;saveApp();}
    return m;
  }
  const grade=n=>GRADES.filter(g=>n>=g[0]).pop();

  function ecran(){
    let s=document.getElementById('scr-magie');
    if(!s){
      s=el('div');s.className='scr';s.id='scr-magie';
      s.innerHTML='<div class="hdr"><button class="hbk" aria-label="Retour"></button><div class="htit">🎩 Magie</div></div><div class="sc" id="magie-c"></div>';
      document.getElementById('scr-home').parentNode.appendChild(s);
    }
    return s;
  }
  function ouvrir(){
    const p=profil();if(!p)return;
    const s=ecran();show('magie');
    if(!s.classList.contains('on'))return; // couvre-feu du soir
    const c=document.getElementById('magie-c');c.innerHTML='';c.scrollTop=0;
    s.querySelector('.hbk').onclick=()=>goHome();
    const m=etat(p),l=liste(p),faits=Object.keys(m.faits).length,g=grade(faits);
    const t=el('div',CARTE+';text-align:center');
    t.appendChild(el('div','font-size:44px',g[1]));
    t.appendChild(el('div','font-size:19px;font-weight:900',g[2]));
    const x=el('div','font-size:13px;font-weight:700;color:var(--tl);margin-top:4px');
    x.appendChild(el('span','','Tours réussis : '));x.appendChild(el('span','',faits+' / '+l.length));t.appendChild(x);
    t.appendChild(el('div','font-size:13px;font-weight:700;color:var(--tl);margin-top:6px','Gagne des étoiles et ouvre des coffres pour débloquer de nouveaux tours.'));
    c.appendChild(t);
    l.forEach((tr,i)=>{
      const ouvert=i<m.n,b=el('button',BOUTON+(ouvert?'background:var(--w);color:var(--t);box-shadow:var(--sh)':'background:rgba(128,128,128,.14);color:var(--tl);cursor:default'));
      b.appendChild(el('span','font-size:28px',ouvert?tr.emoji:'🔒'));
      b.appendChild(el('span','flex:1',ouvert?tr.titre:'Tour mystère'));
      if(m.faits[tr.id])b.appendChild(el('span','','✅'));
      if(ouvert)b.onclick=()=>{try{sndTap();}catch(e){}detail(tr);};else b.disabled=true;
      c.appendChild(b);
    });
  }
  function detail(tr){
    const p=profil(),m=etat(p),c=document.getElementById('magie-c');c.innerHTML='';c.scrollTop=0;
    document.querySelector('#scr-magie .hbk').onclick=()=>ouvrir();
    const bloc=(titre,contenu)=>{const d=el('div',CARTE);d.appendChild(el('div','font-size:13px;font-weight:900;color:var(--v);margin-bottom:6px',titre));d.appendChild(contenu);c.appendChild(d);return d;};
    const texte=s=>el('div','font-size:15px;font-weight:700;line-height:1.5',s);
    const h=el('div',CARTE+';text-align:center');h.appendChild(el('div','font-size:48px',tr.emoji));h.appendChild(el('div','font-size:20px;font-weight:900',tr.titre));c.appendChild(h);
    if(tr.adulte)c.appendChild(el('div','background:#FEF3C7;color:#92400E;border-radius:14px;padding:12px;margin-bottom:10px;font-weight:800;font-size:14px','👨‍👧 Demande l’aide d’un adulte pour ce tour.'));
    bloc('Ce que voit le public',texte(tr.effet));
    const mat=el('ul','margin:0;padding-inline-start:20px;font-size:15px;font-weight:700');tr.materiel.forEach(x=>mat.appendChild(el('li','',x)));bloc('Il te faut',mat);
    const sec=el('div');sec.appendChild(el('div','font-size:14px;font-weight:700;color:var(--tl);margin-bottom:8px','Chut ! Ne montre pas cette page à ton public.'));
    const voir=el('button',BOUTON+'justify-content:center;background:var(--v);color:#fff;margin:0','🤫 Voir le secret');
    voir.onclick=()=>{
      sec.innerHTML='';
      const gif=document.createElement('img');gif.alt='';gif.style.cssText='width:100%;border-radius:14px;margin-bottom:8px';
      gif.onerror=()=>gif.remove();gif.src='magie/'+tr.id+'.gif';sec.appendChild(gif);
      const ol=el('ol','margin:0;padding-inline-start:22px;font-size:15px;font-weight:700;line-height:1.55');
      tr.etapes.forEach(x=>ol.appendChild(el('li','margin-bottom:6px',x)));sec.appendChild(ol);
    };
    sec.appendChild(voir);bloc('Le secret',sec);
    const lg=String((P()&&P().native)||'FR').slice(0,2).toUpperCase();
    const pdf=el('a',BOUTON+'justify-content:center;text-decoration:none;background:#8B5CF6;color:#fff','📥 Télécharger la fiche PDF');
    pdf.href='magie/fiches/'+(['FR','EN','ES','PT','IT','DE','NL','RU','UK','AR','ZH'].includes(lg)?lg:'FR')+'/'+tr.id+'.pdf';
    pdf.download=tr.id+'.pdf';c.appendChild(pdf);
    bloc('Ce que tu dis',texte(tr.boniment));
    bloc('Astuce de magicien',texte(tr.astuce));
    const fini=!!m.faits[tr.id];
    const ok=el('button',BOUTON+'justify-content:center;color:#fff;background:'+(fini?'#16A34A':'#6C63FF'),fini?'✅ Tour réussi':'🎉 J’ai réussi ce tour !');
    ok.onclick=()=>{if(m.faits[tr.id])return;m.faits[tr.id]=1;markStreakToday();saveApp();try{sndStar();celebrate();}catch(e){}ok.textContent='✅ Tour réussi';ok.style.background='#16A34A';};
    c.appendChild(ok);
  }
  window.openMagie=ouvrir;

  function bouton(){
    const p=profil(),sc=document.querySelector('#scr-home .sc');if(!sc)return;
    const v=document.getElementById('h-magie');if(v)v.remove();
    if(!p||!window.MAGIE_TOURS)return;
    const m=etat(p),b=el('button',BOUTON+'background:linear-gradient(135deg,#4C1D95,#7C3AED);color:#fff;padding:16px 18px');b.id='h-magie';
    b.appendChild(el('span','font-size:34px','🎩'));
    const t=el('span','flex:1');t.appendChild(el('span','display:block;font-size:17px;font-weight:900','Magie'));t.appendChild(el('span','display:block;font-size:13px','Apprends des tours et épate ta famille'));b.appendChild(t);
    b.appendChild(el('span','',Math.min(m.n,liste(p).length)+' 🔓'));
    b.onclick=()=>{try{sndTap();}catch(e){}ouvrir();};
    const mods=sc.querySelector('.home-modules');if(mods)sc.insertBefore(b,mods);else sc.appendChild(b);
  }
  // médailles, famille et magie : trois tuiles côte à côte, pour un accueil moins long
  function tuiles(){
    const sc=document.querySelector('#scr-home .sc');if(!sc)return;
    const v=document.getElementById('h-tuiles');
    const l=[['h-medailles','🏆','Mes trophées'],['h-famille','👨‍👩‍👧','En famille'],['h-magie','🎩','Magie']].map(x=>[document.querySelector('#scr-home .sc > #'+x[0]),x]).filter(x=>x[0]);
    if(v&&!l.length)return; if(v)v.remove(); if(!l.length)return;
    const g=el('div','display:grid;grid-template-columns:repeat('+l.length+',minmax(0,1fr));gap:8px;margin:4px 0 10px');g.id='h-tuiles';
    sc.insertBefore(g,l[0][0]);
    l.forEach(([b,[,ico,nom]])=>{
      b.style.cssText='display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:84px;border:none;border-radius:16px;padding:8px 4px;margin:0;font-family:var(--f);cursor:pointer;background:var(--w);color:var(--t);box-shadow:var(--sh)';
      b.innerHTML='';b.appendChild(el('span','font-size:30px;line-height:1',ico));b.appendChild(el('span','font-size:13px;font-weight:900;text-align:center',nom));g.appendChild(b);
    });
  }
  const avant=window.buildHome;
  window.buildHome=function(){avant.apply(this,arguments);try{bouton();tuiles();}catch(e){console.error('magie:',e);}};
  if(profil()&&document.querySelector('#scr-home.on'))window.buildHome();
})();

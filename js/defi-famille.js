// 👨‍👩‍👧 Défi en famille : l'enfant et un proche jouent à tour de rôle sur le même téléphone, chacun à son niveau.
// Seules les réponses de l'enfant (profil courant) sont enregistrées (étoiles, carnet). Rien pour l'adversaire.
(function(){
  'use strict';
  const NB=5;   // questions par joueur
  const MATIERES=[['maths','🔢'],['suites','🧩'],['sciences','🔬'],['histoire','📜'],['geo','🌍']];
  const CLASSES_CHOIX=[['GS',5],['CP',6],['CE1',7],['CE2',8],['CM1',9],['CM2',10],['6ème',11],['5ème',12],['4ème',13],['3ème',14],['Lycée',16],['Adulte',19]];
  const profil=()=>(typeof P==='function'?P():null);
  let partie=null;

  function son(f){try{f();}catch(e){}}
  function el(tag,style,texte){const n=document.createElement(tag);if(style)n.style.cssText=style;if(texte!==undefined)n.textContent=texte;return n;}
  const BTN='display:block;width:100%;min-height:52px;margin-top:10px;padding:12px 16px;border:none;border-radius:16px;font-family:var(--f);font-size:16px;font-weight:800;cursor:pointer;';
  function gros(texte,fond,couleur,action){
    const b=el('button',BTN+'background:'+fond+';color:'+couleur+';box-shadow:var(--sh)',texte);
    b.type='button';b.onclick=()=>{son(()=>sndTap());action();};return b;
  }
  const principal=(t,a)=>gros(t,'#6C63FF','#fff',a);
  const carte=()=>el('div','background:var(--w);border-radius:18px;padding:18px 14px;margin-bottom:10px;box-shadow:var(--sh);text-align:center;color:var(--t)');

  function ecran(){
    let s=document.getElementById('scr-famille');
    if(!s){
      s=el('div');s.className='scr';s.id='scr-famille';
      s.innerHTML='<div class="hdr"><button class="hbk" aria-label="Retour"></button><div class="htit">👨‍👩‍👧 Défi en famille</div></div><div class="sc" id="famille-c"></div>';
      s.querySelector('.hbk').onclick=()=>{partie=null;goHome();};
      const ref=document.getElementById('scr-parcours');
      (ref?ref.parentNode:document.body).insertBefore(s,ref);
    }
    return s;
  }
  function zone(){const c=document.getElementById('famille-c');c.innerHTML='';c.scrollTop=0;return c;}

  // ── Choix de l'adversaire ──
  function ouvrir(){
    const p=profil();if(!p)return;
    partie=null;ecran();show('famille');
    if(!document.getElementById('scr-famille').classList.contains('on'))return;   // couvre-feu du soir
    const c=zone();
    const intro=carte();
    intro.appendChild(el('div','font-size:44px;line-height:1.2','🤝'));
    intro.appendChild(el('div','font-size:18px;font-weight:900','Jouez à deux, chacun à son niveau'));
    intro.appendChild(el('div','font-size:14px;font-weight:700;color:var(--tl);margin-top:6px','5 questions chacun, à tour de rôle. Vous gagnez des points pour la même équipe.'));
    c.appendChild(intro);
    const titre=t=>el('div','font-size:15px;font-weight:900;color:var(--t);margin:14px 4px 0',t);
    const autres=(APP.profiles||[]).filter(x=>x&&x!==p);
    if(autres.length){
      c.appendChild(titre('Qui joue avec toi ?'));
      autres.forEach(x=>{
        const b=gros('','var(--w)','var(--t)',()=>lancer({nom:x.name,age:ageNum(x.age),profil:x}));
        b.appendChild(el('span','', '🙂 '));b.appendChild(el('span','',x.name));c.appendChild(b);
      });
    }
    c.appendChild(titre(autres.length?'Ou une autre personne : son niveau':'Choisis le niveau de la personne qui joue avec toi'));
    const grille=el('div','display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:2px');
    CLASSES_CHOIX.filter(([n])=>n!=='Adulte'||window.SUP_ACTIF).forEach(([n,age])=>{
      const adulte=n==='Adulte';
      const b=gros(n,adulte?'#6C63FF':'var(--w)',adulte?'#fff':'var(--t)',()=>lancer({nom:adulte?'Adulte':'Invité',age:age,profil:null}));
      b.style.padding='10px 4px';
      if(adulte){b.style.gridColumn='1/-1';}
      grille.appendChild(b);
    });
    c.appendChild(grille);
  }

  // ── Tirage des questions ──
  function choixDe(q){return q.choix||q.elements;}
  function valide(q){const ch=choixDe(q);return !!(q&&q.id&&q.enonce&&Array.isArray(ch)&&ch.length>1&&ch.some(x=>String(x)===String(q.rep)));}
  // une question par matière, adaptée à l'âge ; complétée par les autres matières si l'une est vide
  function tirer(age,pris,dejaReussies){
    const pools=shuffle(MATIERES.slice()).map(([k,ico])=>{
      let l=[];
      try{l=(filterByAge(DATA[k]||[],age)||[]).filter(valide);}catch(e){console.error('famille:',e);}
      l=shuffle(l.slice());
      // d'abord les questions que l'enfant n'a pas encore réussies
      if(dejaReussies)l.sort((a,b)=>(dejaReussies[a.id]===true)-(dejaReussies[b.id]===true));
      return {ico:ico,l:l};
    });
    const res=[];
    for(let tour=0;res.length<NB&&tour<NB;tour++){
      pools.forEach(m=>{
        if(res.length>=NB)return;
        const q=m.l.find(x=>!pris.has(x.id));
        if(q){pris.add(q.id);res.push({q:q,ico:m.ico});}
      });
    }
    return res;
  }

  function lancer(adv){
    const p=profil();if(!p)return;
    const pris=new Set();
    const enfant={nom:p.name,age:ageNum(p.age),profil:p,enfant:true,score:0};
    enfant.questions=tirer(enfant.age,pris,p.done||{});
    const autre={nom:adv.nom,age:adv.age,profil:adv.profil,enfant:false,score:0};
    autre.questions=tirer(autre.age,pris,null);
    const n=Math.min(enfant.questions.length,autre.questions.length);
    if(!n){toast('Pas de questions pour ce niveau','info');return;}
    partie={joueurs:[enfant,autre],tour:0,total:n*2};
    passer();
  }

  // ── Passage du téléphone ──
  function passer(){
    const g=partie;if(!g)return;
    const j=g.joueurs[g.tour%2],c=zone();
    const d=carte();d.style.padding='36px 14px';
    d.appendChild(el('div','font-size:60px;line-height:1.2','📱'));
    d.appendChild(el('div','font-size:17px;font-weight:800;color:var(--tl)','Passe le téléphone à'));
    d.appendChild(el('div','font-size:30px;font-weight:900;margin-top:4px;overflow-wrap:anywhere',j.nom));
    const num=el('div','font-size:13px;font-weight:700;color:var(--tl);margin-top:10px');
    num.appendChild(el('span','','Question '));
    const x=el('span','',(Math.floor(g.tour/2)+1)+' / '+(g.total/2));x.dir='ltr';num.appendChild(x);
    d.appendChild(num);c.appendChild(d);
    c.appendChild(principal('Je suis prêt ! ▶',question));
  }

  function lire(q){
    try{if(window._playMp3&&_playMp3(q.id,q.enonce))return;}catch(e){}
    try{ttsSpeak(q.enonce,q._lg||'FR');}catch(e){}
  }

  // ── Une question ──
  function question(){
    const g=partie;if(!g)return;
    const j=g.joueurs[g.tour%2],{q,ico}=j.questions[Math.floor(g.tour/2)],c=zone();
    const tete=el('div','display:flex;justify-content:space-between;gap:8px;font-size:14px;font-weight:900;color:var(--tl);margin:0 4px 8px');
    tete.appendChild(el('span','overflow-wrap:anywhere',j.nom));
    const x=el('span','white-space:nowrap',ico+' '+(Math.floor(g.tour/2)+1)+' / '+(g.total/2));x.dir='ltr';tete.appendChild(x);
    c.appendChild(tete);
    const d=carte();
    d.appendChild(el('div','font-size:18px;font-weight:900;line-height:1.4',q.enonce));
    if(Array.isArray(q.sequence))d.appendChild(el('div','font-size:24px;font-weight:900;margin-top:10px',q.sequence.join('  ')+'  ❓'));
    const ecouter=gros('🔊 Écouter','var(--bg)','var(--t)',()=>lire(q));
    ecouter.style.cssText+=';width:auto;min-height:48px;margin:12px auto 0;box-shadow:none;font-size:14px';
    d.appendChild(ecouter);c.appendChild(d);
    let repondu=false;
    const boutons=shuffle(choixDe(q).slice()).map(ch=>{
      const b=el('button',BTN+'background:var(--w);color:var(--t);box-shadow:var(--sh);border:3px solid transparent',String(ch));
      b.type='button';
      b.onclick=()=>{
        if(repondu||partie!==g)return;repondu=true;
        const ok=String(ch)===String(q.rep);
        if(ok){j.score++;son(()=>sndOK());}else son(()=>sndTap());
        if(j.enfant)noter(j.profil,q,ok);
        boutons.forEach(o=>{
          o.disabled=true;
          if(o.dataset.v===String(q.rep)){o.style.background='#DCFCE7';o.style.color='#166534';o.style.borderColor='#16A34A';}
        });
        if(!ok){b.style.background='#FEF3C7';b.style.color='#92400E';b.style.borderColor='#F59E0B';}
        const r=carte();r.style.marginTop='12px';
        r.appendChild(el('div','font-size:17px;font-weight:900',ok?'✅ Bravo !':'💪 Bien essayé ! La bonne réponse est en vert.'));
        if(q.expl)r.appendChild(el('div','font-size:14px;font-weight:700;color:var(--tl);margin-top:6px',q.expl));
        c.appendChild(r);
        const fin=g.tour+1>=g.total;
        const suite=principal(fin?'Voir le résultat 🎉':'Continuer ▶',()=>{if(partie!==g)return;g.tour++;fin?bilan():passer();});
        c.appendChild(suite);
        try{suite.scrollIntoView({block:'nearest',behavior:'smooth'});}catch(e){}
      };
      b.dataset.v=String(ch);c.appendChild(b);return b;
    });
  }

  // comme ailleurs dans l'appli : étoile à la première réussite, et carnet du Sensei
  function noter(p,q,ok){
    if(!p||profil()!==p)return;
    try{
      p.done=p.done||{};
      if(ok&&!p.done[q.id]){p.score++;p.done[q.id]=true;son(()=>sndStar());}
      else if(!p.done[q.id])p.done[q.id]=false;
      saveApp();
      if(window.carnetNote)carnetNote(q,ok);
    }catch(e){console.error('famille noter:',e);}
  }

  // ── Résultat ──
  function bilan(){
    const g=partie;if(!g)return;
    const c=zone(),total=g.joueurs[0].score+g.joueurs[1].score;
    const d=carte();d.style.padding='24px 14px';
    d.appendChild(el('div','font-size:60px;line-height:1.2','🏆'));
    d.appendChild(el('div','font-size:22px;font-weight:900','Victoire d’équipe !'));
    const eq=el('div','font-size:34px;font-weight:900;color:#6C63FF;margin-top:6px',total+' / '+g.total);eq.dir='ltr';d.appendChild(eq);
    d.appendChild(el('div','font-size:14px;font-weight:700;color:var(--tl)','bonnes réponses ensemble'));
    d.appendChild(el('div','font-size:16px;font-weight:800;margin-top:12px','Bravo à tous les deux ! Vous avez appris ensemble.'));
    c.appendChild(d);
    g.joueurs.forEach(j=>{
      const l=el('div','display:flex;justify-content:space-between;gap:10px;background:var(--w);border-radius:14px;padding:14px;margin-bottom:8px;box-shadow:var(--sh);font-size:16px;font-weight:800;color:var(--t)');
      const n=el('span','overflow-wrap:anywhere','👏 ');n.appendChild(el('span','',j.nom));l.appendChild(n);
      const s=el('span','white-space:nowrap',j.score+' / '+(g.total/2));s.dir='ltr';l.appendChild(s);
      c.appendChild(l);
    });
    const adv=g.joueurs[1];
    c.appendChild(principal('🔁 Rejouer',()=>lancer(adv)));
    c.appendChild(gros('Changer de joueur','var(--w)','var(--t)',ouvrir));
    c.appendChild(gros('Accueil','var(--w)','var(--t)',()=>{partie=null;goHome();}));
    son(()=>celebrate());
  }

  window.familleOuvrir=ouvrir;

  function bouton(){
    const p=profil(),sc=document.querySelector('#scr-home .sc');if(!sc)return;
    const vieux=document.getElementById('h-famille');if(vieux)vieux.remove();
    if(!p)return;
    const b=el('button','display:flex;align-items:center;gap:14px;width:100%;margin:4px 0 10px;padding:16px 18px;border:none;border-radius:18px;background:linear-gradient(135deg,#6D28D9,#BE185D);color:#fff;font-family:var(--f);text-align:start;cursor:pointer');
    b.id='h-famille';b.type='button';
    b.innerHTML='<span style="font-size:36px;line-height:1">👨‍👩‍👧</span><span style="flex:1"><span style="display:block;font-size:17px;font-weight:900">Défi en famille</span><span style="display:block;font-size:13px;font-weight:700">À deux sur le même téléphone</span></span><span style="font-size:22px">▶️</span>';
    b.onclick=()=>{son(()=>sndTap());ouvrir();};
    const mods=sc.querySelector('.home-modules');
    if(mods)sc.insertBefore(b,mods);else sc.appendChild(b);
  }
  const avant=window.buildHome;
  window.buildHome=function(){avant.apply(this,arguments);try{bouton();}catch(e){console.error('famille:',e);}};
  if(profil()&&document.querySelector('#scr-home.on'))window.buildHome();
})();

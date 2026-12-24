// 🏅 Médailles 🥉🥈🥇 par matière et par classe, coupes 🏆 et diplômes. Par enfant, sur le téléphone.
// p.medailles = {classe:{matiere:0..3}} · p.medaillesDates = {classe:{matiere:{niveau:'AAAA-MM-JJ'}}}
// p.medaillesCoupes = {classe:{niveau:'AAAA-MM-JJ'}} (une coupe gagnée reste) · p.medaillesEssai = {'classe|matiere':jour}
(function(){
  'use strict';
  const MAT={maths:['🔢','Mathématiques','maths'],logique:['🧩','Logique','suites'],sciences:['🔬','Sciences','sciences'],
    histoire:['📜','Histoire','histoire'],geo:['🌍','Géographie','geo']};
  const ICO=['','🥉','🥈','🥇'], NOM=['','Bronze','Argent','Or'], SEUIL=[0,30,55,80], FOND=['','#B87333','#A8B0BC','#E8B400'];
  const NB=10, REUSSITE=8;
  const jour=()=>Math.floor((Date.now()-new Date().getTimezoneOffset()*60000)/86400000);
  const dateJour=()=>new Date(jour()*86400000).toISOString().slice(0,10);
  const profil=()=>(typeof P==='function'?P():null);
  const nomClasse=cl=>(typeof CLASSE_NOM!=='undefined'&&CLASSE_NOM[cl])||cl;
  const norm=s=>String(s==null?'':s).trim().toLowerCase();
  const niveau=(p,cl,k)=>((p.medailles||{})[cl]||{})[k]||0;
  let examen=null;

  function el(tag,css,texte,cls){
    const e=document.createElement(tag);if(css)e.style.cssText=css;
    if(texte!=null)e.textContent=texte;if(cls)e.className=cls;return e;
  }
  const CARTE='background:var(--w);color:var(--t);border-radius:18px;padding:14px;margin-bottom:10px;box-shadow:var(--sh)';
  function bouton(texte,action,fond){
    const b=el('button','display:block;width:100%;min-height:52px;margin-top:8px;padding:12px 14px;border:none;border-radius:16px;cursor:pointer;font-family:var(--f);font-size:16px;font-weight:900;background:'+(fond||'#5A52D5')+';color:#fff',texte);
    b.type='button';b.onclick=()=>{try{sndTap();}catch(e){}action();};return b;
  }
  function melanger(l){const a=l.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}

  // Même filtre que les modules Savoirs / Logique : la classe de l'enfant (avec la période de l'année)
  function questions(cl,k){
    let l=(DATA[MAT[k][2]]||[]).filter(q=>q&&q.id&&(q.classe||(cl==='Sup'&&_estSup(q)))&&_classeFits(q,cl)&&
      q.enonce&&Array.isArray(q.choix)&&q.choix.some(c=>norm(c)===norm(q.rep)));
    if(window.savoirsVisibles)l=savoirsVisibles(l);
    return l;
  }
  function etat(p,cl){
    return Object.keys(MAT).map(k=>{
      const q=questions(cl,k),faites=q.filter(x=>p.done&&p.done[x.id]===true).length;
      return {k:k,q:q,total:q.length,faites:faites,niv:niveau(p,cl,k)};
    }).filter(m=>m.total>=NB||m.niv>0);
  }
  const pret=m=>m.niv<3&&m.total>=NB&&m.faites*100>=SEUIL[m.niv+1]*m.total;

  function coupe(p,cl){const c=(p.medaillesCoupes||{})[cl]||{};return c[3]?3:c[2]?2:c[1]?1:0;}
  function meilleureCoupe(p){return Object.keys(p.medaillesCoupes||{}).reduce((n,cl)=>Math.max(n,coupe(p,cl)),0);}
  // attribue les coupes de la classe ; renvoie le plus haut niveau nouvellement gagné
  function verifierCoupes(p,cl){
    const dispo=etat(p,cl).filter(m=>m.total>=NB);if(!dispo.length)return 0;
    const min=Math.min.apply(null,dispo.map(m=>m.niv));let neuf=0;
    for(let n=1;n<=min;n++){
      const C=p.medaillesCoupes||(p.medaillesCoupes={}),c=C[cl]||(C[cl]={});
      if(!c[n]){c[n]=dateJour();neuf=n;}
    }
    if(neuf)saveApp();
    return neuf;
  }

  window.medaillesResume=function(p){
    p=p||profil();const r={bronze:0,argent:0,or:0,coupe:0,liste:[]};if(!p)return r;
    const M=p.medailles||{},D=p.medaillesDates||{};
    Object.keys(M).forEach(cl=>Object.keys(M[cl]).forEach(k=>{
      for(let n=1;n<=M[cl][k];n++){
        r[['','bronze','argent','or'][n]]++;
        r.liste.push({classe:cl,matiere:k,niveau:n,date:((D[cl]||{})[k]||{})[n]||null});
      }
    }));
    r.coupe=meilleureCoupe(p);
    return r;
  };

  // Voix : on lit le texte affiché (donc déjà traduit). ttsSpeak respecte le mode silencieux.
  function dire(noeuds){
    setTimeout(()=>{try{
      const p=profil(),t=noeuds.filter(n=>n.isConnected).map(n=>n.textContent).join('. ');
      if(t&&!APP.silent)ttsSpeak(t,String((p&&p.native)||'FR').slice(0,2).toUpperCase());
    }catch(e){}},500);
  }

  // ── Écran ──
  function ecran(titre){
    let s=document.getElementById('scr-medailles');
    if(!s){
      const modele=document.getElementById('scr-parcours')||document.getElementById('scr-home');
      s=el('div',null,null,'scr');s.id='scr-medailles';
      s.innerHTML='<div class="hdr"><button class="hbk" aria-label="Retour"></button><div class="htit"></div></div><div class="sc" id="medailles-c"></div>';
      modele.parentNode.insertBefore(s,modele.nextSibling);
    }
    s.querySelector('.htit').textContent=titre;
    s.querySelector('.hbk').onclick=()=>{if(examen){examen=null;vitrine();}else goHome();};
    const c=s.querySelector('#medailles-c');c.innerHTML='';
    if(!s.classList.contains('on'))show('medailles');
    s.scrollTop=0;c.scrollTop=0;window.scrollTo(0,0);
    return c;
  }

  function rangee(niv){
    const r=el('div','display:flex;gap:6px;font-size:28px;line-height:1');r.setAttribute('aria-label','Médailles gagnées : '+niv+' sur 3');
    for(let n=1;n<=3;n++)r.appendChild(el('span',n<=niv?'':'filter:grayscale(1);opacity:.25',ICO[n]));
    return r;
  }
  function coupes(niv){
    const r=el('div','display:flex;justify-content:center;gap:12px;margin-top:8px');
    for(let n=1;n<=3;n++){
      const d=el('div','text-align:center;font-size:12px;font-weight:800;min-width:64px'+(n<=niv?'':';opacity:.3;filter:grayscale(1)'));
      d.appendChild(el('div','font-size:28px;width:52px;height:52px;line-height:52px;margin:0 auto 2px;border-radius:50%;background:'+FOND[n],'🏆'));
      d.appendChild(el('span',null,NOM[n]));r.appendChild(d);
    }
    return r;
  }

  function carteMatiere(p,cl,m){
    const d=el('div',CARTE),haut=el('div','display:flex;align-items:center;gap:8px');
    const t=el('div','flex:1;font-size:17px;font-weight:900');t.appendChild(el('span',null,MAT[m.k][0]+' '));t.appendChild(el('span',null,MAT[m.k][1]));
    haut.appendChild(t);haut.appendChild(rangee(m.niv));d.appendChild(haut);
    if(m.niv>=3){d.appendChild(el('div','font-size:14px;font-weight:800;margin-top:8px','Toutes les médailles sont gagnées !'));return d;}
    if(m.total<NB)return d;
    const n=m.niv+1,but=Math.ceil(SEUIL[n]*m.total/100);
    const barre=el('div','height:12px;border-radius:8px;background:rgba(128,128,128,.25);overflow:hidden;margin-top:10px');
    barre.appendChild(el('div','height:100%;background:'+FOND[n]+';width:'+Math.min(100,Math.round(m.faites*100/but))+'%'));d.appendChild(barre);
    const info=el('div','display:flex;justify-content:space-between;gap:8px;font-size:13px;font-weight:700;color:var(--tl);margin-top:6px');
    const g=el('span');g.appendChild(el('span',null,ICO[n]+' '));g.appendChild(el('span',null,'Questions réussies'));
    const dr=el('span',null,Math.min(m.faites,but)+' / '+but);dr.dir='ltr';
    info.appendChild(g);info.appendChild(dr);d.appendChild(info);
    if(pret(m)){
      if((p.medaillesEssai||{})[cl+'|'+m.k]===jour())d.appendChild(el('div','font-size:14px;font-weight:800;margin-top:8px','🌙 Nouvel essai demain. Tu vas y arriver !'));
      else{const b=bouton('📝 Passer l’examen',()=>annonce(cl,m.k));b.dataset.examen=m.k;d.appendChild(b);}
    }
    return d;
  }

  function vitrine(){
    const p=profil();if(!p)return;
    examen=null;
    const cl=_profClasse();verifierCoupes(p,cl);
    const c=ecran('🏆 Vitrine de trophées');
    const tete=el('div',CARTE+';text-align:center');
    const t=el('div','font-size:17px;font-weight:900');t.appendChild(el('span',null,'Mes coupes'));t.appendChild(el('span',null,' · '));t.appendChild(el('span',null,nomClasse(cl)));
    tete.appendChild(t);tete.appendChild(coupes(coupe(p,cl)));
    tete.appendChild(el('div','font-size:13px;font-weight:700;color:var(--tl);margin-top:8px','Une coupe se gagne avec la même médaille dans toutes les matières.'));
    c.appendChild(tete);
    etat(p,cl).forEach(m=>c.appendChild(carteMatiere(p,cl,m)));
    const passees=Object.keys(p.medailles||{}).filter(x=>x!==cl&&Object.values(p.medailles[x]).some(n=>n>0))
      .sort((a,b)=>CLASSES.indexOf(b)-CLASSES.indexOf(a));
    if(passees.length)c.appendChild(el('div','font-size:16px;font-weight:900;color:var(--t);margin:16px 4px 8px','Mes autres trophées'));
    passees.forEach(x=>{
      const d=el('div',CARTE);d.appendChild(el('div','font-size:16px;font-weight:900;margin-bottom:6px',nomClasse(x)));
      Object.keys(MAT).forEach(k=>{
        const n=niveau(p,x,k);if(!n)return;
        const l=el('div','display:flex;align-items:center;gap:8px;margin-top:6px;font-size:14px;font-weight:800');
        const nom=el('div','flex:1');nom.appendChild(el('span',null,MAT[k][0]+' '));nom.appendChild(el('span',null,MAT[k][1]));
        l.appendChild(nom);l.appendChild(rangee(n));d.appendChild(l);
      });
      if(coupe(p,x))d.appendChild(coupes(coupe(p,x)));
      c.appendChild(d);
    });
  }

  // ── Examen ──
  function annonce(cl,k){
    const p=profil(),n=niveau(p,cl,k)+1;
    const c=ecran('📝 Examen');examen={annonce:true};
    const d=el('div',CARTE+';text-align:center');
    d.appendChild(el('div','font-size:56px',ICO[n]));
    d.appendChild(el('div','font-size:19px;font-weight:900',MAT[k][1]));
    ['10 questions, sans indice.','Il faut 8 bonnes réponses.','Les corrections viennent à la fin.'].forEach(t=>d.appendChild(el('div','font-size:15px;font-weight:700;margin-top:6px',t)));
    d.appendChild(bouton('▶️ Commencer',()=>commencer(cl,k)));
    d.appendChild(bouton('Plus tard',vitrine,'#6B7280'));
    c.appendChild(d);
  }
  function commencer(cl,k){
    const p=profil(),q=questions(cl,k);if(!p||q.length<NB)return vitrine();
    examen={p:p,cl:cl,k:k,n:niveau(p,cl,k)+1,l:melanger(q).slice(0,NB),i:0,rep:[]};
    question();
  }
  function question(){
    const x=examen,q=x.l[x.i],c=ecran('📝 Examen');
    const tete=el('div','display:flex;justify-content:space-between;font-size:14px;font-weight:900;color:var(--tl);margin-bottom:8px');
    const g=el('span');g.appendChild(el('span',null,ICO[x.n]+' '));g.appendChild(el('span',null,MAT[x.k][1]));
    const num=el('span',null,(x.i+1)+' / '+NB);num.dir='ltr';tete.appendChild(g);tete.appendChild(num);c.appendChild(tete);
    const carte=el('div',CARTE+';font-size:19px;font-weight:900;text-align:center;line-height:1.4;overflow-wrap:anywhere');
    const enonce=el('div',null,q.enonce,'no-i18n');carte.appendChild(enonce);
    carte.appendChild(bouton('🔊 Écouter',()=>{try{ttsRead(q.enonce,typeof _detectLang==='function'?_detectLang(q.enonce):'FR');}catch(e){}},'#6B7280'));
    c.appendChild(carte);
    let repondu=false;
    melanger(q.choix).forEach(ch=>{
      const b=el('button','display:block;width:100%;min-height:56px;margin-top:8px;padding:12px;border:2px solid #9B93FF;border-radius:16px;cursor:pointer;font-family:var(--f);font-size:17px;font-weight:800;background:var(--w);color:var(--t);overflow-wrap:anywhere',String(ch),'no-i18n med-choix');
      b.type='button';
      b.onclick=()=>{
        if(repondu||examen!==x||x.p!==profil())return;repondu=true;
        try{sndTap();}catch(e){}
        // l'essai du jour compte dès la première réponse : quitter ne permet pas de recommencer
        if(!x.i){(x.p.medaillesEssai||(x.p.medaillesEssai={}))[x.cl+'|'+x.k]=jour();saveApp();}
        x.rep.push({q:q,ok:norm(ch)===norm(q.rep)});
        b.style.background='#5A52D5';b.style.color='#fff';
        setTimeout(()=>{if(examen!==x)return;x.i++;if(x.i<NB)question();else resultat();},300);
      };
      c.appendChild(b);
    });
  }
  function resultat(){
    const x=examen,p=x.p,bons=x.rep.filter(r=>r.ok).length,gagne=bons>=REUSSITE;
    examen=null;
    let neuve=0;
    if(gagne){
      const M=p.medailles||(p.medailles={});(M[x.cl]||(M[x.cl]={}))[x.k]=x.n;
      const D=p.medaillesDates||(p.medaillesDates={}),dc=D[x.cl]||(D[x.cl]={});(dc[x.k]||(dc[x.k]={}))[x.n]=dateJour();
      delete p.medaillesEssai[x.cl+'|'+x.k];
      saveApp();neuve=verifierCoupes(p,x.cl);
    }
    // carnet et quête reçoivent les réponses seulement maintenant : aucun indice pendant l'examen
    if(window.carnetNote)x.rep.forEach(r=>{try{carnetNote(r.q,r.ok);}catch(e){}});
    const c=ecran('📝 Résultat');
    const d=el('div',CARTE+';text-align:center');
    d.appendChild(el('div','font-size:64px',gagne?ICO[x.n]:'💪'));
    const titre=el('div','font-size:21px;font-weight:900',gagne?'Bravo, médaille gagnée !':'Presque ! Continue à t’entraîner.');
    d.appendChild(titre);
    const s=el('div','font-size:26px;font-weight:900;margin-top:6px',bons+' / '+NB);s.dir='ltr';d.appendChild(s);
    const suite=el('div','font-size:15px;font-weight:700;margin-top:6px',gagne?MAT[x.k][1]:'Tu pourras retenter demain.');d.appendChild(suite);
    const annonces=[titre,suite];
    if(neuve){
      const cp=el('div','font-size:19px;font-weight:900;margin-top:10px','🏆 Tu gagnes aussi une coupe !');
      d.appendChild(cp);d.appendChild(coupes(neuve));annonces.push(cp);
    }
    d.appendChild(bouton('🏆 Voir ma vitrine',vitrine));
    c.appendChild(d);
    const rates=x.rep.filter(r=>!r.ok);
    if(rates.length){
      c.appendChild(el('div','font-size:16px;font-weight:900;color:var(--t);margin:14px 4px 8px','À revoir'));
      rates.forEach(r=>{
        const k=el('div',CARTE+';font-size:14px;font-weight:700;line-height:1.5;overflow-wrap:anywhere');
        k.appendChild(el('div',null,r.q.enonce,'no-i18n'));
        k.appendChild(el('div','font-weight:900;margin-top:4px','✅ '+r.q.rep,'no-i18n'));
        if(r.q.expl)k.appendChild(el('div','color:var(--tl);margin-top:4px',r.q.expl,'no-i18n'));
        c.appendChild(k);
      });
    }
    if(gagne){try{celebrate();sndStar();}catch(e){}}
    dire(annonces);
  }

  window.medaillesOuvrir=function(){
    document.querySelectorAll('.nb').forEach(b=>b.classList.remove('active'));vitrine();
  };

  // ── Accueil : bouton + badge de la meilleure coupe (l'avatar n'est pas modifié) ──
  function accueil(){
    const p=profil(),sc=document.querySelector('#scr-home .sc');if(!sc)return;
    ['h-medailles','h-coupe'].forEach(id=>{const v=document.getElementById(id);if(v)v.remove();});
    if(!p)return;
    const b=el('button','display:flex;align-items:center;gap:14px;width:100%;min-height:60px;margin:4px 0 10px;padding:14px 18px;border:none;border-radius:18px;background:var(--w);color:var(--t);box-shadow:var(--sh);font-family:var(--f);font-size:17px;font-weight:900;text-align:start;cursor:pointer');
    b.id='h-medailles';b.type='button';
    b.appendChild(el('span','font-size:32px;line-height:1','🏆'));b.appendChild(el('span','flex:1','Vitrine de trophées'));b.appendChild(el('span','font-size:20px','▶️'));
    b.onclick=()=>{try{sndTap();}catch(e){}medaillesOuvrir();};
    const mods=sc.querySelector('.home-modules');
    if(mods)sc.insertBefore(b,mods);else sc.appendChild(b);
    const n=meilleureCoupe(p),av=document.getElementById('h-av');
    if(n&&av){
      av.style.position='relative';
      const badge=el('span','position:absolute;right:-6px;bottom:-6px;width:28px;height:28px;line-height:24px;border-radius:50%;border:2px solid #fff;box-sizing:border-box;text-align:center;font-size:15px;z-index:2;background:'+FOND[n],'🏆');
      badge.id='h-coupe';badge.setAttribute('aria-label','Coupe '+NOM[n]);av.appendChild(badge);
    }
  }

  // ── Diplômes (Espace Parents uniquement) ──
  function trophees(p){
    const l=[],R=medaillesResume(p),haut={};
    Object.keys(p.medaillesCoupes||{}).forEach(cl=>{const n=coupe(p,cl);if(n)l.push({ico:'🏆',niv:n,classe:cl,titre:['','Coupe de bronze','Coupe d’argent','Coupe d’or'][n],matiere:'Toutes les matières',date:p.medaillesCoupes[cl][n]});});
    R.liste.forEach(m=>{haut[m.classe+'|'+m.matiere]=m;});
    Object.values(haut).forEach(m=>{if(MAT[m.matiere])l.push({ico:ICO[m.niveau],niv:m.niveau,classe:m.classe,titre:['','Médaille de bronze','Médaille d’argent','Médaille d’or'][m.niveau],matiere:MAT[m.matiere][1],date:m.date});});
    return l;
  }
  function dessiner(p,t){
    const cv=document.createElement('canvas');cv.width=1200;cv.height=850;
    const g=cv.getContext('2d');
    g.fillStyle='#FFFDF5';g.fillRect(0,0,1200,850);
    g.strokeStyle=FOND[t.niv];g.lineWidth=24;g.strokeRect(30,30,1140,790);
    g.lineWidth=4;g.strokeRect(58,58,1084,734);
    g.textAlign='center';g.textBaseline='middle';
    const T=s=>window.i18nUI?window.i18nUI.t(s):s;
    const lg=(window.i18nUI?window.i18nUI.langue():'FR').toLowerCase();
    g.direction=lg==='ar'?'rtl':'ltr';
    const ligne=(txt,y,taille,couleur,gras)=>{g.font=(gras?'bold ':'')+taille+'px Nunito, system-ui, sans-serif';g.fillStyle=couleur;g.fillText(txt,600,y,1000);};
    ligne(T('DIPLÔME'),135,72,'#2D2D44',true);
    ligne('PocketSage Academy',195,30,'#5A52D5',true);
    g.beginPath();g.arc(600,325,90,0,7);g.fillStyle=FOND[t.niv];g.globalAlpha=.25;g.fill();g.globalAlpha=1;
    ligne(t.ico,330,110,'#000');
    ligne(T('Félicitations'),455,30,'#666');
    ligne(String(p.name||'').trim().split(/\s+/)[0],520,76,'#2D2D44',true);
    ligne(T(t.titre),602,44,'#2D2D44',true);
    ligne(T(t.matiere)+' · '+T(nomClasse(t.classe)),658,34,'#444');
    if(t.date)ligne(lg==='fr'?t.date.split('-').reverse().join('/'):new Date(t.date+'T12:00:00').toLocaleDateString(lg),718,28,'#666');
    ligne('pocketsage.org',766,28,'#5A52D5',true);
    return cv;
  }
  function diplome(p,t){
    const cv=dessiner(p,t);
    const fond=el('div','position:fixed;inset:0;background:rgba(0,0,0,.75);z-index:8999;display:flex;align-items:center;justify-content:center;padding:14px');
    fond.id='med-diplome';
    const boite=el('div','background:var(--w);border-radius:18px;padding:14px;width:100%;max-width:460px;max-height:92vh;overflow-y:auto');
    cv.style.cssText='width:100%;height:auto;display:block;border-radius:8px';boite.appendChild(cv);
    let fichier=null,url=null;
    const telecharger=()=>{if(!url){toast('Un instant…');return;}const a=el('a');a.href=url;a.download='diplome-pocketsage.png';document.body.appendChild(a);a.click();a.remove();};
    boite.appendChild(bouton('📤 Partager',()=>{
      if(fichier&&navigator.share&&navigator.canShare&&navigator.canShare({files:[fichier]}))
        navigator.share({files:[fichier]}).catch(e=>{if(e&&e.name!=='AbortError')telecharger();});
      else telecharger();
    }));
    boite.appendChild(bouton('💾 Télécharger',telecharger,'#06805F'));
    boite.appendChild(bouton('Fermer',()=>{fond.remove();if(url)URL.revokeObjectURL(url);},'#6B7280'));
    fond.appendChild(boite);document.body.appendChild(fond);
    // l'image est préparée d'avance : le partage doit partir directement du toucher
    cv.toBlob(b=>{if(!b)return;url=URL.createObjectURL(b);try{fichier=new File([b],'diplome-pocketsage.png',{type:'image/png'});}catch(e){}},'image/png');
  }
  function sectionParents(){
    const p=profil(),box=document.getElementById('parent-box');if(!p||!box||!box.firstElementChild)return;
    const vieux=document.getElementById('med-parents');if(vieux)vieux.remove();
    const s=el('div','background:#FFF8E1;color:#333;border-radius:12px;padding:12px 14px;margin-bottom:14px');s.id='med-parents';
    s.appendChild(el('b','display:block;margin-bottom:6px','🎓 Diplômes'));
    const l=trophees(p);
    if(!l.length)s.appendChild(el('div','font-size:13px','Les diplômes apparaîtront ici après la première médaille.'));
    l.forEach(t=>{
      const b=el('button','display:flex;flex-wrap:wrap;gap:6px;align-items:center;width:100%;min-height:48px;margin-top:6px;padding:8px 12px;border:none;border-radius:10px;background:#fff;color:#333;cursor:pointer;font-family:var(--f);font-size:13px;font-weight:800;text-align:start');
      b.type='button';
      [t.ico,t.titre,'·',t.matiere,'·',nomClasse(t.classe)].forEach(x=>b.appendChild(el('span',null,x)));
      b.onclick=()=>diplome(p,t);s.appendChild(b);
    });
    // juste après la fiche de l'enfant (titre puis fiche)
    const corps=box.firstElementChild;corps.insertBefore(s,corps.children[2]||null);
  }

  const avantAccueil=window.buildHome;
  window.buildHome=function(){avantAccueil.apply(this,arguments);try{accueil();}catch(e){console.error('medailles:',e);}};
  if(typeof window._showParentPanel==='function'){
    const avantParents=window._showParentPanel;
    window._showParentPanel=function(){avantParents.apply(this,arguments);try{sectionParents();}catch(e){console.error('medailles:',e);}};
  }
  if(profil()&&document.querySelector('#scr-home.on'))window.buildHome();
})();

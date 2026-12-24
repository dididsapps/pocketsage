// Mon Monde : question de mission dans la ville, objectif visible, main qui montre les gestes.
(function(){
  'use strict';
  const W=()=>window.__w3&&window.__w3.W3;
  const prof=()=>(typeof P==='function'?P():null);
  const t=s=>window.i18nUI?i18nUI.t(s):s;

  // ── Mission : la question s'ouvre par-dessus la ville, lue à voix haute ──
  const PREFIXE={'Questions de maths':['savoirs','maths'],'Questions de sciences':['savoirs','sci'],"Questions d'histoire":['savoirs','hist'],'Questions de géographie':['savoirs','geo'],'Questions de logique':['logique',null]};
  function banque(nom){
    const q=PREFIXE[nom];if(!q)return [];
    const subs=MCFG[q[0]].subcats.filter(s=>!q[1]||s.k===q[1]);
    let l=[];subs.forEach(s=>{l=l.concat((s.d||[]).filter(i=>i&&i.enonce&&Array.isArray(i.choix)&&typeof i.rep==='string'&&i.choix.includes(i.rep)));});
    const p=prof();return filterByAge(l,p.age,30);
  }
  function lire(item){try{ttsRead(item.enonce,'fr');}catch(e){}}
  function fenetre(nom){
    const p=prof();let l=banque(nom);if(!l.length||!window.__mp)return false;
    const neuves=l.filter(i=>p.done[i.id]!==true);if(neuves.length)l=neuves;
    const item=l[Math.floor(Math.random()*l.length)];
    const o=__mp.modal('<h3>📘 <span>'+nom+'</span> <small id="iv-av" dir="ltr"></small></h3><p class="mp-q" id="iv-q"></p><div class="mp-opts" id="iv-opts"></div><p class="mp-hint" id="iv-msg"></p><div class="mp-opts"><button id="iv-son" class="sec" aria-label="Écouter">🔊</button><button id="iv-next" style="display:none">Question suivante ▶</button></div>');
    const $=s=>o.querySelector(s),etat=()=>{const e=queteEtat();return e&&e.nom===nom?e.compte:'✅';};
    $('#iv-q').textContent=item.enonce;$('#iv-av').textContent=etat();
    let essai=0,fini=false;
    item.choix.slice().sort(()=>Math.random()-.5).forEach(ch=>{const b=document.createElement('button');b.textContent=ch;
      b.onclick=()=>{if(fini||b.disabled)return;const ok=ch===item.rep;
        if(!essai){try{qStat(item,ok,ch);if(window.carnetNote)carnetNote(item,ok);}catch(e){}}
        if(!ok&&!essai&&item.choix.length>2){essai=1;b.disabled=true;b.style.opacity=.35;$('#iv-msg').textContent=item.hint?'💡 '+item.hint:'🤔 Essaie encore !';try{sndKO();}catch(e){}return;}
        fini=true;b.style.background=ok?'#06D6A0':'#ff8a8a';
        [...$('#iv-opts').children].forEach(x=>{if(x.dataset.v===item.rep)x.style.background='#06D6A0';x.disabled=true;});
        if(ok){try{sndStar();}catch(e){}if(!essai){p.done[item.id]=true;p.score++;saveApp();}}
        else{try{sndKO();}catch(e){}p.done[item.id]=false;saveApp();}
        $('#iv-msg').textContent=ok?(essai?'Bravo ! Essaie la suivante du premier coup.':'Bravo !'):'La bonne réponse est en vert.';
        $('#iv-av').textContent=etat();try{__w3.panel();}catch(e){}
        const n=$('#iv-next');n.style.display='';if($('#iv-av').textContent==='✅'){n.textContent='🏙️ Retour à la ville';n.onclick=()=>o.remove();}};
      b.dataset.v=ch;$('#iv-opts').appendChild(b);});
    $('#iv-son').onclick=()=>lire(item);$('#iv-next').onclick=()=>{o.remove();fenetre(nom);};
    lire(item);return true;
  }
  const aller=window.queteSuivante;
  window.queteSuivante=function(){
    const e=window.queteEtat&&queteEtat();
    if(e&&e.nom&&document.querySelector('#scr-world.on')){try{if(fenetre(e.nom))return;}catch(err){console.error('mission:',err);}}
    return aller&&aller();
  };

  // ── Objectif visible : le prochain bâtiment à s'offrir ──
  const BUTS=['house1','farm','house2','park','shop','school','villa','resto','pizzeria','hopital'];
  function objectif(){
    const w=W(),wrap=document.getElementById('world3-wrap');if(!w||!wrap)return;
    let d=document.getElementById('iv-but');
    const eus=new Set(Object.values(w.grid).map(c=>c.id)),cat=__w3.catalog;
    const c=BUTS.map(id=>cat.find(x=>x.id===id)).find(x=>x&&!eus.has(x.id));
    if(!c||w.mode==='life'){if(d)d.remove();return;}
    if(!d){d=document.createElement('button');d.id='iv-but';wrap.appendChild(d);d.onclick=()=>{try{w3SelectCat(c.cat);}catch(e){}};}
    const reste=c.cost-w.coins,cle=c.id+':'+reste+':'+t('Encore');if(d.dataset.k===cle)return;d.dataset.k=cle;
    d.innerHTML=reste>0?'🎯 <span>Encore</span> <b dir="ltr">'+reste+' 🪙</b> <span>pour :</span> <span>'+c.label+'</span>':'🎯 <span>Tu peux construire :</span> <span>'+c.label+'</span>';
    d.onclick=()=>{const tab=document.getElementById('w3cat-'+c.cat);if(tab)tab.click();};
  }

  // ── Main animée : choisir, puis poser (première construction) ──
  let depart=null;
  function main(){
    const w=W(),p=prof(),wrap=document.getElementById('world3-wrap');let h=document.getElementById('iv-main');
    if(!w||!p||!wrap||p.mainVue||!p.guideVille||document.getElementById('w3-guide')||w.mode==='life'){if(h)h.remove();return;}
    const n=Object.keys(w.grid).length;if(depart===null)depart=n;
    if(n>depart){p.mainVue=1;saveApp();if(h)h.remove();return;}
    const cible=w.selectedTool?w.canvas:document.querySelector('#w3-items button');if(!cible)return;
    if(!h){h=document.createElement('div');h.id='iv-main';h.textContent='👆';document.body.appendChild(h);}
    const r=cible.getBoundingClientRect();h.style.left=(r.left+r.width/2-12)+'px';h.style.top=(r.top+r.height/2)+'px';
  }
  setInterval(()=>{if(!document.querySelector('#scr-world.on')){const h=document.getElementById('iv-main');if(h)h.remove();depart=null;return;}try{objectif();main();}catch(e){}},600);
})();

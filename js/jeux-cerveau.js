// PocketSage — Jeux de réflexion (créés le 12/11/2026)
// Simon Sensei, Grille mémoire, Réflexes, Table de Schulte, Couleurs piégées (Stroop),
// Sudoku junior, Labyrinthe, Mots mêlés.
// Chargé après js/jeux.js : utilise _gTimeout/_gInterval/_gPad/endGame/updateGameScore.
(function(){
'use strict';
const AGE=()=>((typeof P==='function'&&P()&&P().age)||8);
const $=id=>document.getElementById(id);
const inner=()=>$('game-inner');
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const tone=(f,d)=>{try{beep(f,d||.18,'sine',.22);}catch(e){}};
const hideTimer=()=>{const t=$('game-timer-disp');if(t)t.style.display='none';};
const info=(html)=>`<p class="g-info">${html}</p>`;

JEUX_CFG.push(
  {id:'simon',   emoji:'🎵', title:'Simon Sensei',      desc:'Répète la suite de couleurs',   min_score:0},
  {id:'grille',  emoji:'🟦', title:'Grille mémoire',    desc:'Retrouve les cases allumées',   min_score:0},
  {id:'reflexes',emoji:'⚡', title:'Réflexes',          desc:'Touche dès que ça passe au vert',min_score:0},
  {id:'schulte', emoji:'🔢', title:'Table de Schulte',  desc:'Touche les nombres dans l\'ordre',min_score:0},
  {id:'stroop',  emoji:'🎨', title:'Couleurs piégées',  desc:'La couleur de l\'encre, pas le mot !',min_score:0},
  {id:'sudoku',  emoji:'🧮', title:'Sudoku junior',     desc:'Chaque chiffre une fois par ligne',min_score:0},
  {id:'laby',    emoji:'🌀', title:'Labyrinthe',        desc:'Trouve la sortie',               min_score:0},
  {id:'motsmeles',emoji:'🔎',title:'Mots mêlés',        desc:'Retrouve les mots anglais cachés',min_score:0}
);
window.JEUX_EXTRA=window.JEUX_EXTRA||{};

// ── 1. SIMON SENSEI ─────────────────────────────────────────────
JEUX_EXTRA.simon=function(){
  const C=[{c:'#06D6A0',f:392},{c:'#FF5C8A',f:330},{c:'#FFD166',f:262},{c:'#3A86FF',f:196}];
  inner().innerHTML=info('Regarde, écoute… puis répète la suite !')+
    `<p class="g-big" id="sm-msg">Prêt ?</p><div class="simon" id="sm-console">${C.map((x,i)=>`<button class="simon-b" id="sm${i}" style="--c:${x.c}" data-i="${i}" aria-label="${['Vert','Rose','Jaune','Bleu'][i]}"></button>`).join('')}<div class="sm-hub" id="sm-hub" aria-hidden="true"><b id="sm-n">♪</b></div></div>`;
  const L=AGE()<7?4:AGE()<11?6:8;const maxSimon=10*L*(L+1)/2;   // objectif selon l'âge
  let seq=[],pos=0,listen=false,score=0;
  const hub=(c,n)=>{const h=$('sm-hub');if(!h)return;h.style.setProperty('--hub',c);if(n!=null)$('sm-n').textContent=n;};
  const light=i=>{const b=$('sm'+i);if(!b)return;b.classList.add('on');hub(C[i].c);_arcPop($('sm-hub'));tone(C[i].f,.28);_gTimeout(()=>{if(b)b.classList.remove('on');hub('#8f86ff');},300);};
  function play(){
    listen=false;pos=0;$('sm-msg').textContent='Regarde…';
    seq.push(Math.floor(Math.random()*4));
    hub('#8f86ff',seq.length);$('sm-console').classList.remove('toi','ko','ok');
    const gap=AGE()<7?750:AGE()<11?620:520;
    seq.forEach((v,k)=>_gTimeout(()=>light(v),600+k*gap));
    _gTimeout(()=>{listen=true;const m=$('sm-msg');if(m){m.textContent=`À toi ! (${seq.length})`;$('sm-console').classList.add('toi');}},600+seq.length*gap);
  }
  document.querySelectorAll('.simon-b').forEach(b=>b.addEventListener('pointerdown',e=>{
    e.preventDefault();if(!listen)return;const i=+b.dataset.i;light(i);
    _arcBurst(b,{n:6,dist:38,size:7,colors:[C[i].c,'#fff'],round:true,glow:true,gravity:0,dur:450});
    if(i!==seq[pos]){listen=false;sndKO();$('sm-console').classList.remove('toi');$('sm-console').classList.add('ko');_arcShake($('sm-console'),12);$('sm-msg').textContent=`Oups ! Suite de ${seq.length-1}`;
      const juste=seq[pos];_gTimeout(()=>{const b=$('sm'+juste);if(b){b.classList.add('on');_gTimeout(()=>b&&b.classList.remove('on'),600);}},350);   // montre la bonne couleur
      _gTimeout(()=>endGame(score,maxSimon),1300);return;}
    pos++;if(pos===seq.length){listen=false;score+=10*seq.length;updateGameScore(score);sndOK();$('sm-console').classList.remove('toi');$('sm-console').classList.add('ok');
      _arcBurst($('sm-hub'),{n:24,dist:150,colors:C.map(x=>x.c),glow:true,gravity:20});_gTimeout(play,700);}
  }));
  hideTimer();_gTimeout(play,500);
};

// ── 2. GRILLE MÉMOIRE ───────────────────────────────────────────
JEUX_EXTRA.grille=function(){
  const N=AGE()<7?3:AGE()<11?4:5;let k=AGE()<7?2:3,lives=3,score=0,phase='show',targets=[],found=0;
  let maxGrille=0;for(let j=k;j<=6;j++)maxGrille+=10*j;   // « Excellent » : atteindre 6 cases
  inner().innerHTML=info('Mémorise les cases bleues, puis touche-les !')+
    `<p class="g-big" id="gr-msg"></p><div class="mgrid" id="gr" style="grid-template-columns:repeat(${N},1fr)"></div><p class="g-info" id="gr-lives"></p>`;
  function round(){
    phase='show';found=0;targets=shuffle([...Array(N*N).keys()]).slice(0,Math.min(k,N*N-1));
    $('gr-msg').textContent=k+' cases';$('gr-lives').textContent='❤️'.repeat(lives);
    $('gr').innerHTML=[...Array(N*N).keys()].map(i=>`<button class="mcell${targets.includes(i)?' lit':''}" style="--d:${(Math.floor(i/N)+i%N)*35}ms" data-i="${i}"></button>`).join('');
    _gTimeout(()=>{document.querySelectorAll('.mcell').forEach(c=>c.classList.remove('lit'));phase='play';},AGE()<7?1500+k*400:900+k*250);
    document.querySelectorAll('.mcell').forEach(c=>c.addEventListener('pointerdown',e=>{
      e.preventDefault();if(phase!=='play'||c.classList.contains('ok'))return;
      if(targets.includes(+c.dataset.i)){c.classList.add('ok');tone(523,.1);found++;
        if(window.PFX){PFX.burst(c,{n:9,dist:46,gravity:6,colors:['#A4FFD9','#8CF1FF','#FFFFFF']});PFX.ring(c,'#8CFFD2');}
        if(found===targets.length){phase='done';score+=10*k;updateGameScore(score);sndOK();k++;
          if(window.PFX){PFX.ring($('gr'),'#8CF1FF');PFX.vague(document.querySelectorAll('.mcell.ok'),{n:7,dist:60},60);}
          _gTimeout(round,700);}}
      else{c.classList.add('ko');sndKO();lives--;phase='done';
        if(window.PFX){PFX.shake($('gr'),9);PFX.burst(c,{n:10,dist:50,shape:'shard',colors:['#FF5B6B','#FFD0D4']});}
        targets.forEach(t=>document.querySelector(`.mcell[data-i="${t}"]`).classList.add('lit'));
        if(lives<=0){_gTimeout(()=>endGame(score,maxGrille),1000);}else{k=Math.max(2,k-1);_gTimeout(round,1200);}}
    }));
  }
  hideTimer();round();
};

// ── 3. RÉFLEXES ─────────────────────────────────────────────────
JEUX_EXTRA.reflexes=function(){
  const ROUNDS=5;let r=0,state='wait',t0=0,times=[],score=0;
  inner().innerHTML=info('Attends que le rond devienne vert, puis touche-le le plus vite possible !')+
    `<div class="rf-piste" id="rf-piste"><div class="rf-feux" aria-hidden="true">${'<i><b></b><b></b></i>'.repeat(5)}</div>
    <button class="refl" id="rf"><span id="rf-t">Touche pour commencer</span></button>
    <div class="rf-tours" aria-hidden="true">${'<i></i>'.repeat(ROUNDS)}</div></div><p class="g-info" id="rf-res"></p>`;
  const b=$('rf'),txt=$('rf-t');let armT=null;
  // ✋ / 👆 en plus de la couleur : lisible sans savoir lire et pour les enfants daltoniens
  function arm(){if(armT)clearTimeout(armT);state='red';b.className='refl red';txt.innerHTML='<span style="font-size:56px;display:block">✋</span>Attends…';
    armT=_gTimeout(()=>{if(state!=='red')return;state='green';b.className='refl green';txt.innerHTML='<span style="font-size:56px;display:block">👆</span>VAS-Y !';t0=performance.now();},1200+Math.random()*2600);}
  const etoiles=ms=>ms<400?'⭐⭐⭐':ms<600?'⭐⭐':'⭐';
  b.addEventListener('pointerdown',e=>{e.preventDefault();
    if(state==='wait'||state==='next'){arm();return;}
    if(state==='red'){if(armT){clearTimeout(armT);armT=null;}state='next';b.className='refl early';txt.textContent='Trop tôt ! Touche pour recommencer';sndKO();_arcShake($('rf-piste'),12);return;}
    if(state==='green'){const ms=Math.round(performance.now()-t0);times.push(ms);r++;
      score+=Math.max(5,Math.round(60-ms/10));updateGameScore(score);tone(660,.1);
      const pip=document.querySelectorAll('.rf-tours i')[r-1];if(pip)pip.classList.add('fait');
      _arcBurst(b,{n:ms<400?40:ms<600?26:16,dist:ms<400?210:160,colors:['#2bff9a','#fff','#ffd23f','#3ad8ff'],glow:true});_arcPop(b);
      $('rf-res').textContent=AGE()<9?times.map(etoiles).join(' · '):times.map(t=>t+' ms').join(' · ');
      if(r>=ROUNDS){state='end';b.className='refl';const avg=Math.round(times.reduce((a,c)=>a+c,0)/times.length);
        txt.textContent=AGE()<9?etoiles(avg):`Moyenne : ${avg} ms`;sndOK();_gTimeout(()=>endGame(score,ROUNDS*40),1600);}
      else{state='next';b.className='refl';txt.textContent=AGE()<9?`${etoiles(ms)} — touche pour la suite (${r}/${ROUNDS})`:`${ms} ms — touche pour la suite (${r}/${ROUNDS})`;}}
  });
  hideTimer();
};

// ── 4. TABLE DE SCHULTE ─────────────────────────────────────────
JEUX_EXTRA.schulte=function(){
  const N=AGE()<6?3:AGE()<9?4:5,M=N*N;let next=1,t0=0,iv;
  const nums=shuffle([...Array(M)].map((_,i)=>i+1));
  inner().innerHTML=info(`Touche les nombres de 1 à ${M} dans l'ordre, le plus vite possible.`)+
    `<p class="g-big" id="sc-msg">Cherche : 1</p><div class="sc-jauge" aria-hidden="true"><i id="sc-j"></i></div><div class="sc-console"><div class="mgrid schulte" style="grid-template-columns:repeat(${N},1fr)">${nums.map(n=>`<button class="mcell num" data-n="${n}">${n}</button>`).join('')}</div></div><p class="g-info" id="sch-t">0,0 s</p>`;
  document.querySelectorAll('.schulte .mcell').forEach(c=>c.addEventListener('pointerdown',e=>{
    e.preventDefault();const n=+c.dataset.n;
    if(c.classList.contains('ok'))return;   // nombre déjà trouvé : pas une erreur
    if(n!==next){c.classList.add('ko');_gTimeout(()=>c.classList.remove('ko'),250);sndKO();if(window.MFX){MFX.flash('rgba(255,40,90,.30)');MFX.shake(document.querySelector('.sc-console'));}return;}
    if(next===1){t0=performance.now();iv=_gInterval(()=>{const el=$('sch-t');if(el)el.textContent=((performance.now()-t0)/1000).toFixed(1).replace('.',',')+' s';},100);}
    c.classList.add('ok');tone(440+n*12,.07);next++;
    $('sc-j').style.transform=`scaleX(${(next-1)/M})`;
    if(window.MFX){MFX.burst(c,{n:10,colors:['#5CF2FF','#FFFFFF','#8CFFB0'],shape:'spark'});MFX.ring(c,'#5CF2FF');}
    if(next>M){clearInterval(iv);const sec=(performance.now()-t0)/1000;const sc=Math.max(10,Math.round(M*8-sec*4));updateGameScore(sc);sndOK();
      $('sc-msg').textContent=`Bravo ! ${sec.toFixed(1).replace('.',',')} s`;
      if(window.MFX)MFX.warp();_gTimeout(()=>endGame(sc,M*8),1400);}
    else $('sc-msg').textContent=`Cherche : ${next}`;
  }));
  hideTimer();
};

// ── 5. COULEURS PIÉGÉES (Stroop) ────────────────────────────────
JEUX_EXTRA.stroop=function(){
  const C=[{n:'ROUGE',c:'#E63946',s:'●'},{n:'BLEU',c:'#3A86FF',s:'■'},{n:'VERT',c:'#06A77D',s:'▲'},{n:'JAUNE',c:'#F4B400',s:'★'}];
  let score=0,streak=0,left=30,cur;
  inner().innerHTML=info('Touche la couleur de l\'encre, pas le mot écrit !')+
    `<p class="g-info" id="st-t">⏱ 30 s</p><div class="st-tube" aria-hidden="true"><i id="st-j"></i></div><div class="st-chevalet"><div class="stroop-w" id="st-w"></div></div><p class="g-info" id="st-s" style="font-size:18px"></p><div class="st-combo" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><div class="stroop-c">${C.map((x,i)=>`<button class="stroop-b" data-i="${i}" style="background:${x.c};color:#fff;font-size:26px;font-weight:900" aria-label="${x.n}">${x.s}</button>`).join('')}</div>`;
  function nextW(){const w=Math.floor(Math.random()*4);let ink;do{ink=Math.floor(Math.random()*4);}while(ink===w&&Math.random()<.8);
    cur=ink;const el=$('st-w');if(el){el.textContent=C[w].n;el.style.color=C[ink].c;if(window.MFX)MFX.pop(el);}
    const s=$('st-s');if(s){s.textContent=C[ink].s;s.style.color=C[ink].c;}}   // rappel du symbole de l'encre (daltonisme)
  document.querySelectorAll('.stroop-b').forEach(b=>b.addEventListener('pointerdown',e=>{
    e.preventDefault();if(left<=0)return;
    const avant=score;
    if(+b.dataset.i===cur){streak++;score+=10+Math.min(streak,5)*2;tone(660,.08);
      if(window.MFX){const col=C[cur].c;MFX.burst(b,{n:18,colors:[col],shape:'goutte'});MFX.splash($('st-w').parentNode,col);MFX.float(b,'+'+(score-avant),'#FFFFFF');}}
    else{streak=0;sndKO();if(window.MFX){MFX.shake(document.querySelector('.st-chevalet'));MFX.flash('rgba(90,20,30,.28)');}}
    document.querySelectorAll('.st-combo i').forEach((p,i)=>p.classList.toggle('on',i<Math.min(streak,5)));
    updateGameScore(score);nextW();
  }));
  _gInterval(()=>{left--;const t=$('st-t');if(t)t.textContent='⏱ '+left+' s';const j=$('st-j');if(j)j.style.transform=`scaleX(${Math.max(0,left)/30})`;if(left===0){sndOK();_gTimeout(()=>endGame(score,300),500);}},1000);
  hideTimer();nextW();
};

// ── 6. SUDOKU JUNIOR (4×4 ou 6×6) ───────────────────────────────
JEUX_EXTRA.sudoku=function(){
  const N=AGE()<9?4:6,BR=N===4?2:2,BC=N===4?2:3;
  // grille résolue par motif puis mélange (lignes dans bandes, chiffres)
  let g=[...Array(N)].map((_,r)=>[...Array(N)].map((_,c)=>((r%BR)*BC+Math.floor(r/BR)+c)%N+1));
  const map=shuffle([...Array(N)].map((_,i)=>i+1));g=g.map(r=>r.map(v=>map[v-1]));
  for(let b=0;b<N/BR;b++){const idx=[...Array(BR)].map((_,i)=>b*BR+i);const cp=shuffle(idx.map(i=>g[i]));idx.forEach((ri,k)=>g[ri]=cp[k]);}
  const sol=g.map(r=>[...r]);const holes=N===4?(AGE()<7?5:7):14;
  // on vide les cases une par une, en gardant un trou seulement si la grille a toujours UNE seule solution
  const nbSol=(gr,lim)=>{let n=0;(function f(){if(n>=lim)return;let k=-1;for(let i=0;i<N*N;i++)if(!gr[Math.floor(i/N)][i%N]){k=i;break;}
    if(k<0){n++;return;}const r=Math.floor(k/N),c=k%N;
    for(let v=1;v<=N;v++){let ok=true;for(let j=0;j<N&&ok;j++)if(gr[r][j]===v||gr[j][c]===v)ok=false;
      const r0=r-r%BR,c0=c-c%BC;for(let a=0;a<BR&&ok;a++)for(let b=0;b<BC&&ok;b++)if(gr[r0+a][c0+b]===v)ok=false;
      if(ok){gr[r][c]=v;f();gr[r][c]=0;if(n>=lim)return;}}})();return n;};
  const cur=sol.map(r=>[...r]);const cells=[];
  for(const i of shuffle([...Array(N*N).keys()])){if(cells.length>=holes)break;const r=Math.floor(i/N),c=i%N,v=cur[r][c];cur[r][c]=0;
    if(nbSol(cur.map(x=>[...x]),2)===1)cells.push(i);else cur[r][c]=v;}
  let sel=null,errors=0,t0=Date.now(),neuf=-1,brille={};
  // cases d'une ligne, colonne ou bloc qui vient d'être complété : elles s'illuminent à tour de rôle
  const completes=i=>{const r=Math.floor(i/N),c=i%N,r0=r-r%BR,c0=c-c%BC,out={};
    [[...Array(N)].map((_,j)=>r*N+j),[...Array(N)].map((_,j)=>j*N+c),[...Array(N)].map((_,j)=>(r0+Math.floor(j/BC))*N+c0+j%BC)]
      .forEach(z=>{if(z.every(k=>cur[Math.floor(k/N)][k%N]))z.forEach((k,j)=>out[k]=j*55);});return out;};
  inner().innerHTML=info('Chaque chiffre une seule fois par ligne, par colonne et par bloc. Touche une case vide, puis un chiffre.')+
    `<div class="sudoku" id="sd" style="grid-template-columns:repeat(${N},1fr)"></div><div class="sd-pad">${[...Array(N)].map((_,i)=>`<button class="sd-n" data-v="${i+1}">${i+1}</button>`).join('')}</div>`;
  function render(){
    $('sd').innerHTML=cur.map((row,r)=>row.map((v,c)=>{const fixed=!cells.includes(r*N+c);
      const cls=['sd-c',fixed?'fx':'',sel===r*N+c?'sel':'',(c+1)%BC===0&&c<N-1?'br':'',(r+1)%BR===0&&r<N-1?'bb':''].join(' ');
      const k=r*N+c,fx=(k===neuf?' neuf':'')+(k in brille?' glow':'');
      return `<button class="${cls}${fx}"${k in brille?` style="--d:${brille[k]}ms"`:''} data-i="${k}">${v||''}</button>`;}).join('')).join('');
    document.querySelectorAll('.sd-c:not(.fx)').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();sel=+b.dataset.i;tone(440,.04);render();}));
  }
  document.querySelectorAll('.sd-n').forEach(b=>b.addEventListener('pointerdown',e=>{
    e.preventDefault();if(sel===null)return;const r=Math.floor(sel/N),c=sel%N,v=+b.dataset.v;
    if(sol[r][c]===v){const k=sel;cur[r][c]=v;tone(587,.08);cells.splice(cells.indexOf(sel),1);sel=null;
      neuf=k;brille=completes(k);
      if(!cells.length)for(let i=0;i<N*N;i++)brille[i]=(Math.floor(i/N)+i%N)*70;
      const zone=Object.keys(brille).length;render();neuf=-1;brille={};
      if(window.PFX){const el=document.querySelector(`.sd-c[data-i="${k}"]`);PFX.burst(el,{n:zone?16:8,dist:zone?70:40,colors:['#FFC93C','#2F7BE0','#FF8A5B'],size:9});if(zone)PFX.ring(el,'#E8A317');}
      if(!cells.length){const sec=(Date.now()-t0)/1000;const sc=Math.max(20,(N===4?80:150)-errors*10-Math.floor(sec/10));updateGameScore(sc);sndOK();try{celebrate();}catch(_){}_gTimeout(()=>endGame(sc,N===4?80:150),window.PFX&&!PFX.calme()?1700:1200);}}
    else{errors++;sndKO();const el=document.querySelector(`.sd-c[data-i="${sel}"]`);if(el){el.classList.add('ko');if(window.PFX)PFX.shake($('sd'),6);_gTimeout(()=>el.classList.remove('ko'),400);}}
  }));
  hideTimer();render();
};

// ── 7. LABYRINTHE ───────────────────────────────────────────────
// ── Labyrinthe : haies, sable, hérisson explorateur et drapeau (affichage seul) ──
function labyScene(cv){
  const ctx=cv.getContext('2d'),dpr=Math.min(window.devicePixelRatio||1,2.5),calm=_arcCalm();
  const bg=document.createElement('canvas');
  let N=0,C=0,maze,night=null,cur={x:0,y:0},from={x:0,y:0},t0=0,face=1,bump=null,trace=[],parts=[],won=0;
  const dot=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,6.284);g.fill();};
  function ground(){
    const S=C*N;bg.width=cv.width;bg.height=cv.height;const g=bg.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
    let s=9;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
    g.fillStyle=night?'#2b2a45':'#f4dca6';g.fillRect(0,0,S,S);
    for(let y=0;y<N;y++)for(let x=0;x<N;x++)if((x+y)%2){g.fillStyle=night?'rgba(255,255,255,.035)':'rgba(176,122,52,.09)';g.fillRect(x*C,y*C,C,C);}
    for(let i=0;i<N*N*9;i++)dot(g,rnd()*S,rnd()*S,.6+rnd()*1.6,night?'rgba(190,200,255,.12)':(i%2?'rgba(150,100,40,.22)':'rgba(255,255,235,.75)'));
    const segs=[];maze.forEach((row,y)=>row.forEach((c,x)=>{if(c.u)segs.push([x,y,x+1,y]);if(c.l)segs.push([x,y,x,y+1]);if(y===N-1&&c.d)segs.push([x,y+1,x+1,y+1]);if(x===N-1&&c.r)segs.push([x+1,y,x+1,y+1]);}));
    const T=Math.max(6,C*.25);g.lineCap='round';
    const trait=(dx,dy,w,col)=>{g.strokeStyle=col;g.lineWidth=w;g.beginPath();segs.forEach(a=>{g.moveTo(a[0]*C+dx,a[1]*C+dy);g.lineTo(a[2]*C+dx,a[3]*C+dy);});g.stroke();};
    trait(T*.35,T*.75,T,night?'rgba(0,0,0,.45)':'rgba(90,60,20,.28)');
    trait(0,1.5,T+2,night?'#0b2416':'#1f5a22');
    trait(0,0,T,night?'#1c4a2c':'#35822f');
    // feuillage : petites boules claires le long des haies
    segs.forEach(a=>{for(let i=0;i<=5;i++){const x=(a[0]+(a[2]-a[0])*i/5)*C+(rnd()-.5)*T*.45,y=(a[1]+(a[3]-a[1])*i/5)*C+(rnd()-.5)*T*.45-1.5;
      dot(g,x,y,T*(.24+rnd()*.16),night?['#24603a','#2c7046','#1f5433'][i%3]:['#4da83c','#63bf45','#3f9634'][i%3]);dot(g,x-T*.1,y-T*.13,T*.1,night?'rgba(150,220,180,.3)':'rgba(215,255,140,.75)');
      if(rnd()>.93)dot(g,x,y,1.8,night?'#b7a6ff':(rnd()>.5?'#fff':'#ff9fc4'));}});
    const l=g.createRadialGradient(S*.25,S*.15,10,S*.5,S*.5,S*.8);l.addColorStop(0,night?'rgba(130,160,255,.14)':'rgba(255,250,200,.22)');l.addColorStop(.6,'rgba(255,255,255,0)');l.addColorStop(1,night?'rgba(0,0,10,.4)':'rgba(120,70,10,.2)');g.fillStyle=l;g.fillRect(0,0,S,S);
  }
  // hérisson explorateur
  function hero(x,y,hop,now){
    const u=C/40;ctx.save();ctx.translate(x,y);
    ctx.fillStyle='rgba(40,25,10,.3)';ctx.beginPath();ctx.ellipse(0,13*u,(14-hop*4)*u,4*u,0,0,6.284);ctx.fill();
    ctx.translate(0,-hop*7*u+(calm?0:Math.sin(now/280)*.7*u));ctx.scale(face*u,u);
    ctx.fillStyle='#5b3a24';ctx.beginPath();
    for(let i=0;i<=22;i++){const a=2.0+i*(4.35/22),r=i%2?14:18.5;ctx.lineTo(-2+Math.cos(a)*r,1+Math.sin(a)*r*.93);}
    ctx.quadraticCurveTo(4,16,-9,12);ctx.fill();
    ctx.strokeStyle='#8d6240';ctx.lineWidth=1.6;for(let i=0;i<5;i++){ctx.beginPath();ctx.moveTo(-6-i*.3,-8+i*4.6);ctx.lineTo(-13,-10+i*5);ctx.stroke();}
    ctx.fillStyle='#f6d3a6';ctx.beginPath();ctx.moveTo(-6,-6);ctx.quadraticCurveTo(10,-13,13,0);ctx.quadraticCurveTo(20,4,18,6.5);ctx.quadraticCurveTo(10,13,1,13);ctx.quadraticCurveTo(-10,11,-6,-6);ctx.fill();
    dot(ctx,-3,-5,3.4,'#c9925e');dot(ctx,18,5,2.7,'#2b1a12');
    dot(ctx,5,1,2.6,'#23150d');dot(ctx,12,1,2.3,'#23150d');dot(ctx,5.8,.1,.9,'#fff');dot(ctx,12.7,.2,.8,'#fff');
    dot(ctx,6,7,2.4,'rgba(255,110,110,.45)');
    ctx.strokeStyle='#5b3a24';ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(11,7.6,3,.4,2.3);ctx.stroke();
    ctx.fillStyle='#2b1a12';ctx.beginPath();ctx.ellipse(-4,14,4.5,2.6,0,0,6.284);ctx.ellipse(8,14,4.5,2.6,0,0,6.284);ctx.fill();
    ctx.fillStyle='#e8503f';ctx.beginPath();ctx.ellipse(3,-9,13,3.4,.08,0,6.284);ctx.fill();ctx.beginPath();ctx.arc(3,-10,8,3.14,6.284);ctx.fill();
    ctx.fillStyle='#ffd23f';ctx.fillRect(-5,-12.2,16,2.6);
    ctx.restore();
  }
  function flag(now){
    const X=(N-.5)*C,Y=(N-.5)*C,u=C/40,w=calm?0:now/170;ctx.save();ctx.translate(X,Y);ctx.scale(u,u);
    const h=ctx.createRadialGradient(0,4,2,0,4,26);h.addColorStop(0,'rgba(255,224,90,.85)');h.addColorStop(1,'rgba(255,224,90,0)');ctx.fillStyle=h;ctx.fillRect(-26,-22,52,52);
    ctx.fillStyle='#8a8f9e';ctx.beginPath();ctx.ellipse(-9,14,7,3.5,0,0,6.284);ctx.fill();
    ctx.strokeStyle='#6b3d18';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(-9,13);ctx.lineTo(-9,-17);ctx.stroke();dot(ctx,-9,-18,2.8,'#ffd23f');
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){ctx.fillStyle=(i+j)%2?'#1d1d2b':'#fff';const x=-7.5+i*5.6,o=Math.sin(w-i*.9)*i*.8,o2=Math.sin(w-(i+1)*.9)*(i+1)*.8;
      ctx.beginPath();ctx.moveTo(x,-16+j*5+o);ctx.lineTo(x+5.8,-16+j*5+o2);ctx.lineTo(x+5.8,-11+j*5+o2);ctx.lineTo(x,-11+j*5+o);ctx.fill();}
    ctx.restore();
  }
  function frame(now){
    if(!maze||!cv.isConnected)return;
    const n=document.body.classList.contains('night');if(n!==night){night=n;ground();}
    ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(bg,0,0);ctx.setTransform(dpr,0,0,dpr,0,0);
    trace.forEach((q,i)=>{const a=.14+.4*(i+1)/trace.length;ctx.fillStyle=night?`rgba(190,210,255,${a})`:`rgba(150,95,35,${a})`;
      const x=(q.x+.5)*C,y=(q.y+.5)*C;ctx.beginPath();ctx.ellipse(x-C*.1,y+C*.04,C*.055,C*.075,-.4,0,6.284);ctx.ellipse(x+C*.1,y-C*.04,C*.055,C*.075,.4,0,6.284);ctx.fill();});
    if(night&&!calm)for(let i=0;i<7;i++){const x=(i*97+now/60*(i%3+1)/2)%(C*N),y=(i*71)%(C*N)+Math.sin(now/600+i)*10,a=.4+.4*Math.sin(now/280+i*2);dot(ctx,x,y,4,`rgba(235,255,150,${a*.3})`);dot(ctx,x,y,1.4,`rgba(250,255,200,${a})`);}
    flag(now);
    const k=calm?1:Math.min(1,(now-t0)/130);let x=from.x+(cur.x-from.x)*k,y=from.y+(cur.y-from.y)*k;
    if(bump){const b=(now-bump.t)/200;if(b>=1)bump=null;else{const s=Math.sin(b*3.14)*.14;x+=bump.d[0]*s;y+=bump.d[1]*s;}}
    let hop=Math.sin(k*3.14);if(won&&!calm)hop=Math.abs(Math.sin((now-won)/150));
    hero((x+.5)*C,(y+.5)*C,hop,now);
    parts=parts.filter(q=>q.l>0);parts.forEach(q=>{q.x+=q.vx;q.y+=q.vy;q.vy+=q.g;q.l-=.025;ctx.globalAlpha=Math.max(0,Math.min(1,q.l*1.5));dot(ctx,q.x,q.y,q.s,q.c);});ctx.globalAlpha=1;
  }
  const puff=(x,y,cols,n,v,g)=>{if(calm)return;for(let i=0;i<n;i++){const a=Math.random()*6.284,s=.4+Math.random()*v;parts.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-(g?1.5:0),g,s:1.5+Math.random()*2.5,l:.5+Math.random()*.6,c:cols[i%cols.length]});}};
  _arcRaf(frame);
  return {
    level(n,c,m){N=n;C=c;maze=m;cur={x:0,y:0};from={x:0,y:0};trace=[];parts=[];won=0;face=1;cv.width=cv.height=Math.round(C*N*dpr);cv.style.width=cv.style.height=C*N+'px';night=null;frame(performance.now());},
    move(x,y){from=cur;cur={x,y};if(x!==from.x)face=x>from.x?1:-1;t0=performance.now();trace.push(from);if(trace.length>14)trace.shift();
      puff((from.x+.5)*C,(from.y+.8)*C,['#fff6da','#d9b26f'],5,1,0);frame(t0);},
    bump(d){bump={t:performance.now(),d};if(d[0])face=d[0];puff((cur.x+.5+d[0]*.4)*C,(cur.y+.5+d[1]*.4)*C,['#4da83c','#a8e063'],5,1.2,.08);},
    win(){won=performance.now();puff((N-.5)*C,(N-.5)*C,['#ffd23f','#ff5c8a','#3ad8ff','#7dff8a','#fff'],50,4,.09);}
  };
}

JEUX_EXTRA.laby=function(){
  let lvl=0,score=0;const base=AGE()<7?6:AGE()<11?8:10;
  inner().innerHTML=`<p class="g-big" id="lb-msg"></p><div id="lb-wrap" class="g-board"><canvas id="lb-c"></canvas></div><p class="g-help">Touche vers le haut, le bas, la gauche ou la droite (ou glisse) pour avancer jusqu'au 🏁.</p>`;
  let N,maze,me,t0,C;const scene=labyScene($('lb-c'));
  function gen(n){const w=[...Array(n)].map(()=>[...Array(n)].map(()=>({u:1,d:1,l:1,r:1,v:0})));
    const st=[[0,0]];w[0][0].v=1;
    while(st.length){const [x,y]=st[st.length-1];const nb=shuffle([[0,-1,'u','d'],[0,1,'d','u'],[-1,0,'l','r'],[1,0,'r','l']]).filter(([dx,dy])=>{const X=x+dx,Y=y+dy;return X>=0&&Y>=0&&X<n&&Y<n&&!w[Y][X].v;});
      if(!nb.length){st.pop();continue;}const [dx,dy,a,b]=nb[0];w[y][x][a]=0;w[y+dy][x+dx][b]=0;w[y+dy][x+dx].v=1;st.push([x+dx,y+dy]);}
    return w;}
  function start(){N=base+lvl*2;maze=gen(N);me={x:0,y:0};t0=Date.now();
    const avail=Math.min((inner().clientWidth||340)-24,420,window.innerHeight-340);C=Math.floor(avail/N);
    $('lb-wrap').style.width=C*N+'px';scene.level(N,C,maze);
    $('lb-msg').textContent='Labyrinthe '+(lvl+1)+'/3';
    clearInterval(window._lbChrono);window._lbChrono=_gInterval(()=>{const m=$('lb-msg');if(!m){clearInterval(window._lbChrono);return;}m.textContent='Labyrinthe '+(lvl+1)+'/3 · ⏱ '+Math.round((Date.now()-t0)/1000)+' s';},1000);}
  function go(z){const d={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]}[z];if(!d||!maze[me.y][me.x])return;
    if(maze[me.y][me.x][z]){scene.bump(d);return;}
    me.x+=d[0];me.y+=d[1];tone(500,.03);scene.move(me.x,me.y);
    if(me.x===N-1&&me.y===N-1){const sec=(Date.now()-t0)/1000;score+=30+Math.max(0,Math.round(40-sec));updateGameScore(score);sndOK();lvl++;scene.win();_arcBurst($('lb-wrap'),{n:22,fx:.9,fy:.9,dist:130});
      if(lvl>=3){clearInterval(window._lbChrono);_gTimeout(()=>endGame(score,210),900);}else _gTimeout(start,900);}}
  _gPad($('lb-wrap'),{center:false,swipe:true,repeat:['u','d','l','r'],on:go});
  window._gKeyFn=e=>{const m={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r'}[e.key];if(!m)return false;go(m);};
  hideTimer();start();
};

// ── 8. MOTS MÊLÉS (mots anglais de « Paires ») ──────────────────
JEUX_EXTRA.motsmeles=function(){
  const N=AGE()<8?7:9,count=AGE()<8?4:6,diag=AGE()>=10;
  const pool=shuffle(PAIRES_DATA.filter(p=>p[1].length<=N&&/^[A-Za-z]+$/.test(p[1])&&p[0].toUpperCase()!==p[1].toUpperCase())).slice(0,count);
  const G=[...Array(N)].map(()=>Array(N).fill(''));const placed=[];
  const dirs=[[1,0],[0,1]].concat(diag?[[1,1]]:[]);
  pool.forEach(([fr,en])=>{const w=en.toUpperCase();
    for(let t=0;t<200;t++){const [dx,dy]=dirs[Math.floor(Math.random()*dirs.length)];
      const x=Math.floor(Math.random()*(N-dx*(w.length-1))),y=Math.floor(Math.random()*(N-dy*(w.length-1)));
      if([...w].every((ch,i)=>!G[y+dy*i][x+dx*i]||G[y+dy*i][x+dx*i]===ch)){[...w].forEach((ch,i)=>G[y+dy*i][x+dx*i]=ch);placed.push({w,fr,cells:[...w].map((_,i)=>(y+dy*i)*N+x+dx*i),f:0});break;}}});
  const AB='ABCDEFGHIJKLMNOPRSTUVWY';G.forEach(r=>r.forEach((c,i)=>{if(!c)r[i]=AB[Math.floor(Math.random()*AB.length)];}));
  let first=null,score=0;
  inner().innerHTML=info('Touche la première puis la dernière lettre d\'un mot.')+
    `<div class="mm-mer"><svg class="mm-traits" aria-hidden="true"></svg><div class="mm" id="mm" style="grid-template-columns:repeat(${N},1fr)">${G.flat().map((c,i)=>`<button class="mm-c" data-i="${i}">${c}</button>`).join('')}</div></div>
    <div class="mm-list" id="mm-l">${placed.map((p,k)=>`<span id="mml${k}">${p.fr} → ?</span>`).join('')}</div>`;
  document.querySelectorAll('.mm-c').forEach(b=>b.addEventListener('pointerdown',e=>{
    e.preventDefault();const i=+b.dataset.i;
    if(first===null){first=i;b.classList.add('sel');tone(440,.04);return;}
    const a=first;first=null;document.querySelectorAll('.mm-c.sel').forEach(x=>x.classList.remove('sel'));
    const k=placed.findIndex(p=>!p.f&&((p.cells[0]===a&&p.cells[p.cells.length-1]===i)||(p.cells[0]===i&&p.cells[p.cells.length-1]===a)));
    if(k<0){sndKO();if(window.MFX)[a,i].forEach(c=>MFX.shake(document.querySelector(`.mm-c[data-i="${c}"]`)));return;}
    const p=placed[k];p.f=1;p.cells.forEach(c=>document.querySelector(`.mm-c[data-i="${c}"]`).classList.add('f'+(k%5)));
    $('mml'+k).textContent=p.fr+' → '+p.w;$('mml'+k).classList.add('ok');score+=15;updateGameScore(score);sndOK();
    // courant lumineux le long du mot + bulles qui s'échappent de chaque lettre
    const mer=document.querySelector('.mm-mer'),centre=n=>{const el=mer.querySelector(`.mm-c[data-i="${n}"]`),r=el.getBoundingClientRect(),o=mer.getBoundingClientRect();return [r.left+r.width/2-o.left,r.top+r.height/2-o.top,r.width];};
    const d0=centre(p.cells[0]),d1=centre(p.cells[p.cells.length-1]);
    mer.querySelector('.mm-traits').insertAdjacentHTML('beforeend',`<line class="f${k%5}" x1="${d0[0]}" y1="${d0[1]}" x2="${d1[0]}" y2="${d1[1]}" stroke-width="${d0[2]*1.04}" pathLength="1"/>`);
    if(window.MFX){p.cells.forEach((c,j)=>MFX.burst(document.querySelector(`.mm-c[data-i="${c}"]`),{n:5,colors:['#BFF4FF','#FFFFFF','#7FE7E0'],shape:'bulle',delay:j*60}));MFX.float($('mm'),'+15','#BFF4FF');}
    try{if(typeof speakWord==='function')speakWord(p.w.toLowerCase(),'EN');}catch(_){}
    if(placed.every(q=>q.f)){score+=20;updateGameScore(score);_gTimeout(()=>endGame(score,15*placed.length+20),1200);}
  }));
  hideTimer();
};
})();

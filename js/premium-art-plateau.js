// Pochettes illustrées des mini-jeux (plateau) — SVG originaux, 100% hors ligne
// + petit moteur d'effets (particules, secousses) et illustrations utilisées en jeu.
window.JEUX_ART=window.JEUX_ART||{};
(function(){
'use strict';

/* ══════════ Effets ══════════ */
const calme=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const FX=window.PFX={
  calme,
  /* éclats qui partent du centre d'un élément (transform/opacity uniquement) */
  burst(el,o){
    if(!el||calme()||!el.animate)return;
    o=o||{};
    const r=el.getBoundingClientRect();if(!r.width)return;
    const x=r.left+r.width/2,y=r.top+r.height/2;
    const cols=o.colors||['#FFD166','#FFF3C4','#FF9F1C','#FFFFFF'];
    const n=o.n||16,dist=o.dist||70;
    const host=document.getElementById('scr-game')||document.body;
    for(let i=0;i<n;i++){
      const p=document.createElement('i');
      const sh=o.shape||['star','dot','shard'][i%3];
      p.className='pfx pfx-'+sh;p.setAttribute('aria-hidden','true');
      const s=(o.size||10)*(.6+Math.random()*.8);
      p.style.cssText='left:'+x+'px;top:'+y+'px;width:'+s+'px;height:'+s+'px;margin:'+(-s/2)+'px;background:'+cols[i%cols.length]+';color:'+cols[i%cols.length];
      host.appendChild(p);
      const a=(i/n)*Math.PI*2+Math.random()*.6,d=dist*(.5+Math.random()*.7);
      const dx=Math.cos(a)*d,dy=Math.sin(a)*d,g=o.gravity===undefined?28:o.gravity;
      const an=p.animate([
        {transform:'translate(0,0) scale(.3) rotate(0deg)',opacity:1},
        {transform:'translate('+dx*.75+'px,'+dy*.75+'px) scale(1.15) rotate('+(dx*2)+'deg)',opacity:1,offset:.45},
        {transform:'translate('+dx+'px,'+(dy+g)+'px) scale(.2) rotate('+(dx*4)+'deg)',opacity:0}
      ],{duration:600+Math.random()*350,easing:'cubic-bezier(.2,.7,.4,1)',fill:'forwards'});
      an.onfinish=an.oncancel=()=>p.remove();
    }
  },
  /* onde de choc circulaire */
  ring(el,color){
    if(!el||calme()||!el.animate)return;
    const r=el.getBoundingClientRect();if(!r.width)return;
    const s=Math.max(r.width,r.height);
    const p=document.createElement('i');p.className='pfx pfx-ring';p.setAttribute('aria-hidden','true');
    p.style.cssText='left:'+(r.left+r.width/2-s/2)+'px;top:'+(r.top+r.height/2-s/2)+'px;width:'+s+'px;height:'+s+'px;border-color:'+(color||'#FFD166');
    (document.getElementById('scr-game')||document.body).appendChild(p);
    const an=p.animate([{transform:'scale(.5)',opacity:.95},{transform:'scale(1.7)',opacity:0}],{duration:520,easing:'ease-out',fill:'forwards'});
    an.onfinish=an.oncancel=()=>p.remove();
  },
  shake(el,px){
    if(!el||calme()||!el.animate)return;const d=px||7;
    el.animate([0,-d,d,-d*.7,d*.7,-d*.3,0].map(v=>({transform:'translateX('+v+'px)'})),{duration:420});
  },
  anim(el,frames,o){if(el&&el.animate&&!calme())return el.animate(frames,o);return null;},
  /* pluie d'éclats sur plusieurs éléments, l'un après l'autre */
  vague(els,o,pas){[...els].forEach((e,i)=>_gTimeout(()=>FX.burst(e,o),i*(pas||60)));}
};

/* ══════════ Illustrations des cartes Memory ══════════ */
const svg=(vb,c)=>'<svg viewBox="'+vb+'" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">'+c+'</svg>';
const C=(x,y,r,f,e)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"'+(e||'')+'/>';
const E=(x,y,a,b,f,e)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+f+'"'+(e||'')+'/>';
const Pth=(d,f,e)=>'<path d="'+d+'" fill="'+f+'"'+(e||'')+'/>';
const L=(d,c,w)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+(w||3)+'" stroke-linecap="round" stroke-linejoin="round"/>';
const yeux=(y,dx,r)=>[-1,1].map(s=>C(50+s*(dx||13),y,r||4.6,'#2B1B17')+C(51.6+s*(dx||13),y-1.8,(r||4.6)*.36,'#fff')).join('');
const joues=y=>E(26,y,6,4,'#FF7A8A',' opacity=".45"')+E(74,y,6,4,'#FF7A8A',' opacity=".45"');
const nez=(y,c)=>E(50,y,5.5,4,c||'#3A2420')+L('M50 '+(y+3)+'v4M43 '+(y+8)+'q3.5 4 7-1q3.5 5 7 1',c||'#3A2420',2.2);
const reflet='<path d="M26 38Q34 24 50 22" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".35"/>';
const tri=(s,f,fi)=>Pth('M'+(50+s*34)+' 48L'+(50+s*36)+' 10Q'+(50+s*18)+' 14 '+(50+s*8)+' 30Z',f)+Pth('M'+(50+s*30)+' 40L'+(50+s*31)+' 19Q'+(50+s*22)+' 22 '+(50+s*16)+' 31Z',fi);
const I={
'🐶':E(50,56,32,31,'#E9B872')+Pth('M24 30Q4 30 8 58Q11 74 24 66Q30 50 34 32Z','#8A5A34')+Pth('M76 30Q96 30 92 58Q89 74 76 66Q70 50 66 32Z','#8A5A34')+Pth('M56 30Q78 32 74 54Q62 60 56 48Z','#B77B45')+E(50,70,20,15,'#FFF1DA')+yeux(50)+nez(63)+Pth('M46 74q4 12 8 0z','#FF6F81')+reflet,
'🐱':tri(-1,'#8C92A6','#F7B7C3')+tri(1,'#8C92A6','#F7B7C3')+E(50,57,34,30,'#A3A9BD')+L('M50 28v10M40 30l3 8M60 30l-3 8','#6E7389',3.5)+E(50,70,18,12,'#F4F5FA')+E(36,52,7,8,'#8FD14F')+E(64,52,7,8,'#8FD14F')+E(36,52,2.4,7,'#1F1A17')+E(64,52,2.4,7,'#1F1A17')+nez(64,'#C2556B')+L('M30 66L8 62M30 71L10 75M70 66l22-4M70 71l20 4','#5E6377',1.8),
'🐭':C(21,30,19,'#AEB4C2')+C(79,30,19,'#AEB4C2')+C(21,30,12,'#FFC1CC')+C(79,30,12,'#FFC1CC')+Pth('M50 28C76 28 80 52 70 66Q60 82 50 86Q40 82 30 66C20 52 24 28 50 28Z','#C9CEDA')+yeux(52,12)+C(50,80,6,'#FF7F9B')+L('M38 70L14 66M38 75L17 81M62 70l24-4M62 75l21 6','#6B7080',1.8)+'<rect x="45.5" y="85" width="9" height="9" rx="2" fill="#fff" stroke="#8B90A0" stroke-width="1.5"/>',
'🐹':C(25,25,10,'#D98E3F')+C(75,25,10,'#D98E3F')+C(25,26,5,'#FFC1CC')+C(75,26,5,'#FFC1CC')+Pth('M50 18C74 18 82 36 82 50C96 60 92 86 70 86Q50 92 30 86C8 86 4 60 18 50C18 36 26 18 50 18Z','#F2A950')+Pth('M50 22Q60 40 56 52Q80 56 84 70Q80 86 68 85Q50 90 32 85Q20 86 16 70Q20 56 44 52Q40 40 50 22Z','#FFF3DC')+yeux(46,17)+joues(66)+nez(59,'#B4566A')+E(38,86,7,5,'#FFC9A8')+E(62,86,7,5,'#FFC9A8'),
'🐰':E(35,25,10,24,'#F1E9F4',' transform="rotate(-10 35 25)"')+E(65,25,10,24,'#F1E9F4',' transform="rotate(10 65 25)"')+E(35,26,5,18,'#FFB6C8',' transform="rotate(-10 35 26)"')+E(65,26,5,18,'#FFB6C8',' transform="rotate(10 65 26)"')+E(50,64,31,28,'#FBF7FD')+yeux(58,12)+joues(68)+nez(68,'#D9627F')+'<path d="M45 79h10v8q-5 3-10 0zM50 79v9" fill="#fff" stroke="#B9AFC0" stroke-width="1.3"/>',
'🦊':tri(-1,'#E8641E','#3A2420')+tri(1,'#E8641E','#3A2420')+Pth('M50 26C72 26 86 44 92 58Q72 62 66 78Q58 90 50 90Q42 90 34 78Q28 62 8 58C14 44 28 26 50 26Z','#F5792A')+Pth('M8 58Q30 52 44 66L50 58L56 66Q70 52 92 58Q72 62 66 78Q58 90 50 90Q42 90 34 78Q28 62 8 58Z','#FFF4E6')+yeux(52,15)+C(50,80,6,'#2B1B17')+reflet,
'🐻':C(24,28,14,'#8B5A33')+C(76,28,14,'#8B5A33')+C(24,28,7,'#D9A877')+C(76,28,7,'#D9A877')+C(50,56,34,'#A46D40')+E(50,69,19,15,'#E8C195')+yeux(50,14)+nez(62)+reflet,
'🐼':C(24,27,15,'#23222B')+C(76,27,15,'#23222B')+C(50,56,34,'#FCFCFF')+E(35,52,9,12,'#23222B',' transform="rotate(35 35 52)"')+E(65,52,9,12,'#23222B',' transform="rotate(-35 65 52)"')+C(37,51,4,'#fff')+C(63,51,4,'#fff')+C(38,52,2.4,'#111')+C(62,52,2.4,'#111')+joues(68)+nez(66,'#23222B'),
'🦁':'<g fill="#C9641A">'+[...Array(14)].map((_,i)=>{const a=i/14*6.283;return C((50+34*Math.cos(a)).toFixed(1),(53+34*Math.sin(a)).toFixed(1),12,'#C9641A');}).join('')+'</g>'+C(50,53,36,'#E0821F')+C(29,32,9,'#F6B93F')+C(71,32,9,'#F6B93F')+C(50,56,27,'#FFCB52')+E(50,68,15,11,'#FFF0C9')+yeux(50,11,4.2)+nez(63,'#8A3B1C'),
'🐯':C(24,28,13,'#F08A1D')+C(76,28,13,'#F08A1D')+C(24,29,6,'#FFF1DA')+C(76,29,6,'#FFF1DA')+C(50,56,35,'#F89A24')+Pth('M45 21L50 40L55 21ZM30 26L40 40L40 24ZM70 26L60 40L60 24ZM15 50L32 55L16 60ZM85 50L68 55L84 60ZM18 68L32 68L23 76ZM82 68L68 68L77 76Z','#3A2012')+E(50,71,20,14,'#FFF4E0')+yeux(51,14)+nez(65),
'🐸':E(50,62,39,28,'#57BE47')+C(29,34,16,'#57BE47')+C(71,34,16,'#57BE47')+C(29,33,11,'#fff')+C(71,33,11,'#fff')+C(30,34,6,'#1C2B16')+C(70,34,6,'#1C2B16')+C(32,31.5,2.2,'#fff')+C(72,31.5,2.2,'#fff')+E(50,76,26,12,'#B9EE8E')+L('M24 62Q50 80 76 62','#1F5A23',3.4)+joues(61)+C(44,52,1.8,'#1F5A23')+C(56,52,1.8,'#1F5A23'),
'🐧':E(50,54,33,40,'#2C3654')+Pth('M50 32C58 20 76 30 74 48C80 66 70 88 50 88C30 88 20 66 26 48C24 30 42 20 50 32Z','#FDFDFF')+E(16,60,8,20,'#2C3654',' transform="rotate(20 16 60)"')+E(84,60,8,20,'#2C3654',' transform="rotate(-20 84 60)"')+yeux(46,11)+Pth('M40 55Q50 50 60 55L50 66Z','#FF9F1C')+joues(59)+E(38,93,10,5,'#FF9F1C')+E(62,93,10,5,'#FF9F1C'),
'🦋':Pth('M48 46C30 4 -2 16 10 42Q18 58 48 52Z','#8B5CF6')+Pth('M52 46C70 4 102 16 90 42Q82 58 52 52Z','#8B5CF6')+Pth('M48 54C18 52 6 76 24 86Q42 92 48 60Z','#EC4899')+Pth('M52 54C82 52 94 76 76 86Q58 92 52 60Z','#EC4899')+C(24,32,8,'#FFD166')+C(76,32,8,'#FFD166')+C(27,73,6,'#7DE2D1')+C(73,73,6,'#7DE2D1')+E(50,55,5,30,'#2B1B3D')+C(50,24,7,'#2B1B3D')+L('M47 19Q40 6 33 9M53 19Q60 6 67 9','#2B1B3D',2.4),
'🌸':L('M50 62Q52 82 46 96','#3E8E41',5)+Pth('M50 84Q72 70 80 82Q66 96 50 88Z','#5DBB5F')+[0,72,144,216,288].map(a=>'<path transform="rotate('+a+' 50 46)" d="M50 46C28 34 30 8 44 6L50 14L56 6C70 8 72 34 50 46Z" fill="#FF8FB8" stroke="#E65A8F" stroke-width="1.5"/>').join('')+C(50,46,11,'#FFD166')+[0,60,120,180,240,300].map(a=>'<circle cx="50" cy="39" r="2" fill="#B86B00" transform="rotate('+a+' 50 46)"/>').join(''),
'🍕':Pth('M50 94L12 22Q50 2 88 22Z','#FFCB47')+Pth('M12 22Q50 2 88 22L83 32Q50 14 17 32Z','#D98A3D')+L('M17 23Q50 8 83 23','#F4B66A',4)+C(38,40,9,'#D7382E')+C(63,45,9,'#D7382E')+C(49,66,8,'#D7382E')+C(36,38,3,'#F06A55')+C(61,43,3,'#F06A55')+E(56,31,6,3,'#3E8E41',' transform="rotate(25 56 31)"')+E(37,56,5,2.6,'#3E8E41',' transform="rotate(-30 37 56)"'),
'🎸':'<g transform="rotate(40 50 50)">'+'<rect x="45.5" y="2" width="9" height="50" fill="#6B3F22"/><rect x="42" y="0" width="16" height="13" rx="3" fill="#3B2314"/>'+Pth('M50 38C68 38 70 52 64 59C80 66 80 94 50 96C20 94 20 66 36 59C30 52 32 38 50 38Z','#E2622B')+Pth('M50 44C62 44 63 53 58 60C72 68 72 89 50 91C28 89 28 68 42 60C37 53 38 44 50 44Z','#FF9B3D')+C(50,66,9,'#3B2314')+'<rect x="40" y="80" width="20" height="5" rx="2" fill="#3B2314"/>'+L('M47 8V82M50 8V82M53 8V82','#FFF3D6',.9)+'</g>',
'🚀':Pth('M38 68L20 84L24 58Z','#E63946')+Pth('M62 68L80 84L76 58Z','#E63946')+Pth('M50 4C70 18 72 48 64 74H36C28 48 30 18 50 4Z','#EEF1FA')+Pth('M50 4C70 18 72 48 64 74H50Z','#C9D0E6')+Pth('M50 4Q62 12 66 24H34Q38 12 50 4Z','#E63946')+C(50,42,12,'#3B4A8C')+C(50,42,8,'#7FD6FF')+C(47,39,2.6,'#fff')+Pth('M39 74H61L56 82H44Z','#5B6286')+Pth('M43 82Q50 104 57 82Z','#FF9F1C')+Pth('M46 82Q50 94 54 82Z','#FFE27A')+C(14,22,2,'#8B83FF')+C(86,36,2.6,'#8B83FF'),
'🌈':['#F0443E','#FF9F1C','#FFD93D','#34C97A','#3A86FF','#7C4DFF'].map((c,i)=>L('M'+(9+i*6.6)+' 72A'+(41-i*6.6)+' '+(41-i*6.6)+' 0 0 1 '+(91-i*6.6)+' 72',c,6.8)).join('')+'<g fill="#fff" stroke="#C9D4F5" stroke-width="1.5">'+C(14,76,11,'#fff')+C(27,79,9,'#fff')+C(86,76,11,'#fff')+C(73,79,9,'#fff')+'</g>',
'⚡':C(50,50,40,'#3B2C7A')+C(50,50,34,'#4C3A9C')+Pth('M58 6L24 56H44L36 94L78 40H56L70 6Z','#FFD93D',' stroke="#C47A00" stroke-width="3" stroke-linejoin="round"')+L('M55 15L35 50','#FFF7C8',4)+C(20,28,2.5,'#fff')+C(82,70,3,'#fff'),
'🎯':C(48,54,40,'#D7322F')+C(48,54,31,'#FFF6E8')+C(48,54,22,'#D7322F')+C(48,54,13,'#FFF6E8')+C(48,54,5,'#D7322F')+L('M49 53L80 22','#3B4A8C',4.5)+Pth('M76 26L80 8L88 16L96 20L80 26Z','#FFB020')+C(48,54,2.6,'#2B1B17')
};
window.PLATEAU_ICONS=e=>I[e]?svg('0 0 100 100',I[e]):e;

/* ══════════ Tableau du Taquin (paysage original) ══════════ */
window.PLATEAU_PAYSAGE=()=>{
  const s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="600" height="600">'
  +'<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2A2766"/><stop offset=".45" stop-color="#8A4F9E"/><stop offset=".75" stop-color="#F08A6A"/><stop offset="1" stop-color="#FFD58A"/></linearGradient>'
  +'<linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9A27C"/><stop offset=".35" stop-color="#4E6FA8"/><stop offset="1" stop-color="#16325C"/></linearGradient></defs>'
  +'<rect width="300" height="300" fill="url(#s)"/>'
  +[[20,22],[52,48],[95,16],[140,40],[170,14],[282,26],[262,90],[30,86],[118,70]].map((p,i)=>C(p[0],p[1],i%3?1.6:2.6,'#FFF6D8')).join('')
  +C(226,62,40,'#FFF3C4',' opacity=".18"')+C(226,62,28,'#FFEFB0')+C(217,55,6,'#F0D384')+C(236,72,4,'#F0D384')
  +Pth('M0 190L58 108L92 150L140 82L196 160L232 124L300 188V210H0Z','#5B4B8A')
  +Pth('M140 82L122 108L134 104L142 116L150 103L164 116ZM58 108L45 127L57 122L64 133L73 126ZM232 124L219 139L232 135L246 141Z','#FBEFF5')
  +Pth('M0 204Q50 160 112 188Q160 210 210 180Q260 156 300 184V212H0Z','#33406E')
  +'<rect y="206" width="300" height="94" fill="url(#w)"/>'
  +L('M200 220H252M212 232H244M218 246H236M222 262H232','#FFE9A0',4)+L('M26 236h40M96 270h52M170 284h60M40 290h24','#8FB4E8',2.5)
  +Pth('M0 300V214Q48 196 96 226Q120 244 108 262Q80 290 116 300Z','#14523F')
  +Pth('M300 300V236Q268 222 236 244Q214 266 180 300Z','#0F3E33')
  /* maison éclairée */
  +'<rect x="30" y="192" width="46" height="34" fill="#F4E3C3"/>'+Pth('M22 196L53 166L84 196Z','#C2452F')+'<rect x="64" y="170" width="8" height="18" fill="#8C3324"/>'
  +'<rect x="37" y="202" width="12" height="12" fill="#FFCF4D"/><rect x="57" y="204" width="11" height="22" rx="5" fill="#6B3F22"/>'+C(70,158,6,'#E9D9EE',' opacity=".7"')+C(80,146,8,'#E9D9EE',' opacity=".5"')
  /* sapins */
  +[[12,236,1.1],[100,218,.8],[266,238,1.25],[290,258,1],[244,262,.8]].map(t=>'<g transform="translate('+t[0]+' '+t[1]+') scale('+t[2]+')"><rect x="-3" y="8" width="6" height="12" fill="#4A2E1C"/>'+Pth('M0-42L14-18H7L19-2H10L24 14H-24L-10-2H-19L-7-18H-14Z','#0B3B2E')+Pth('M0-42L14-18H7L19-2H10L24 14H0Z','#15513E')+'</g>').join('')
  /* voilier */
  +Pth('M138 248H194L182 262H150Z','#B5402F')+L('M165 248V200','#3B2314',3)+Pth('M167 202Q196 226 192 243H167Z','#FFF6E6')+Pth('M163 210Q142 230 140 243H163Z','#FFD9A0')
  /* lucioles */
  +[[60,262],[84,244],[34,278],[252,214],[280,206]].map(p=>C(p[0],p[1],6,'#FFF27A',' opacity=".25"')+C(p[0],p[1],2.2,'#FFF9B0')).join('')
  +'</svg>';
  return 'url("data:image/svg+xml,'+encodeURIComponent(s)+'")';
};

/* ══════════ Pochettes du menu ══════════ */
const lg=(id,a,b,x)=>'<linearGradient id="'+id+'" x1="0" y1="0" x2="'+(x?1:0)+'" y2="'+(x?0:1)+'"><stop offset="0" stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient>';
const rg=(id,stops,cx,cy,r)=>'<radialGradient id="'+id+'" cx="'+(cx||'50%')+'" cy="'+(cy||'40%')+'" r="'+(r||'75%')+'">'+stops.map(s=>'<stop offset="'+s[0]+'" stop-color="'+s[1]+'"'+(s[2]!==undefined?' stop-opacity="'+s[2]+'"':'')+'/>').join('')+'</radialGradient>';
const R=(x,y,w,h,r,f,e)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'"'+(e||'')+'/>';
const star=(x,y,s,f)=>'<path transform="translate('+x+' '+y+') scale('+s+')" d="M0-10L2.6-2.6L10 0L2.6 2.6L0 10L-2.6 2.6L-10 0L-2.6-2.6Z" fill="'+f+'"/>';
const icone=(e,x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+I[e]+'</g>';

/* Memory : cartes sur tapis de feutre */
const dos=(x,y,a)=>'<g transform="translate('+x+' '+y+') rotate('+a+')">'+R(-21,-26,42,58,6,'#000',' opacity=".3"')+R(-24,-31,42,58,6,'#FFF4DC')+R(-21,-28,36,52,4,'url(#memory-back)')+'<path d="M-3-20L9-2L-3 16L-15-2Z" fill="none" stroke="#F2C14E" stroke-width="1.6"/>'+star(-3,-2,.8,'#FFD977')+'</g>';
const face=(x,y,a,e)=>'<g transform="translate('+x+' '+y+') rotate('+a+')">'+R(-22,-27,48,66,7,'#000',' opacity=".3"')+R(-25,-33,48,66,7,'url(#memory-ivory)')+R(-21.5,-29.5,41,59,5,'none',' stroke="#D9B36A" stroke-width="1.2"')+icone(e,-21,-21,.40)+'</g>';
JEUX_ART.memory=svg('0 0 160 120','<defs>'+rg('memory-felt',[[0,'#2E9C6B'],[1,'#0C4632']])+lg('memory-back','#7A1F4B','#3B0F33')+lg('memory-ivory','#FFFDF5','#F3E6C8')+'</defs>'+R(0,0,160,120,0,'#6B3A1F')+R(6,6,148,108,10,'url(#memory-felt)',' stroke="#C99A55" stroke-width="2"')+dos(36,58,-16)+dos(128,62,15)+face(66,56,-7,'🦊')+face(101,62,8,'🦊')+star(83,19,1,'#FFE59A')+star(96,30,.55,'#fff')+star(70,28,.45,'#fff')+star(140,24,.7,'#FFE59A'));

/* Taquin : plateau de bois avec tableau découpé */
const scene=(x,y)=>'<g transform="translate('+x+' '+y+')">'+R(0,0,96,96,0,'url(#taquin-sky)')+C(72,20,10,'#FFEFB0')+'<path d="M0 66L24 34L40 52L58 28L96 68V96H0Z" fill="#5B4B8A"/><path d="M58 28L50 39L57 37L62 43L68 39Z" fill="#FBEFF5"/><path d="M0 66Q30 54 56 68T96 64V96H0Z" fill="#2F5C86"/><path d="M0 96V72Q22 66 42 96Z" fill="#14523F"/><path d="M14 56L24 78H4Z" fill="#0B3B2E"/><path d="M58 80H82L76 87H64Z" fill="#B5402F"/><path d="M70 80V62Q84 72 82 78Z" fill="#FFF6E6"/></g>';
JEUX_ART.taquin=(()=>{let t='';for(let i=0;i<9;i++){const c=i%3,r=Math.floor(i/3),x=32+c*32.5,y=12+r*32.5;if(i===8){t+=R(x,y,31,31,4,'#2A160B');continue;}
  t+='<clipPath id="taquin-c'+i+'">'+R(x,y,31,31,4,'#000')+'</clipPath><g clip-path="url(#taquin-c'+i+')">'+scene(x-c*32,y-r*32)+'</g>'+R(x+.7,y+.7,29.6,29.6,3.6,'none',' stroke="#fff" stroke-opacity=".55" stroke-width="1.4"')+R(x,y+28,31,3,1,'#000',' opacity=".3"');}
  return svg('0 0 160 120','<defs>'+lg('taquin-wood','#A9672F','#5C3015')+lg('taquin-sky','#2A2766','#F08A6A')+rg('taquin-bg',[[0,'#5A3A26'],[1,'#22120A']])+'</defs>'+R(0,0,160,120,0,'url(#taquin-bg)')+R(27,8,106,108,10,'#000',' opacity=".35"')+R(25,5,106,108,10,'url(#taquin-wood)')+R(30,10,101,101,6,'#2A160B')+'<g transform="translate(-0.5 0)">'+t+'</g>'+star(141,28,.9,'#FFD977')+star(17,86,.6,'#FFD977'));})();

/* Tour de Hanoï : disques de bois au crépuscule */
JEUX_ART.hanoi=(()=>{const peg=x=>R(x-2.5,34,5,62,2.5,'url(#hanoi-brass)')+C(x,34,4.5,'url(#hanoi-brass)');
  const d=(x,y,w,c)=>R(x-w/2,y+2,w,11,5.5,'#000',' opacity=".25"')+R(x-w/2,y,w,11,5.5,c)+R(x-w/2+4,y+1.5,w-8,3,1.5,'#fff',' opacity=".4"')+R(x-w/2+3,y+7,w-6,2.5,1,'#000',' opacity=".18"');
  return svg('0 0 160 120','<defs>'+lg('hanoi-sky','#2D2A62','#F6A27A')+lg('hanoi-wood','#B9783C','#6B3A18')+lg('hanoi-brass','#FFE9A8','#9C6B1E',1)+'</defs>'+R(0,0,160,120,0,'url(#hanoi-sky)')+C(124,40,17,'#FFE3A8')+'<path d="M0 76Q30 52 62 70T120 60T160 68V120H0Z" fill="#4B3870" opacity=".75"/><path d="M12 72h24l-4-6h-4v-9h5l-9-8l-9 8h5v9h-4Z" fill="#2B2050"/>'+R(10,96,140,14,4,'url(#hanoi-wood)')+R(10,96,140,3,1.5,'#FFD9A0',' opacity=".5"')+R(16,108,128,5,2,'#3F200C')+peg(38)+peg(80)+peg(122)+d(38,84,44,'#E4572E')+d(38,73,35,'#F39C12')+d(38,62,26,'#F2C94C')+d(122,84,38,'#1FA87A')+d(80,20,30,'#6C63FF')+'<path d="M58 30Q68 16 62 16M102 30Q92 16 98 16" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>'+star(30,22,.55,'#fff')+star(146,16,.45,'#fff'));})();

/* Tri des couleurs : fioles d'alchimiste */
const fiole=(x,y,cols,tilt)=>{const id='sort-v'+x+'-'+y;let s='<g transform="translate('+x+' '+y+') rotate('+(tilt||0)+')"><clipPath id="'+id+'"><path d="M-10 0V54A10 10 0 0 0 10 54V0Z"/></clipPath><g clip-path="url(#'+id+')">';
  cols.forEach((c,i)=>{s+=R(-11,64-(i+1)*14,22,14.5,0,c)+R(-11,64-(i+1)*14,22,2,0,'#fff',' opacity=".35"');});
  return s+'</g><path d="M-10 0V54A10 10 0 0 0 10 54V0Z" fill="#fff" fill-opacity=".08" stroke="#E6F4FF" stroke-width="1.8" stroke-opacity=".85"/>'+R(-13,-4,26,6,3,'#E6F4FF',' opacity=".85"')+R(-6.5,6,3,44,1.5,'#fff',' opacity=".45"')+'</g>';};
JEUX_ART.sort=svg('0 0 160 120','<defs>'+rg('sort-bg',[[0,'#4A2F6E'],[1,'#150C2B']])+lg('sort-shelf','#8A5530','#4A2A14')+rg('sort-glow',[[0,'#FFC65C',.7],[1,'#FFC65C',0]],'50%','50%','50%')+'</defs>'+R(0,0,160,120,0,'url(#sort-bg)')+'<path d="M0 30H160M0 62H160M0 94H160M26 0V30M92 0V30M58 30V62M130 30V62M20 62V94M140 62V94" stroke="#0E0820" stroke-width="1.5" opacity=".6"/>'+C(20,70,28,'url(#sort-glow)')+R(16,78,8,22,2,'#F5E6C8')+'<path d="M20 66Q26 74 20 78Q14 74 20 66Z" fill="#FFB13B"/>'+R(0,101,160,19,0,'url(#sort-shelf)')+R(0,101,160,3,0,'#E0A86A',' opacity=".5"')+fiole(48,36,['#FF6B6B','#FF6B6B','#FFD166','#06D6A0'])+fiole(76,36,['#6C63FF','#06D6A0','#06D6A0'])+fiole(140,36,['#4FC3F7','#4FC3F7','#4FC3F7','#4FC3F7'])+R(134,27,12,10,2,'#B9854E')+fiole(104,22,['#FFD166','#FFD166'],-58)+'<path d="M91 16Q78 18 77 44" fill="none" stroke="#FFD166" stroke-width="3.5" stroke-linecap="round"/>'+C(84,30,1.8,'#FFE9A8')+star(126,16,.7,'#FFE59A')+star(30,24,.5,'#fff'));

/* Sudoku : feuille de papier sur un bureau */
JEUX_ART.sudoku=(()=>{let t='';const v=[[1,0,3,4],[0,4,0,2],[2,0,4,0],[4,3,0,1]];
  const ch={1:'M-2.5-5L1-8V8',2:'M-4-4Q0-10 4-5Q5-1-4 8H5',3:'M-4-7Q4-10 4-4Q3 0-1 0Q5 0 4 5Q2 10-4 7',4:'M2 8V-8L-5 3H5'};
  for(let r=0;r<4;r++)for(let c=0;c<4;c++){const x=42+c*19,y=22+r*19;t+=R(x,y,18,18,1.5,(r<2)===(c<2)?'#FFFCF2':'#F3EAD3');if(v[r][c])t+='<path transform="translate('+(x+9)+' '+(y+9)+') scale(.8)" d="'+ch[v[r][c]]+'" fill="none" stroke="'+((r+c)%3?'#2B2A4C':'#2563C9')+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>';}
  return svg('0 0 160 120','<defs>'+lg('sudoku-desk','#C88A4E','#8A5128',1)+'</defs>'+R(0,0,160,120,0,'url(#sudoku-desk)')+'<path d="M0 22Q60 14 160 26M0 58Q90 66 160 54M0 96Q70 88 160 100" fill="none" stroke="#6B3A18" stroke-width="1.2" opacity=".35"/><g transform="rotate(-4 80 60)">'+R(36,16,88,100,4,'#000',' opacity=".3"')+R(33,11,92,100,4,'#FFFBEF')+R(40,20,78,78,3,'#2B2A4C')+t+'</g><g transform="rotate(34 134 74)">'+R(130,34,10,66,1,'#F5B921')+R(133,34,4,66,0,'#FFD76A')+R(130,28,10,8,3,'#F48FB1')+R(130,34,10,4,0,'#C9CED8')+'<path d="M130 100L135 113L140 100Z" fill="#F1D3A8"/><path d="M133.2 108L135 113L136.8 108Z" fill="#2B2A4C"/></g>'+C(20,26,15,'#F2E6D0')+C(20,26,10,'#6B3A1F')+C(18,23,4,'#A9672F'));})();

/* Mastermind : porte de coffre-fort et billes */
const bille=(x,y,r,c,id)=>E(x,y+r*.8,r,r*.4,'#000',' opacity=".35"')+'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'+'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="url(#mastermind-shine)"/>'+E(x-r*.3,y-r*.42,r*.3,r*.18,'#fff',' opacity=".85"');
JEUX_ART.mastermind=svg('0 0 160 120','<defs>'+lg('mastermind-steel','#5B6B8C','#202A44')+lg('mastermind-brass','#FFE9A8','#A8741F')+rg('mastermind-shine',[[0,'#fff',.5],[.45,'#fff',0],[.75,'#000',0],[1,'#000',.55]],'35%','30%','70%')+rg('mastermind-bg',[[0,'#26365E'],[1,'#0B1022']])+'</defs>'+R(0,0,160,120,0,'url(#mastermind-bg)')+C(80,50,46,'#0A0F1F')+C(80,48,44,'url(#mastermind-brass)')+C(80,48,39,'url(#mastermind-steel)')+[0,45,90,135,180,225,270,315].map(a=>'<circle cx="80" cy="13" r="2" fill="#C9D4EC" transform="rotate('+a+' 80 48)"/>').join('')+C(80,48,24,'#1A2238',' stroke="#8D9BBC" stroke-width="2"')+[0,60,120].map(a=>'<g transform="rotate('+a+' 80 48)">'+R(77,22,6,52,3,'url(#mastermind-brass)')+C(80,23,5,'url(#mastermind-brass)')+C(80,73,5,'url(#mastermind-brass)')+'</g>').join('')+C(80,48,10,'url(#mastermind-brass)')+C(80,46,3,'#4A2F0A')+R(78.6,46,2.8,8,1,'#4A2F0A')+R(28,91,104,24,12,'#060A16',' stroke="#C79A45" stroke-width="1.6"')+bille(45,103,8.5,'#F0443E')+bille(68,103,8.5,'#2F80FF')+bille(91,103,8.5,'#FFC928')+bille(114,103,8.5,'#22C97A')+star(132,22,.8,'#FFE59A')+star(24,34,.55,'#fff'));

/* Grille mémoire : dalles lumineuses */
JEUX_ART.grille=(()=>{const lit={1:1,3:1,4:1,8:1};let t='';
  for(let i=0;i<9;i++){const c=i%3,r=Math.floor(i/3),x=36+c*31,y=16+r*31;
    if(lit[i])t+=C(x+14,y+14,24,'url(#grille-halo)');
    t+=R(x,y+4,28,28,7,'#05081C')+R(x,y,28,28,7,lit[i]?'url(#grille-on)':'url(#grille-off)',' stroke="'+(lit[i]?'#D6FBFF':'#5563B8')+'" stroke-width="1.2"')+R(x+4,y+3,20,7,3.5,'#fff',' opacity="'+(lit[i]?.55:.1)+'"');}
  return svg('0 0 160 120','<defs>'+rg('grille-bg',[[0,'#232C73'],[1,'#080A22']])+rg('grille-halo',[[0,'#3FE3FF',.65],[1,'#3FE3FF',0]],'50%','50%','50%')+lg('grille-on','#9CF6FF','#1D8BE8')+lg('grille-off','#2E3880','#1A2154')+'</defs>'+R(0,0,160,120,0,'url(#grille-bg)')+t+star(20,24,.7,'#BFF8FF')+star(142,40,.9,'#BFF8FF')+star(18,92,.5,'#fff')+star(146,98,.55,'#fff')+C(30,56,1.2,'#fff')+C(134,14,1.4,'#fff'));})();
})();

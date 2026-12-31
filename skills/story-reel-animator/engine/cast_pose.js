// new cast built on the engine's limb/sleeve/head helpers. origin = head centre
function person(o){
  const A=window.ANIM; if(A){o=Object.assign({},o,{blink:A.blink,headTilt:A.tilt,lookX:A.lookX}); }
  const wm=o.woman, sk=wm?'#97603f':(o.sk||'#9c6643'), skd=wm?'#7f4f33':'#86563a', sh=o.shirt, shd=o.shirtD, cp=uid('p');
  const SL=[-140,194], SR=[140,194], H=o.hands||{};
  const arm=(S,side,T,P)=>{
    // Free both arms for expressive dance only when no explicit arm target or hand-held prop exists.
    if(A&&A.pose==='dance'&&!T&&!P&&!o.prop){
      const u=Math.sin((A.ph||0)*Math.PI*2), lift=side<0?-1:1;
      const W=[side*(178+58*(side<0?u:-u)),560+lift*125*u];
      const E=elbowFor(S,W,200,180,side);
      return [E,W,null];
    }
    if(!T&&P){ // forward kinematics: shoulder and forearm angles, mirrored for the left arm
      const d=Math.PI/180, E=[S[0]+side*200*Math.cos(P.ua*d), S[1]+200*Math.sin(P.ua*d)];
      return [E,[E[0]+side*180*Math.cos(P.fa*d), E[1]+180*Math.sin(P.fa*d)], side>0?P.ha:180-P.ha];
    }
    const W=T||[side*178,560];
    // held object: elbow stays close to the body, forearm comes forward
    const tuck=window.ANIM&&W[1]>300&&W[1]<545&&Math.abs(W[0])<230;
    const E=tuck?[S[0]+side*44,S[1]+188]:elbowFor(S,W,200,180,side);
    return [E,W,null];
  };
  const [EL,WL,AL]=arm(SL,-1,H.L,A&&A.L), [ER,WR,AR]=arm(SR,1,H.R,A&&A.R);
  const P_=(A&&A.pose)||'', ph=(A&&A.ph)||0, sit=P_=='sit'?(A.k||0):0, d=240*sit;
  const shoe=o.lower==='trousers'?'#231a15':(o.lower==='short'?skd:'#3b2418');
  const liftL=(P_=='walk'||P_=='dance')?Math.max(0,Math.sin(ph))*(P_=='walk'?80:60):0;
  const liftR=(P_=='walk'||P_=='dance')?Math.max(0,-Math.sin(ph))*(P_=='walk'?80:60):0;
  const hx=P_=='dance'?34*Math.sin(ph):(P_=='walk'?9*Math.sin(ph):0), hy=540+d;
  const foot=(x,l)=>`<ellipse cx="${x}" cy="${f1(1120-l)}" rx="${f1(56+l*.1)}" ry="${f1(20+l*.08)}" fill="${shoe}"/>`;
  let g=`<ellipse cx="0" cy="1136" rx="220" ry="32" fill="#000" opacity=".4" filter="url(#b8)"/>`;
  if(sit>0) g+=`<g opacity="${f1(sit)}"><rect x="-205" y="815" width="410" height="42" rx="12" fill="#6b4526"/><path d="M-170,850 V1125 M170,850 V1125" stroke="#4e321b" stroke-width="34"/></g>`;
  if(o.lower==='trousers'||o.lower==='short'){
    const bare=o.lower==='short', cloth=bare?sk:o.pant;
    for(const [side,l] of [[-1,liftL],[1,liftR]]){
      const H0=[side*72+hx,hy+30], K=[side*(80+l*.25+50*sit), 835-l*.9-5*sit], Ft=[side*(84+30*sit),1105-l];
      g+=foot(Ft[0],l)+limb(H0,K,128,bare?70:104,cloth)+limb(K,Ft,bare?70:100,bare?44:78,cloth);
    }
    g+= bare ? `<path d="M${-160+hx},${hy} L${160+hx},${hy} L${168+hx*.4},${860+d*.05} Q0,${885} ${-168+hx*.4},${860+d*.05}Z" fill="${o.pant}"/>`
             : `<path d="M${-150+hx},${hy} L${150+hx},${hy} L${140+hx},${hy+90} L${-140+hx},${hy+90}Z" fill="${o.pant}"/>`;
  } else {
    g+=foot(-78,liftL)+foot(78,liftR);
    const kn=825, wl=160+22*sit, hemL=1112-liftL*.8, hemR=1112-liftR*.8, sway=(P_=='dance'?40:14)*Math.sin(ph-.6)*(P_&&P_!='sit'?1:0);
    const body= sit>.05
      ? `M-158,${hy} L158,${hy} C205,${hy+5} ${wl+12},${kn-35} ${wl-8},${kn+25} C${wl-30},${kn+110} 150,1000 158,1108 Q0,1122 -158,1108 C-150,1000 ${-wl+30},${kn+110} ${-wl+8},${kn+25} C${-wl-12},${kn-35} -205,${hy+5} -158,${hy}Z`
      : `M${-160+hx},${hy} L${160+hx},${hy} L${f1(180+sway)},${f1(hemR)} Q${f1(sway)},1132 ${f1(-180+sway)},${f1(hemL)}Z`;
    const c=uid('lc'); g+=`<clipPath id="${c}"><path d="${body}"/></clipPath><path d="${body}" fill="${o.pant}"/><g clip-path="url(#${c})">`;
    if(o.check){ for(let x=-260;x<270;x+=52) g+=`<path d="M${x},540 V1135" stroke="${o.check}" stroke-opacity=".55" stroke-width="9"/>`; for(let y=600;y<1130;y+=72) g+=`<path d="M-260,${y} H260" stroke="${o.check}" stroke-opacity=".55" stroke-width="9"/>`; }
    g+=`<path d="M-90,${hy+60} L${f1(-108+sway)},1110 M30,${hy+70} L${f1(36+sway)},1120 M100,${hy+60} L${f1(118+sway)},1105" stroke="#000" stroke-opacity=".12" stroke-width="8"/></g>`;
    if(sit>.05) g+=`<path d="M-14,${kn-5} Q-6,${kn+120} 0,1100 M${-wl+22},${kn+28} Q-95,${kn+62} -28,${kn+30} M28,${kn+30} Q95,${kn+62} ${wl-22},${kn+28}" stroke="#000" stroke-opacity="${f1(.28*sit)}" stroke-width="11" fill="none"/>`;
  }
  const lowerSVG=g; g=`<path d="M-30,60 L-30,150 L30,150 L30,60Z" fill="${skd}"/>`;
  g+=limb(SL,EL,48,42,sk)+limb(SR,ER,48,42,sk);
  const t=`M-54,126 C-96,138 -132,144 -148,160 C-164,176 -168,196 -166,228 L-154,562 Q0,580 154,562 L166,228 C168,196 164,176 148,160 C132,144 96,138 54,126Z`;
  g+=`<clipPath id="${cp}"><path d="${t}"/></clipPath><path d="${t}" fill="${sh}" stroke="${shd}" stroke-width="3"/>`;
  g+=`<g clip-path="url(#${cp})"><rect x="-180" y="110" width="360" height="480" fill="url(#shadeX)"/>`;
  if(o.saree) g+=`<path d="M40,118 L160,150 L160,260 L-40,590 L-170,590 L-170,520Z" fill="${o.saree}"/><path d="M40,118 L-170,520" stroke="#c4973c" stroke-width="9"/>`;
  g+=`</g>`;
  if(!wm&&!o.vest) g+=`<path d="M-54,126 L-20,192 L-4,148Z M54,126 L20,192 L4,148Z" fill="${sh}" stroke="${shd}" stroke-width="4"/><path d="M0,190 V560" stroke="#000" stroke-opacity=".15" stroke-width="3"/>`+[240,320,400,480].map(y=>`<circle cx="8" cy="${y}" r="5" fill="#eee"/>`).join('');
  if(wm||o.vest) g+=`<path d="M-42,126 Q0,200 42,126Z" fill="${skd}"/>`;
  g+=o.chest||'';
  if(!o.vest) g+=sleeve(SL,EL,{w:48,len:wm?105:145,col:sh,dark:shd,top:[-142,156],pit:[-160,300]})+sleeve(SR,ER,{w:48,len:wm?105:145,col:sh,dark:shd,top:[142,156],pit:[160,300]});
  g+=o.over||'';
  for(const [E,W,HA] of [[EL,WL,AL],[ER,WR,AR]]){ g+=limb(E,W,42,33,sk); if(wm) g+=bangles(W,E); g+=handHang(W,HA??Math.atan2(W[1]-E[1],W[0]-E[0])*180/Math.PI,sk,.95); }
  g+=o.prop||'';
  g+=head(o)+(A&&A.talk>.12?`<g transform="rotate(${A.tilt||0})"><ellipse cx="0" cy="66" rx="19" ry="${f1(4+14*A.talk)}" fill="#4a1c1a"/><path d="M-13,62 Q0,67 13,62" stroke="#f3ece4" stroke-width="5" fill="none"/></g>`:'')+(o.hat||'');
  if(!P_) return lowerSVG+g;
  const lean=P_=='dance'?6*Math.sin(ph):(P_=='walk'?1.6*Math.sin(ph):0);
  return lowerSVG+`<g transform="translate(${f1(hx)},${f1(d)}) rotate(${f1(lean)},0,560)">${g}</g>`;
}
const towel=`<path d="M62,132 Q112,128 122,160 L134,430 L70,436 L60,170Z" fill="#e9e4d6"/><path d="M68,398 L132,394 M69,414 L133,410" stroke="#b5433a" stroke-width="7"/>`;
const cap=(c,band,badge)=>`<path d="M-92,-74 Q-96,-168 0,-170 Q96,-168 92,-74 Q0,-100 -92,-74Z" fill="${c}"/><path d="M-90,-84 Q0,-112 90,-84 L86,-64 Q0,-92 -86,-64Z" fill="${band}"/><circle cx="0" cy="-118" r="15" fill="${badge}"/>`;
const belt=`<rect x="-158" y="528" width="316" height="36" fill="#1b1512"/><rect x="-28" y="524" width="56" height="44" rx="6" fill="#cfa648"/>`;
const CAST={
 tea:()=>person({shirt:'#e9e6df',shirtD:'#bdb8ad',vest:1,lower:'lungi',pant:'#2f5d6b',check:'#d8e2e0',mustache:1,smile:.8,over:towel,hands:{R:[150,420]},
   prop:`<path d="M126,385 h62 l-9,92 h-44Z" fill="#b5713a"/><path d="M122,370 h70 l-4,20 h-62Z" fill="#f1dcb8"/><path d="M126,385 h62 l-9,92 h-44Z" fill="none" stroke="#e8f2f4" stroke-width="5" opacity=".7"/>`}),
 auto:()=>person({shirt:'#b39a62',shirtD:'#8c763f',lower:'trousers',pant:'#8f7a48',mustache:1,beard:1,smile:.3,
   hands:{R:[190,480]},prop:`<circle cx="196" cy="545" r="26" fill="none" stroke="#d9d9de" stroke-width="9"/><path d="M196,570 v60 m0,-20 h18" stroke="#d9d9de" stroke-width="10" fill="none"/>`}),
 police:()=>person({shirt:'#a98f55',shirtD:'#7d6836',lower:'trousers',pant:'#8a7342',mustache:1,hat:cap('#8f7944','#2a241c','#d8b04a'),
   chest:`<path d="M-148,168 l66,-24 M148,168 l-66,-24" stroke="#2a241c" stroke-width="18"/><rect x="-112" y="240" width="70" height="56" rx="6" fill="none" stroke="#6e5b2f" stroke-width="5"/><rect x="42" y="240" width="70" height="56" rx="6" fill="none" stroke="#6e5b2f" stroke-width="5"/>`,over:belt}),
 teacher:()=>person({woman:1,shirt:'#6b3f78',shirtD:'#4f2c5a',saree:'#d9a7b8',pant:'#d9a7b8',glasses:1,smile:.8,hands:{L:[-60,440],R:[90,470]},
   prop:`<g transform="rotate(-8 -20 390)"><rect x="-110" y="300" width="170" height="190" rx="8" fill="#2f6f8f"/><rect x="-92" y="328" width="134" height="30" fill="#f0e6c8"/></g>`}),
 nurse:()=>person({woman:1,shirt:'#eef3f4',shirtD:'#bccbd0',pant:'#eef3f4',smile:.8,
   hat:`<g transform="translate(0,22)"><path d="M-60,-112 L-48,-168 L48,-168 L60,-112 Q0,-126 -60,-112Z" fill="#f6fafb"/><path d="M-9,-156 h18 v12 h12 v16 h-12 v12 h-18 v-12 h-12 v-16 h12Z" fill="#c8323c"/></g>`,
   chest:`<path d="M-48,140 C-80,250 -50,330 0,335 C50,330 80,250 48,140" fill="none" stroke="#2b3a44" stroke-width="10"/><path d="M0,335 v45" stroke="#2b3a44" stroke-width="10"/><circle cx="0" cy="404" r="26" fill="#cfd6da" stroke="#2b3a44" stroke-width="8"/>`}),
 fisher:()=>person({sk:'#8a5636',shirt:'#c9c4b6',shirtD:'#9d978a',vest:1,lower:'short',pant:'#2d4f8a',beard:1,mustache:1,
   hat:`<path d="M-90,-60 Q0,-112 90,-60 L86,-30 Q0,-80 -86,-30Z" fill="#c9483b"/><path d="M80,-55 l52,38 l-22,14 l-42,-32Z" fill="#c9483b"/>`,
   hands:{L:[-175,520]},prop:(()=>{let n='<g stroke="#d8cfae" stroke-width="4" fill="none" opacity=".85">';for(let i=0;i<8;i++)n+=`<path d="M-176,545 Q${-300+i*30},700 ${-290+i*32},900"/>`;for(let y=640;y<=900;y+=65)n+=`<path d="M${-184-(y-545)*.3},${y} Q-180,${y+40} ${-176+(y-545)*.2},${y}"/>`;return n+'</g>'})()}),
 farmer:()=>person({sk:'#8a5636',shirt:'#5d7a4a',shirtD:'#435a34',lower:'short',pant:'#7a4a2e',mustache:1,grey:1,over:towel,smile:.6,
   hat:`<path d="M-92,-52 C-110,-150 -30,-176 10,-166 C80,-170 112,-116 92,-52 Q0,-108 -92,-52Z" fill="#e8e0cc"/><path d="M-80,-92 Q0,-160 78,-112 M-88,-72 Q0,-134 90,-82" stroke="#b9ae92" stroke-width="7" fill="none"/>`,
   hands:{R:[200,470]},prop:`<path d="M205,330 L205,1100" stroke="#8a6234" stroke-width="22" stroke-linecap="round"/><path d="M205,1040 h96 l-12,78 h-84Z" fill="#8d949a"/>`+gripHand(205,490,'#8a5636')}),
 post:()=>person({shirt:'#9c8a5c',shirtD:'#74653d',lower:'trousers',pant:'#5d5236',glasses:1,mustache:1,smile:.6,hat:cap('#86754a','#8e2a2a','#e0c062'),
   chest:`<path d="M-120,150 L150,520" stroke="#4a2f1c" stroke-width="22"/>`,over:`<rect x="96" y="500" width="150" height="150" rx="20" fill="#6b4428"/><path d="M96,540 q75,34 150,0" stroke="#3f2716" stroke-width="7" fill="none"/>`,
   hands:{L:[-90,430]},prop:`<g transform="rotate(-10 -80 455)"><rect x="-140" y="420" width="140" height="92" fill="#f3ead2"/><path d="M-140,420 l70,50 l70,-50" stroke="#b09a6a" stroke-width="4" fill="none"/></g>`}),
 tech:()=>person({shirt:'#33507a',shirtD:'#223754',lower:'trousers',pant:'#2b3f60',mustache:1,smile:.6,
   hat:`<path d="M-94,-66 Q-92,-176 0,-178 Q92,-176 94,-66Z" fill="#f2b81d"/><rect x="-108" y="-76" width="216" height="20" rx="10" fill="#d89e0c"/><rect x="-12" y="-178" width="24" height="102" fill="#ffd04a"/>`,
   chest:`<path d="M-110,160 L-92,556 M110,160 L92,556" stroke="#f08a24" stroke-width="30"/><path d="M-103,330 h19 M84,330 h19" stroke="#eef" stroke-width="20"/>`,over:belt,
   hands:{L:[-110,450]},prop:`<rect x="-158" y="390" width="92" height="140" rx="14" fill="#e5a20f"/><rect x="-144" y="406" width="64" height="40" rx="4" fill="#bcd9c4"/><text x="-112" y="437" font-family="Quicksand" font-weight="700" font-size="28" text-anchor="middle" fill="#14241a">415</text><circle cx="-112" cy="486" r="20" fill="#222"/>`+handHang([-70,500],165,'#9c6643',.8)})
};
const shadow=(rx,y)=>`<ellipse cx="0" cy="${y}" rx="${rx}" ry="22" fill="#000" opacity=".4" filter="url(#b8)"/>`;
const eyeDot=(x,y,r=11)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#120c09"/><circle cx="${x+r*.35}" cy="${y-r*.35}" r="${r*.3}" fill="#fff"/>`;
const ANIMAL={
 cow:`${shadow(230,742)}<path d="M-190,400 q-60,90 -40,230" stroke="#8a5a36" stroke-width="18" fill="none"/><ellipse cx="-232" cy="640" rx="18" ry="34" fill="#3b2418"/>
  <g fill="#a96f43"><rect x="-150" y="500" width="50" height="220" rx="22"/><rect x="90" y="500" width="50" height="220" rx="22"/></g>
  <ellipse cx="-20" cy="460" rx="200" ry="130" fill="#b87b4c"/><ellipse cx="-70" cy="440" rx="72" ry="52" fill="#efe4d2"/>
  <g fill="#b87b4c"><rect x="-100" y="520" width="52" height="215" rx="22"/><rect x="40" y="520" width="52" height="215" rx="22"/></g>
  <path d="M-100,718 h52 v22 h-52Z M40,718 h52 v22 h-52Z" fill="#33231a"/>
  <path d="M90,450 L160,280 L250,330 L190,500Z" fill="#b87b4c"/>
  <path d="M145,250 q-40,-80 -10,-110 M255,250 q40,-80 10,-110" stroke="#e8dcc0" stroke-width="22" fill="none" stroke-linecap="round"/>
  <ellipse cx="108" cy="290" rx="52" ry="22" transform="rotate(18 108 290)" fill="#8a5a36"/><ellipse cx="292" cy="290" rx="52" ry="22" transform="rotate(-18 292 290)" fill="#8a5a36"/>
  <ellipse cx="200" cy="315" rx="72" ry="100" fill="#c1885a"/><ellipse cx="200" cy="385" rx="66" ry="46" fill="#efd9c4"/>
  ${eyeDot(170,295)}${eyeDot(232,295)}<circle cx="178" cy="385" r="8" fill="#5a3a2c"/><circle cx="222" cy="385" r="8" fill="#5a3a2c"/>
  <path d="M140,445 q55,40 100,-5" stroke="#b5433a" stroke-width="11" fill="none"/><circle cx="192" cy="478" r="20" fill="#d9a93a"/>`,
 goat:`${shadow(190,742)}<path d="M-170,450 q-50,-30 -40,-80" stroke="#d8cdbb" stroke-width="24" fill="none" stroke-linecap="round"/>
  <g fill="#b8ab97"><rect x="-130" y="540" width="32" height="190" rx="14"/><rect x="80" y="540" width="32" height="190" rx="14"/></g>
  <ellipse cx="-20" cy="510" rx="165" ry="100" fill="#e6ddcd"/><ellipse cx="-75" cy="490" rx="65" ry="48" fill="#4a3426"/>
  <g fill="#e6ddcd"><rect x="-90" y="560" width="34" height="176" rx="14"/><rect x="40" y="560" width="34" height="176" rx="14"/></g>
  <path d="M-92,716 h38 v24 h-38Z M38,716 h38 v24 h-38Z" fill="#33231a"/>
  <path d="M70,480 L130,350 L210,390 L140,545Z" fill="#e6ddcd"/>
  <path d="M150,300 q-10,-80 -60,-95 M200,300 q10,-80 60,-95" stroke="#8d7a5e" stroke-width="18" fill="none" stroke-linecap="round"/>
  <ellipse cx="108" cy="385" rx="24" ry="66" transform="rotate(38 108 385)" fill="#4a3426"/><ellipse cx="242" cy="385" rx="24" ry="66" transform="rotate(-38 242 385)" fill="#4a3426"/>
  <ellipse cx="175" cy="365" rx="58" ry="84" fill="#efe8da"/><ellipse cx="175" cy="420" rx="38" ry="30" fill="#d7b9a4"/>
  <path d="M162,446 l13,62 l15,-62Z" fill="#d8cdbb"/>${eyeDot(150,345)}${eyeDot(201,345)}<path d="M162,414 l13,12 l13,-12" stroke="#5a3a2c" stroke-width="6" fill="none"/>`,
 hen:`${shadow(150,742)}<path d="M-100,540 q-110,-50 -90,-150 q40,60 80,60 q-40,-60 -10,-110 q40,80 90,110Z" fill="#6e2d1c"/>
  <path d="M-30,640 v96 l-30,6 m30,-6 l30,6 M50,640 v96 l-30,6 m30,-6 l30,6" stroke="#d99a2b" stroke-width="14" fill="none" stroke-linecap="round"/>
  <ellipse cx="0" cy="560" rx="140" ry="110" fill="#a5482a"/><path d="M-80,540 q70,110 150,20 q-60,10 -150,-20Z" fill="#7c3320"/>
  <path d="M40,520 Q60,400 130,395 L150,520Z" fill="#c46a34"/><circle cx="120" cy="405" r="62" fill="#c46a34"/>
  <path d="M80,352 q4,-42 30,-20 q14,-38 36,-8 q30,-20 26,32Z" fill="#c8323c"/><path d="M175,395 l52,18 l-52,18Z" fill="#e6a82c"/><ellipse cx="165" cy="458" rx="15" ry="28" fill="#c8323c"/>${eyeDot(140,395)}`
};
const jas=(x,y,n,dx,dy)=>{let g='';for(let i=0;i<n;i++)g+=`<circle cx="${x+i*dx}" cy="${y+i*dy+(i%2)*6}" r="10" fill="#fbf7e6"/>`;return g};
const garland=()=>{let g='';for(let i=0;i<=24;i++){const u=i/24,x=-92+184*u,y=140+Math.sin(u*Math.PI)*330;g+=`<circle cx="${f1(x)}" cy="${f1(y)}" r="17" fill="${i%3==0?'#fbf7e6':'#d9364a'}"/>`}return g};
Object.assign(CAST,{
 conductor:()=>person({shirt:'#b39a62',shirtD:'#8c763f',lower:'trousers',pant:'#8f7a48',mustache:1,smile:.6,
   chest:`<path d="M-120,150 L140,520" stroke="#3b2a1c" stroke-width="20"/>`,over:`<rect x="70" y="500" width="130" height="110" rx="18" fill="#4a3020"/><path d="M70,532 h130" stroke="#24170e" stroke-width="7"/>`,
   hands:{L:[-90,440]},prop:`<rect x="-150" y="390" width="90" height="115" fill="#f2e6c9"/><path d="M-138,415 h66 M-138,442 h66 M-138,469 h66" stroke="#9a5a50" stroke-width="7"/>`+handHang([-60,490],165,'#9c6643',.8)+`<circle cx="0" cy="232" r="15" fill="#d9d9de"/>`}),
 shop:()=>person({shirt:'#7896b5',shirtD:'#57738f',lower:'lungi',pant:'#ece7da',glasses:1,grey:1,mustache:1,smile:.8,
   hands:{L:[-70,480],R:[70,480]},prop:`<path d="M-110,430 h220 l-20,170 h-180Z" fill="#b98a52"/><path d="M-60,430 q10,-70 60,-60 q60,-10 60,60Z" fill="#e8d8a8"/><text x="0" y="535" font-family="Quicksand" font-weight="700" font-size="48" text-anchor="middle" fill="#4a3018">RICE</text>`+gripHand(-110,490,'#9c6643',.9,1)+gripHand(110,490,'#9c6643',.9,-1)}),
 groom:()=>person({shirt:'#f3ead2',shirtD:'#cdbf9a',lower:'mundu',pant:'#f4f0e6',mustache:1,smile:.8,
   over:`<path d="M-180,1085 Q0,1102 180,1085" stroke="#c9a54a" stroke-width="18" fill="none"/><path d="M40,560 L62,1112" stroke="#c9a54a" stroke-width="12"/>`,prop:garland()}),
 bride:()=>person({woman:1,shirt:'#1f6b4a',shirtD:'#154a33',saree:'#b4232f',pant:'#b4232f',smile:.8,
   over:`<path d="M-176,1080 Q0,1096 176,1080" stroke="#e0b448" stroke-width="22" fill="none"/><path d="M-30,130 Q0,215 30,130 M-48,135 Q0,290 48,135 M-62,142 Q0,370 62,142" stroke="#e8bc4c" stroke-width="9" fill="none"/>`,
   prop:garland(),hat:jas(-92,-70,5,-3,26)+jas(92,-70,5,3,26)+`<path d="M0,-118 V-52" stroke="#e8bc4c" stroke-width="6"/><circle cx="0" cy="-48" r="11" fill="#e8bc4c"/>`}),
 toddler:()=>{const sk='#a8714b';let g=`<ellipse cx="0" cy="560" rx="150" ry="24" fill="#000" opacity=".4" filter="url(#b8)"/>`;
   g+=limb([-48,390],[-58,535],58,44,sk)+limb([48,390],[58,535],58,44,sk)+`<ellipse cx="-62" cy="545" rx="36" ry="18" fill="#b23a48"/><ellipse cx="62" cy="545" rx="36" ry="18" fill="#b23a48"/>`;
   g+=limb([-84,165],[-150,310],42,32,sk)+limb([84,165],[150,310],42,32,sk)+handHang([-150,310],110,sk,.75)+handHang([150,310],70,sk,.75);
   g+=`<path d="M-28,70 h56 v60 h-56Z" fill="#8a5839"/><path d="M-70,120 Q0,104 70,120 L92,200 L84,400 L14,412 L0,360 L-14,412 L-84,400 L-92,200Z" fill="#e8b93c"/><circle cx="0" cy="230" r="34" fill="#fff3d0"/>`;
   g+=sleeve([-84,165],[-150,310],{w:40,len:65,col:'#e8b93c',dark:'#b98d1f',top:[-70,122],pit:[-86,230]})+sleeve([84,165],[150,310],{w:40,len:65,col:'#e8b93c',dark:'#b98d1f',top:[70,122],pit:[86,230]});
   const A=window.ANIM||{}; return g+head({kid:1,smile:.9,blink:A.blink,headTilt:A.tilt,lookX:A.lookX})+(A.talk>.12?`<ellipse cx="0" cy="62" rx="17" ry="${f1(4+12*A.talk)}" fill="#4a1c1a"/>`:'')}
});
Object.assign(ANIMAL,{
 elephant:`<ellipse cx="0" cy="742" rx="270" ry="26" fill="#000" opacity=".4" filter="url(#b8)"/>
  <g fill="#5d5a5e"><rect x="-230" y="520" width="90" height="220" rx="30"/><rect x="140" y="520" width="90" height="220" rx="30"/></g>
  <ellipse cx="0" cy="460" rx="240" ry="170" fill="#6e6b70"/>
  <ellipse cx="-160" cy="340" rx="115" ry="150" fill="#66636a"/><ellipse cx="160" cy="340" rx="115" ry="150" fill="#66636a"/>
  <g fill="#77747a"><rect x="-130" y="530" width="95" height="210" rx="30"/><rect x="35" y="530" width="95" height="210" rx="30"/></g>
  <ellipse cx="0" cy="310" rx="130" ry="165" fill="#7d7a80"/>
  <path d="M-72,400 q-40,100 -100,130 M72,400 q40,100 100,130" stroke="#efe6cc" stroke-width="30" fill="none" stroke-linecap="round"/>
  <path d="M0,390 Q-10,560 0,630 Q15,700 75,668" stroke="#7d7a80" stroke-width="72" fill="none" stroke-linecap="round"/>
  <path d="M-28,470 h50 M-30,520 h52 M-27,570 h50" stroke="#55525a" stroke-width="5"/>
  <path d="M-74,185 Q0,150 74,185 L38,350 Q0,440 -38,350Z" fill="#e0ad3a" stroke="#a8372f" stroke-width="12"/>
  <g fill="#f6dc80"><circle cx="0" cy="220" r="17"/><circle cx="-36" cy="240" r="11"/><circle cx="36" cy="240" r="11"/><circle cx="0" cy="278" r="13"/><circle cx="0" cy="330" r="11"/></g>
  ${eyeDot(-88,315,12)}${eyeDot(88,315,12)}
  <g stroke="#e0ad3a" stroke-width="10" fill="none"><path d="M-150,590 q20,14 135,0 M15,590 q115,14 135,0"/></g>`,
 parrot:`<path d="M-220,610 Q0,590 250,620" stroke="#6b4a2c" stroke-width="34" fill="none" stroke-linecap="round"/>
  <path d="M-60,540 L-150,740 L-95,735 L10,580Z" fill="#2f8a45"/><path d="M-40,560 L-100,735 L-70,720 L15,585Z" fill="#2b7f8c"/>
  <ellipse cx="0" cy="470" rx="95" ry="145" transform="rotate(22 0 470)" fill="#46b04a"/>
  <path d="M-55,420 Q-90,540 -40,610 Q30,540 30,450Z" fill="#2f8a45"/>
  <circle cx="65" cy="330" r="84" fill="#52bd50"/>
  <path d="M128,296 Q205,305 172,385 Q165,345 122,350Z" fill="#d93636"/><path d="M126,350 q35,5 40,30 q-30,5 -48,-12Z" fill="#8f2020"/>
  <path d="M-5,370 Q60,430 135,385" stroke="#d9535f" stroke-width="15" fill="none"/>${eyeDot(95,310,13)}
  <path d="M5,590 v22 m26,-24 v24 M70,586 v26 m26,-24 v24" stroke="#c9a08a" stroke-width="15" stroke-linecap="round"/>`
});
const zari=(y,h)=>`<path d="M-180,${y} Q0,${y+16} 180,${y}" stroke="#e0b448" stroke-width="${h}" fill="none"/><path d="M-180,${y} Q0,${y+16} 180,${y}" stroke="#7a1830" stroke-width="${h*.45}" stroke-dasharray="10 12" fill="none"/>`;
CAST.tbride=()=>person({woman:1,shirt:'#8a1538',shirtD:'#650e28',saree:'#0f6b5c',pant:'#0f6b5c',smile:.8,
  over:zari(1060,54)+`<path d="M40,118 L-166,520" stroke="#e0b448" stroke-width="22"/><path d="M-30,130 Q0,215 30,130 M-48,135 Q0,290 48,135 M-62,142 Q0,380 62,142" stroke="#e8bc4c" stroke-width="10" fill="none"/><rect x="-150" y="530" width="300" height="30" rx="8" fill="#e8bc4c"/>`,
  prop:garland(),hat:jas(-92,-70,6,-3,30)+jas(92,-70,6,3,30)+`<path d="M0,-118 V-52 M-70,-62 Q-35,-108 0,-112 Q35,-108 70,-62" stroke="#e8bc4c" stroke-width="7" fill="none"/><circle cx="0" cy="-48" r="12" fill="#c8323c" stroke="#e8bc4c" stroke-width="5"/>`});
CAST.tgroom=()=>person({shirt:'#fbf8ee',shirtD:'#d8d0b8',lower:'mundu',pant:'#f6f0dc',mustache:1,smile:.8,
  over:zari(1070,40)+`<path d="M50,560 L72,1105" stroke="#e0b448" stroke-width="30"/><path d="M-150,160 L-78,142 L-52,430 L-70,720 L-150,720Z" fill="#f4ecd2"/><path d="M-150,690 H-70" stroke="#e0b448" stroke-width="34"/><path d="M-78,142 L-52,430 L-70,720" stroke="#e0b448" stroke-width="10" fill="none"/>`,prop:garland()});

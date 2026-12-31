// ---- animals (side view). Same soft-shaded, no-hard-outline style; all motion comes from t. ----
// Assigned to window.* so a story.js with its own `const crow = …` still loads.
(()=>{
const autoBlink=(t,p,off)=>{const d=Math.abs(((t+off)%p)-p/2);return d<.11?1-d/.11:0};
const wrap=(x,y,s,dir,g)=>`<g transform="translate(${f1(x)},${f1(y)}) scale(${f1(s*(dir<0?-1:1)*1000)/1000},${s})">${g}</g>`;
const stroke=(d,col,w)=>`<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

// origin = ground under the body. walk 0..1 = leg swing (move x yourself, about 150 px/s at s=1 for walk:1)
window.blackCat=function(x,y,t,{s=1,walk=0,dir=1,blink,tail=1,eyes='#f2b233'}={}){
  const w=clamp(+walk), ph=t*7, bob=w*Math.abs(Math.sin(ph))*4, bl=blink??autoBlink(t,3.6,.7);
  const leg=(hx,off,far)=>{const a=Math.sin(ph+off)*26*w, up=Math.max(0,Math.cos(ph+off))*14*w, col=far?'#0b0a0e':'url(#catBlack)';
    return stroke(`M${hx},${f1(-74-bob)} Q${f1(hx+a*.3)},-38 ${f1(hx+a)},${f1(-9-up)}`,far?col:'#17161c',23)+`<ellipse cx="${f1(hx+a+6)}" cy="${f1(-8-up)}" rx="17" ry="9" fill="${far?col:'#1d1c23'}"/>`};
  let g=`<ellipse cx="0" cy="0" rx="130" ry="14" fill="#000" opacity=".3" filter="url(#b8)"/>`;
  g+=leg(-52,Math.PI,1)+leg(70,0,1);
  const sw=Math.sin(t*2.2)*22*tail;
  g+=stroke(`M-90,${f1(-100-bob)} C-150,${f1(-104-bob)} ${f1(-166+sw*.4)},${f1(-166-bob)} ${f1(-138+sw)},${f1(-212-bob)}`,'#16151b',22);
  g+=`<g transform="translate(0,${f1(-bob)})"><path d="M-100,-106 C-92,-146 -30,-138 18,-130 C52,-138 92,-150 104,-112 C108,-70 76,-54 30,-58 C-6,-48 -54,-52 -78,-56 C-108,-64 -110,-86 -100,-106Z" fill="url(#catBlack)"/>`;
  g+=`<path d="M-78,-118 C-44,-134 -4,-122 24,-119 C52,-128 78,-134 92,-116" fill="none" stroke="#8d8fb0" stroke-width="9" stroke-linecap="round" opacity=".32" filter="url(#b4)"/></g>`;
  g+=leg(-74,0,0)+leg(52,Math.PI,0);
  // head, turned to the viewer
  let h=`<path d="M-44,-18 L-42,-70 L-10,-40Z M44,-18 L42,-70 L10,-40Z" fill="#17161c"/><path d="M-37,-30 L-36,-57 L-19,-40Z M37,-30 L36,-57 L19,-40Z" fill="#5a3a44"/>`;
  h+=`<ellipse cx="0" cy="0" rx="52" ry="45" fill="url(#catBlack)"/><ellipse cx="-14" cy="-24" rx="24" ry="10" fill="#8d8fb0" opacity=".22" filter="url(#b4)"/>`;
  for(const ex of [-21,21]) h+= bl>.6?stroke(`M${ex-11},-3 Q${ex},3 ${ex+11},-3`,eyes,3):`<ellipse cx="${ex}" cy="-3" rx="12" ry="${f1(10*(1-bl))}" fill="${eyes}"/><ellipse cx="${ex}" cy="-3" rx="3" ry="${f1(9*(1-bl))}" fill="#0a0806"/><circle cx="${ex+4}" cy="-7" r="2.6" fill="#fff" opacity="${bl<.2?1:0}"/>`;
  h+=`<path d="M-6,13 L6,13 L0,20Z" fill="#7a4a55"/>`+stroke('M0,20 Q-4,27 -11,24 M0,20 Q4,27 11,24','#5a4a55',2);
  h+=`<g opacity=".55">`+stroke('M-16,19 L-60,12 M-16,24 L-58,30 M16,19 L60,12 M16,24 L58,30','#c9c6d6',1.6)+`</g>`;
  g+=`<g transform="translate(108,${f1(-146-bob)})">${h}</g>`;
  return wrap(x,y,s,dir,g);
};

// Kerala house crow (grey neck). perched: origin = feet. fly: origin = body centre.
window.crow=function(x,y,t,{s=1,dir=1,fly=false,caw}={}){
  const c=caw??(((t+.4)%2.4)<.5?Math.abs(Math.sin(t*14)):0), lift=fly?0:-52;
  const wing=a=>`<g transform="translate(8,${lift-14}) rotate(${f1(a)})"><path d="M0,0 C-20,-40 -80,-92 -146,-96 L-124,-74 L-150,-70 L-116,-52 L-134,-42 C-96,-20 -50,6 0,14Z" fill="#14141a"/><path d="M-12,-8 C-50,-46 -84,-68 -122,-82" fill="none" stroke="#5b607a" stroke-width="5" opacity=".5"/></g>`;
  const flap=Math.sin(t*11)*42;
  let g='';
  if(!fly) g+=`<ellipse cx="0" cy="2" rx="62" ry="8" fill="#000" opacity=".25" filter="url(#b4)"/>`+stroke('M-10,-34 L-14,-2 L-30,0 M-14,-2 L2,0 M14,-34 L14,-2 L0,0 M14,-2 L32,0','#26222a',6);
  else g+=wing(flap*.8+14);
  g+=`<path d="M-46,${lift-8} L-128,${lift+8} L-118,${lift+22} L-30,${lift+18}Z" fill="#101015"/>`;
  g+=`<ellipse cx="0" cy="${lift}" rx="62" ry="36" transform="rotate(-12 0 ${lift})" fill="url(#catBlack)"/>`;
  g+=`<ellipse cx="40" cy="${lift-26}" rx="28" ry="30" fill="#4d4d57"/><circle cx="54" cy="${lift-48}" r="28" fill="url(#catBlack)"/>`;
  const by=lift-50;
  g+=`<g transform="rotate(${f1(-13*c)} 72 ${by})"><path d="M72,${by-10} Q112,${by-8} 126,${by+6} L74,${by+5}Z" fill="#1c1a20"/></g><g transform="rotate(${f1(17*c)} 72 ${by+6})"><path d="M72,${by+5} L112,${by+9} L72,${by+15}Z" fill="#141318"/></g>`;
  g+=`<circle cx="62" cy="${by-6}" r="6" fill="#3a2a20"/><circle cx="64" cy="${by-8}" r="2.2" fill="#fff"/>`;
  if(!fly) g+=`<path d="M30,${lift-6} C0,${lift-32} -50,${lift-20} -96,${lift+12} C-52,${lift+22} -2,${lift+24} 30,${lift-6}Z" fill="#14141a"/>`+stroke(`M20,${lift-8} C-6,${lift-18} -38,${lift-10} -70,${lift+6}`,'#545872',4);
  else g+=wing(-flap);
  return wrap(x,y,s,dir,g);
};

// gentle village (indie) dog. origin = ground under the body. wag 0..1, sit true/false
window.villageDog=function(x,y,t,{s=1,dir=1,wag=1,sit=false,col='#b9814a'}={}){
  const dk=`<g opacity=".25">`, a=Math.sin(t*11)*26*wag, br=Math.sin(t*2.4)*2;
  const leg=(x0,y0,x1,far,w=26)=>stroke(`M${x0},${y0} L${x1},-12`,col,w)+(far?stroke(`M${x0},${y0} L${x1},-12`,'rgba(0,0,0,.28)',w):'')+`<ellipse cx="${x1+8}" cy="-10" rx="20" ry="11" fill="#e9d6bd"/>`;
  let g=`<ellipse cx="0" cy="0" rx="150" ry="16" fill="#000" opacity=".3" filter="url(#b8)"/>`;
  const tx=sit?-88:-108, ty=sit?-44:-140, tail=stroke(`M${tx},${ty} q-48,-10 ${f1(-44+a)},${f1(-70-Math.abs(a)*.2)}`,col,22);
  let body;
  if(sit){
    g+=tail+leg(50,-120,60,1);
    body=`M-96,-46 C-104,-116 -30,-150 14,-188 C46,-214 96,-196 96,-150 C96,-100 70,-66 50,-40 C0,-4 -84,-4 -96,-46Z`;
  } else {
    g+=leg(-66,-110,-52,1)+leg(62,-110,74,1)+tail;
    body=`M-118,-138 C-96,-182 -30,-160 20,-166 C62,-184 108,-176 110,-138 C112,-96 80,-78 36,-84 C-14,-64 -70,-92 -100,-84 C-126,-92 -130,-116 -118,-138Z`;
  }
  const cp=uid('dg');
  g+=`<clipPath id="${cp}"><path d="${body}"/></clipPath><path d="${body}" fill="${col}"/><g clip-path="url(#${cp})"><ellipse cx="${sit?84:70}" cy="${sit?-120:-76}" rx="${sit?44:90}" ry="${sit?86:34}" fill="#e9d6bd" filter="url(#b8)"/><ellipse cx="-20" cy="${sit?-150:-170}" rx="90" ry="24" fill="#000" opacity=".12" filter="url(#b8)"/></g>`;
  if(sit) g+=`<ellipse cx="-42" cy="-48" rx="58" ry="46" fill="${col}"/>`+dk+`<path d="M-90,-70 Q-40,-106 4,-62" fill="none" stroke="#000" stroke-width="5"/></g><ellipse cx="4" cy="-10" rx="36" ry="12" fill="#e9d6bd"/>`+leg(72,-126,82,0);
  else g+=leg(-86,-116,-92,0)+leg(82,-116,90,0);
  const bl=autoBlink(t,4.2,1.3);
  let h=`<path d="M-40,26 C-30,-4 -6,-16 20,-10 L40,48 L-10,62Z" fill="${col}"/>`;
  h+=`<ellipse cx="14" cy="-6" rx="50" ry="44" fill="${col}"/><path d="M38,-14 C74,-12 98,2 96,16 C92,34 62,36 34,26Z" fill="#e9d6bd"/><ellipse cx="92" cy="6" rx="11" ry="9" fill="#2a1a14"/>`;
  h+=stroke('M88,22 Q70,32 50,24','#5e3a28',3);
  h+=bl>.6?stroke('M20,-12 q10,6 20,0','#2a1a14',3.5):`<ellipse cx="30" cy="-12" rx="7.5" ry="${f1(8.5*(1-bl))}" fill="#241409"/><circle cx="33" cy="-15" r="2.4" fill="#fff"/>`;
  h+=`<path d="M-2,-42 C-30,-52 -48,-10 -36,22 C-16,20 4,-8 10,-34Z" fill="${col}"/>`+dk+`<path d="M-2,-42 C-30,-52 -48,-10 -36,22 C-16,20 4,-8 10,-34Z" fill="#000"/></g>`;
  g+=`<g transform="translate(${sit?70:116},${f1((sit?-212:-188)+br)})">${h}</g>`;
  return wrap(x,y,s,dir,g);
};

// 10. Kerala Cow: red-brown coat, cream patch, curved horns, red collar + gold bell, swishing tail
window.cow=function(x,y,t,{s=1,dir=1,col='#b8794b',patch='#efe5d1'}={}){
  const sw=Math.sin(t*3.2)*16, bl=autoBlink(t,4.5,0.6), br=Math.sin(t*2.1)*2.5;
  let g=`<ellipse cx="0" cy="0" rx="165" ry="18" fill="#000" opacity=".30" filter="url(#b8)"/>`;
  // tail
  g+=stroke(`M-128,-178 Q${f1(-168+sw*.4)},-130 ${f1(-154+sw)},-62`,col,14);
  g+=`<ellipse cx="${f1(-154+sw)}" cy="-48" rx="13" ry="22" fill="#4f2d1b"/>`;
  // far legs
  g+=`<rect x="-86" y="-120" width="34" height="114" rx="12" fill="#8f5b36"/><rect x="-86" y="-20" width="34" height="18" rx="5" fill="#3b261b"/>`;
  g+=`<rect x="52" y="-120" width="34" height="114" rx="12" fill="#8f5b36"/><rect x="52" y="-20" width="34" height="18" rx="5" fill="#3b261b"/>`;
  // body + cream patch
  g+=`<ellipse cx="-14" cy="-164" rx="132" ry="86" fill="${col}"/>`;
  g+=`<ellipse cx="-48" cy="-170" rx="46" ry="30" fill="${patch}"/>`;
  // near legs
  g+=`<rect x="-112" y="-114" width="36" height="112" rx="12" fill="${col}"/><rect x="-112" y="-18" width="36" height="18" rx="5" fill="#3b261b"/>`;
  g+=`<rect x="26" y="-114" width="36" height="112" rx="12" fill="${col}"/><rect x="26" y="-18" width="36" height="18" rx="5" fill="#3b261b"/>`;
  // red collar + gold bell
  g+=`<path d="M58,-154 Q96,-126 130,-156" fill="none" stroke="#c9362e" stroke-width="11" stroke-linecap="round"/>`;
  g+=`<circle cx="96" cy="-126" r="15" fill="#e6b832" stroke="#9e7814" stroke-width="2.5"/>`;
  // head
  let h=`<path d="M-32,-56 C-42,-104 -32,-128 -22,-130" fill="none" stroke="#efe5d1" stroke-width="12" stroke-linecap="round"/>`;
  h+=`<path d="M32,-56 C42,-104 32,-128 22,-130" fill="none" stroke="#efe5d1" stroke-width="12" stroke-linecap="round"/>`;
  h+=`<ellipse cx="-54" cy="-42" rx="28" ry="14" transform="rotate(-18 -54 -42)" fill="#8f5b36"/>`;
  h+=`<ellipse cx="54" cy="-42" rx="28" ry="14" transform="rotate(18 54 -42)" fill="#8f5b36"/>`;
  h+=`<ellipse cx="0" cy="-14" rx="46" ry="54" fill="${col}"/>`;
  h+=`<ellipse cx="0" cy="24" rx="40" ry="26" fill="#e8d4c3"/>`;
  h+=`<circle cx="-14" cy="22" r="5" fill="#5e3a28"/><circle cx="14" cy="22" r="5" fill="#5e3a28"/>`;
  h+=bl>.6?stroke('M-24,-18 q8,5 16,0 M8,-18 q8,5 16,0','#241409',3.5):`<circle cx="-16" cy="-18" r="7.5" fill="#1a100a"/><circle cx="-14" cy="-20" r="2.2" fill="#fff"/><circle cx="16" cy="-18" r="7.5" fill="#1a100a"/><circle cx="18" cy="-20" r="2.2" fill="#fff"/>`;
  g+=`<g transform="translate(96,${f1(-204+br)})">${h}</g>`;
  return wrap(x,y,s,dir,g);
};

// 11. Kerala Goat: cream coat with brown spot, curved horns, beard tuft, wagging tail
window.goat=function(x,y,t,{s=1,dir=1,col='#ebe4d5',spot='#6b4732'}={}){
  const wg=Math.sin(t*6.5)*10, bl=autoBlink(t,3.8,1.1), br=Math.sin(t*2.6)*2;
  let g=`<ellipse cx="0" cy="0" rx="135" ry="15" fill="#000" opacity=".28" filter="url(#b8)"/>`;
  // upturned tail
  g+=stroke(`M-104,-146 Q${f1(-134+wg*.5)},-168 ${f1(-126+wg)},-198`,col,16);
  // far legs
  g+=`<rect x="-66" y="-102" width="22" height="98" rx="8" fill="#c7bfb0"/><rect x="-66" y="-16" width="22" height="14" rx="4" fill="#3b261b"/>`;
  g+=`<rect x="44" y="-102" width="22" height="98" rx="8" fill="#c7bfb0"/><rect x="44" y="-16" width="22" height="14" rx="4" fill="#3b261b"/>`;
  // body + brown patch
  g+=`<ellipse cx="-8" cy="-136" rx="108" ry="62" fill="${col}"/>`;
  g+=`<ellipse cx="-40" cy="-140" rx="38" ry="26" fill="${spot}"/>`;
  // near legs
  g+=`<rect x="-86" y="-96" width="24" height="94" rx="8" fill="${col}"/><rect x="-86" y="-16" width="24" height="14" rx="4" fill="#3b261b"/>`;
  g+=`<rect x="24" y="-96" width="24" height="94" rx="8" fill="${col}"/><rect x="24" y="-16" width="24" height="14" rx="4" fill="#3b261b"/>`;
  // head + horns + beard
  let h=`<path d="M-16,-48 C-24,-84 -42,-98 -56,-98" fill="none" stroke="#85715c" stroke-width="10" stroke-linecap="round"/>`;
  h+=`<path d="M16,-48 C24,-84 42,-98 56,-98" fill="none" stroke="#85715c" stroke-width="10" stroke-linecap="round"/>`;
  h+=`<ellipse cx="-42" cy="-12" rx="14" ry="26" transform="rotate(24 -42 -12)" fill="#7d5940"/>`;
  h+=`<ellipse cx="42" cy="-12" rx="14" ry="26" transform="rotate(-24 42 -12)" fill="#7d5940"/>`;
  h+=`<path d="M-8,36 L0,64 L10,36 Z" fill="#d9d1c0"/>`;
  h+=`<ellipse cx="0" cy="-8" rx="36" ry="46" fill="${col}"/>`;
  h+=`<ellipse cx="0" cy="24" rx="22" ry="16" fill="#e6c8ba"/>`;
  h+=`<path d="M-8,20 L0,27 L8,20" fill="none" stroke="#5e3a28" stroke-width="3.5" stroke-linecap="round"/>`;
  h+=bl>.6?stroke('M-20,-14 q6,4 12,0 M8,-14 q6,4 12,0','#1a100a',3):`<circle cx="-14" cy="-14" r="6.5" fill="#1a100a"/><circle cx="-12" cy="-16" r="2" fill="#fff"/><circle cx="14" cy="-14" r="6.5" fill="#1a100a"/><circle cx="16" cy="-16" r="2" fill="#fff"/>`;
  g+=`<g transform="translate(86,${f1(-186+br)})">${h}</g>`;
  return wrap(x,y,s,dir,g);
};

// 12. Courtyard Hen: rust-brown plumage, red comb & wattle, yellow beak & feet, gentle head bob
window.hen=function(x,y,t,{s=1,dir=1,col='#a84b26'}={}){
  const bob=Math.sin(t*4.5)*4, bl=autoBlink(t,3.4,0.4);
  let g=`<ellipse cx="0" cy="0" rx="85" ry="12" fill="#000" opacity=".28" filter="url(#b8)"/>`;
  // yellow legs + feet
  g+=stroke('M-18,-56 L-18,-6 M-18,-6 L-36,-4 M-18,-6 L2,-4 M18,-56 L18,-6 M18,-6 L0,-4 M18,-6 L36,-4','#e8b824',8);
  // tail feathers
  g+=`<path d="M-66,-110 C-112,-142 -128,-182 -106,-198 C-86,-178 -68,-154 -52,-130 Z" fill="#6e2e18"/>`;
  g+=`<path d="M-48,-124 C-86,-164 -92,-206 -68,-214 C-52,-188 -42,-158 -34,-134 Z" fill="#85391e"/>`;
  // plump body + wing
  g+=`<ellipse cx="-6" cy="-102" rx="78" ry="56" fill="${col}"/>`;
  g+=`<path d="M-44,-114 C-22,-74 28,-74 44,-108 C20,-96 -22,-96 -44,-114 Z" fill="#85391e"/>`;
  // neck + head
  let h=`<path d="M-24,42 C-28,0 -20,-34 10,-34 C36,-34 40,6 28,44 Z" fill="#d17d3e"/>`;
  h+=`<path d="M-12,-34 C-16,-54 2,-58 6,-42 C12,-60 28,-56 26,-38 C36,-48 44,-34 32,-22 Z" fill="#d93038"/>`;
  h+=`<polygon points="32,-12 62,-4 32,6" fill="#f0c22b"/>`;
  h+=`<ellipse cx="32" cy="14" rx="10" ry="14" fill="#d93038"/>`;
  h+=bl>.6?stroke('M8,-14 q6,4 12,0','#1a100a',3):`<circle cx="16" cy="-14" r="6" fill="#1a100a"/><circle cx="18" cy="-16" r="2" fill="#fff"/>`;
  g+=`<g transform="translate(46,${f1(-168+bob)})">${h}</g>`;
  return wrap(x,y,s,dir,g);
};


// 7. Temple Elephant: ceremonial nettipattam, tusks, animated ears & trunk
window.templeElephant=function(x,y,t,{s=1,dir=1,blink}={}){
  const bl=blink??blinkAt(t,[2.6,6.4]), flap=Math.sin(t*2.4)*5, sway=Math.sin(t*1.8)*8;
  let g=`<ellipse cx="0" cy="0" rx="140" ry="18" fill="#000" opacity=".32" filter="url(#b8)"/>`;
  // legs
  g+=`<rect x="-104" y="-92" width="44" height="92" rx="12" fill="#5e616b"/><rect x="-42" y="-92" width="44" height="92" rx="12" fill="#6a6e7a"/><rect x="20" y="-92" width="44" height="92" rx="12" fill="#5e616b"/><rect x="64" y="-92" width="42" height="92" rx="12" fill="#6a6e7a"/>`;
  // big ears
  g+=`<ellipse cx="-116" cy="-196" rx="54" ry="78" fill="#6d717d" transform="rotate(${f1(-12-flap)} -116 -196)"/>`;
  g+=`<ellipse cx="116" cy="-196" rx="54" ry="78" fill="#6d717d" transform="rotate(${f1(12+flap)} 116 -196)"/>`;
  // massive body & head
  g+=`<ellipse cx="0" cy="-156" rx="116" ry="96" fill="#777b87"/>`;
  g+=`<circle cx="0" cy="-214" r="78" fill="#7c808c"/>`;
  // golden-red-white nettipattam caparison on forehead
  g+=`<path d="M-42,-282 C-42,-300 42,-300 42,-282 L32,-182 Q0,-164 -32,-182 Z" fill="#e8b82e" stroke="#b87e14" stroke-width="3"/>`;
  g+=`<ellipse cx="0" cy="-232" rx="18" ry="26" fill="#c92e2e"/><circle cx="0" cy="-264" r="8" fill="#fff"/>`;
  // tusks & swaying trunk
  g+=`<path d="M-38,-168 Q-76,-122 -56,-98" fill="none" stroke="#f5f0e1" stroke-width="14" stroke-linecap="round"/>`;
  g+=`<path d="M38,-168 Q76,-122 56,-98" fill="none" stroke="#f5f0e1" stroke-width="14" stroke-linecap="round"/>`;
  g+=`<path d="M0,-176 C${f1(sway)},-120 ${f1(sway*1.6)},-72 ${f1(16+sway*2)},-56" fill="none" stroke="#7c808c" stroke-width="30" stroke-linecap="round"/>`;
  // eyes
  g+=bl>.6?stroke('M-44,-204 q10,6 20,0 M24,-204 q10,6 20,0','#1a1a1f',3):`<circle cx="-34" cy="-204" r="7" fill="#1a1a1f"/><circle cx="34" cy="-204" r="7" fill="#1a1a1f"/><circle cx="-32" cy="-206" r="2.5" fill="#fff"/><circle cx="36" cy="-206" r="2.5" fill="#fff"/>`;
  return wrap(x,y,s,dir,g);
};

// 8. Parrot: green Indian ringneck parrot on wooden branch
window.parrot=function(x,y,t,{s=1,dir=1,blink}={}){
  const bl=blink??blinkAt(t,[2.1,5.3]), bob=Math.sin(t*3.2)*3;
  let g=`<path d="M-120,0 Q0,-8 120,4" fill="none" stroke="#7a5230" stroke-width="14" stroke-linecap="round"/>`;
  // long green tail
  g+=`<path d="M-36,-28 L-96,76 L-64,84 L-12,-22 Z" fill="#2c8c3c"/>`;
  // body & wing
  g+=`<ellipse cx="-6" cy="-76" rx="44" ry="64" fill="#42b54e" transform="rotate(18 -6 -76)"/>`;
  g+=`<ellipse cx="-16" cy="-70" rx="28" ry="46" fill="#2e963c" transform="rotate(18 -16 -70)"/>`;
  // feet on branch
  g+=stroke('M-16,-16 L-18,-2 M12,-16 L10,-2','#9c7c58',7);
  // head + ring + red beak
  let h=`<circle cx="0" cy="0" r="36" fill="#48c254"/><path d="M-24,26 Q0,36 22,22" fill="none" stroke="#c92e2e" stroke-width="5"/>`;
  h+=`<path d="M26,-10 C56,-14 58,14 32,20 C40,10 38,2 26,4 Z" fill="#e0322b"/>`;
  h+=bl>.6?stroke('M4,-6 q8,5 14,0','#1a1a1f',3):`<circle cx="12" cy="-6" r="6" fill="#1a1a1f"/><circle cx="14" cy="-8" r="2" fill="#fff"/>`;
  g+=`<g transform="translate(24,${f1(-146+bob)})">${h}</g>`;
  return wrap(x,y,s,dir,g);
};

// 9. Buffalo: dark charcoal-grey water buffalo with wide curved horns
window.buffalo=function(x,y,t,{s=1,dir=1,blink}={}){
  const bl=blink??blinkAt(t,[2.8,6.2]), tail=Math.sin(t*3.0)*10;
  let g=`<ellipse cx="0" cy="0" rx="132" ry="16" fill="#000" opacity=".3" filter="url(#b8)"/>`;
  g+=`<path d="M-112,-128 Q${f1(-136+tail)},-78 ${f1(-124+tail*1.3)},-38" fill="none" stroke="#3c3f4a" stroke-width="9" stroke-linecap="round"/>`;
  g+=`<rect x="-92" y="-96" width="32" height="96" rx="12" fill="#363942"/><rect x="-46" y="-96" width="32" height="96" rx="12" fill="#444854"/><rect x="36" y="-96" width="32" height="96" rx="12" fill="#363942"/><rect x="74" y="-96" width="32" height="96" rx="12" fill="#444854"/>`;
  g+=`<ellipse cx="-6" cy="-148" rx="116" ry="74" fill="#444854"/>`;
  // head + wide sweeping horns
  let h=`<path d="M-24,-34 C-72,-44 -96,-88 -82,-118" fill="none" stroke="#cfc6b4" stroke-width="15" stroke-linecap="round"/>`;
  h+=`<path d="M24,-34 C72,-44 96,-88 82,-118" fill="none" stroke="#cfc6b4" stroke-width="15" stroke-linecap="round"/>`;
  h+=`<ellipse cx="0" cy="0" rx="48" ry="52" fill="#4e5261"/>`;
  h+=`<ellipse cx="0" cy="30" rx="38" ry="26" fill="#8f8989"/>`;
  h+=`<circle cx="-14" cy="30" r="6" fill="#2c2929"/><circle cx="14" cy="30" r="6" fill="#2c2929"/>`;
  h+=bl>.6?stroke('M-26,-10 q8,5 16,0 M10,-10 q8,5 16,0','#14161a',3):`<circle cx="-18" cy="-10" r="6" fill="#14161a"/><circle cx="18" cy="-10" r="6" fill="#14161a"/><circle cx="-16" cy="-12" r="2" fill="#fff"/><circle cx="20" cy="-12" r="2" fill="#fff"/>`;
  g+=`<g transform="translate(106,-196)">${h}</g>`;
  return wrap(x,y,s,dir,g);
};

// 10. Duck: white backwater duck with orange bill & feet
window.duck=function(x,y,t,{s=1,dir=1,blink}={}){
  const bl=blink??blinkAt(t,[1.9,5.1]), bob=Math.sin(t*3.8)*4;
  let g=`<ellipse cx="0" cy="0" rx="84" ry="12" fill="#000" opacity=".26" filter="url(#b8)"/>`;
  g+=stroke('M-16,-48 L-16,-6 L6,-6 M26,-48 L26,-6 L48,-6','#e88c24',10);
  g+=`<path d="M-84,-98 L-116,-132 L-64,-118 Z" fill="#f2f0e8"/>`;
  g+=`<ellipse cx="-6" cy="-94" rx="82" ry="52" fill="#f5f3ec"/>`;
  g+=`<ellipse cx="-24" cy="-96" rx="48" ry="28" fill="#dbd7cc"/>`;
  let h=`<path d="M-24,42 C-24,0 -16,-36 12,-36 C36,-36 38,8 24,46 Z" fill="#f5f3ec"/>`;
  h+=`<circle cx="10" cy="-34" r="36" fill="#f5f3ec"/>`;
  h+=`<path d="M38,-36 C68,-38 78,-22 72,-16 C64,-10 38,-14 38,-14 Z" fill="#e88c24"/>`;
  h+=bl>.6?stroke('M12,-42 q7,4 13,0','#1a1a1f',3):`<circle cx="18" cy="-42" r="6" fill="#1a1a1f"/><circle cx="20" cy="-44" r="2" fill="#fff"/>`;
  g+=`<g transform="translate(56,${f1(-146+bob)})">${h}</g>`;
  return wrap(x,y,s,dir,g);
};

// 11. Rabbit: soft light-grey bunny with tall pink ears & fluffy white tail
window.rabbit=function(x,y,t,{s=1,dir=1,blink}={}){
  const bl=blink??blinkAt(t,[2.2,5.6]), ear=Math.sin(t*3.0)*4;
  let g=`<ellipse cx="0" cy="0" rx="88" ry="12" fill="#000" opacity=".26" filter="url(#b8)"/>`;
  g+=`<circle cx="-94" cy="-76" r="24" fill="#ffffff"/>`;
  g+=`<ellipse cx="-16" cy="-64" rx="78" ry="56" fill="#dbd6ce"/>`;
  g+=`<ellipse cx="-26" cy="-14" rx="44" ry="16" fill="#ccc6bc"/>`;
  g+=`<rect x="34" y="-56" width="20" height="54" rx="10" fill="#dbd6ce"/>`;
  let h=`<g transform="rotate(${f1(-10+ear)} -16 -46)"><ellipse cx="-16" cy="-86" rx="16" ry="52" fill="#dbd6ce"/><ellipse cx="-16" cy="-86" rx="8" ry="38" fill="#f2c4ca"/></g>`;
  h+=`<g transform="rotate(${f1(10-ear)} 16 -46)"><ellipse cx="16" cy="-86" rx="16" ry="52" fill="#dbd6ce"/><ellipse cx="16" cy="-86" rx="8" ry="38" fill="#f2c4ca"/></g>`;
  h+=`<circle cx="0" cy="0" r="46" fill="#e6e1d8"/>`;
  h+=`<ellipse cx="6" cy="14" rx="8" ry="6" fill="#e07a8a"/><line x1="6" y1="20" x2="6" y2="30" stroke="#7d6e66" stroke-width="3"/>`;
  h+=stroke('M-56,14 L-22,14 M34,14 L64,14','#9e968c',2.5);
  h+=bl>.6?stroke('M-22,-6 q7,5 14,0 M12,-6 q7,5 14,0','#1a1a1f',3):`<circle cx="-14" cy="-6" r="6" fill="#1a1a1f"/><circle cx="20" cy="-6" r="6" fill="#1a1a1f"/><circle cx="-12" cy="-8" r="2" fill="#fff"/><circle cx="22" cy="-8" r="2" fill="#fff"/>`;
  g+=`<g transform="translate(46,-122)">${h}</g>`;
  return wrap(x,y,s,dir,g);
};

// 12. Squirrel: striped Indian palm squirrel holding a nut
window.squirrel=function(x,y,t,{s=1,dir=1,blink}={}){
  const bl=blink??blinkAt(t,[2.4,5.8]), tail=Math.sin(t*3.6)*6;
  let g=`<ellipse cx="0" cy="0" rx="76" ry="12" fill="#000" opacity=".28" filter="url(#b8)"/>`;
  g+=`<path d="M-38,-36 C-122,-42 -136,-176 -64,-192 C-24,-200 -18,-156 -46,-146 C-74,-138 -64,-82 -26,-70 Z" fill="#9c7a56" transform="rotate(${f1(tail)} -38 -36)"/>`;
  g+=`<ellipse cx="4" cy="-76" rx="58" ry="68" fill="#ab8760"/>`;
  g+=`<path d="M-34,-114 Q-44,-68 -26,-22 M-18,-122 Q-26,-72 -10,-20 M-2,-124 Q-8,-72 6,-22" fill="none" stroke="#5c4228" stroke-width="6" stroke-linecap="round"/>`;
  g+=`<ellipse cx="26" cy="-58" rx="28" ry="42" fill="#f0e4cc"/>`;
  g+=`<ellipse cx="24" cy="-8" rx="38" ry="14" fill="#9c7a56"/>`;
  // nut & paw
  g+=`<circle cx="76" cy="-86" r="14" fill="#c78e2c"/><ellipse cx="52" cy="-80" rx="20" ry="10" fill="#9c7a56"/>`;
  // head
  let h=`<polygon points="-24,-24 -12,-58 10,-28" fill="#ab8760"/><circle cx="0" cy="0" r="38" fill="#ab8760"/><circle cx="38" cy="4" r="6" fill="#47301c"/>`;
  h+=bl>.6?stroke('M6,-8 q6,4 12,0','#1a1a1f',3):`<circle cx="14" cy="-8" r="6" fill="#1a1a1f"/><circle cx="16" cy="-10" r="2" fill="#fff"/>`;
  g+=`<g transform="translate(34,-154)">${h}</g>`;
  return wrap(x,y,s,dir,g);
};

// 13. Peacock: royal blue peacock with fanned emerald feathers & eyespots
window.peacock=function(x,y,t,{s=1,dir=1,blink}={}){
  const bl=blink??blinkAt(t,[2.5,6.1]), sway=Math.sin(t*2.0)*3;
  let g=`<ellipse cx="0" cy="0" rx="92" ry="12" fill="#000" opacity=".28" filter="url(#b8)"/>`;
  // fanned feathers
  let fan='';
  const angs=[-78,-58,-38,-19,0,19,38,58,78];
  for(const a of angs){
    const rad=(a-90)*Math.PI/180, ex=Math.cos(rad)*156, ey=-114+Math.sin(rad)*156;
    fan+=`<line x1="0" y1="-114" x2="${f1(ex)}" y2="${f1(ey)}" stroke="#249452" stroke-width="18" stroke-linecap="round"/>`;
    fan+=`<circle cx="${f1(ex)}" cy="${f1(ey)}" r="22" fill="#2cb362"/><circle cx="${f1(ex)}" cy="${f1(ey)}" r="13" fill="#e8c232"/><circle cx="${f1(ex)}" cy="${f1(ey)}" r="7" fill="#1c54a8"/>`;
  }
  g+=`<g transform="rotate(${f1(sway)} 0 -114)">${fan}</g>`;
  // legs
  g+=stroke('M-16,-48 L-16,-4 L-32,-4 M16,-48 L16,-4 L32,-4','#d9ad8b',8);
  // blue body, neck & head
  g+=`<ellipse cx="0" cy="-94" rx="44" ry="56" fill="#2262b5"/>`;
  g+=`<rect x="-18" y="-196" width="36" height="92" rx="18" fill="#2a72cc"/>`;
  g+=`<circle cx="0" cy="-206" r="28" fill="#2a72cc"/>`;
  g+=`<polygon points="-8,-198 8,-198 0,-180" fill="#f0c22b"/>`;
  g+=bl>.6?stroke('M-16,-212 q6,4 12,0 M4,-212 q6,4 12,0','#14161a',2.5):`<circle cx="-10" cy="-212" r="4.5" fill="#14161a"/><circle cx="10" cy="-212" r="4.5" fill="#14161a"/>`;
  return wrap(x,y,s,dir,g);
};

// 14. Fish: bright orange river fish with swimming tail & rising bubbles
window.fish=function(x,y,t,{s=1,dir=1}={}){
  const wag=Math.sin(t*6.5)*10, by=(t*40)%70;
  let g=`<polygon points="-64,0 -116,${f1(-42+wag)} -112,${f1(42+wag)}" fill="#e0621b"/>`;
  g+=`<ellipse cx="-4" cy="-38" rx="34" ry="18" fill="#e0621b"/><ellipse cx="4" cy="40" rx="22" ry="14" fill="#e0621b"/>`;
  g+=`<ellipse cx="0" cy="0" rx="86" ry="48" fill="#eb8228"/>`;
  g+=`<ellipse cx="-16" cy="4" rx="26" ry="16" fill="#f5a552"/>`;
  g+=`<path d="M26,-38 Q12,0 26,38" fill="none" stroke="#c75e18" stroke-width="4"/>`;
  g+=`<circle cx="50" cy="-10" r="11" fill="#1a1a1f"/><circle cx="54" cy="-13" r="4" fill="#fff"/>`;
  g+=`<path d="M52,16 Q66,22 76,12" fill="none" stroke="#7a3208" stroke-width="4" stroke-linecap="round"/>`;
  g+=`<circle cx="98" cy="${f1(-42-by*0.4)}" r="9" fill="none" stroke="#8fc4e8" stroke-width="3.5"/>`;
  g+=`<circle cx="110" cy="${f1(-72-by*0.6)}" r="6" fill="none" stroke="#8fc4e8" stroke-width="3"/>`;
  return wrap(x,y,s,dir,g);
};

// 15. Frog: cheerful green monsoon frog
window.frog=function(x,y,t,{s=1,dir=1,blink}={}){
  const bl=blink??blinkAt(t,[2.0,5.4]), hop=Math.abs(Math.sin(t*3.0))*6;
  let g=`<ellipse cx="0" cy="0" rx="92" ry="12" fill="#000" opacity=".28" filter="url(#b8)"/>`;
  g+=`<g transform="translate(0,${f1(-hop)})">`;
  g+=`<ellipse cx="-66" cy="-34" rx="34" ry="26" fill="#3a8c32"/><ellipse cx="66" cy="-34" rx="34" ry="26" fill="#3a8c32"/>`;
  g+=`<ellipse cx="0" cy="-58" rx="76" ry="52" fill="#49a83e"/>`;
  g+=`<ellipse cx="0" cy="-42" rx="46" ry="34" fill="#cde3a8"/>`;
  g+=`<ellipse cx="-32" cy="-12" rx="28" ry="12" fill="#3a8c32"/><ellipse cx="32" cy="-12" rx="28" ry="12" fill="#3a8c32"/>`;
  g+=`<circle cx="-38" cy="-104" r="24" fill="#49a83e"/><circle cx="38" cy="-104" r="24" fill="#49a83e"/>`;
  g+=bl>.6?stroke('M-50,-104 q12,8 24,0 M26,-104 q12,8 24,0','#1a1a1f',3.5):`<circle cx="-38" cy="-104" r="15" fill="#fff"/><circle cx="38" cy="-104" r="15" fill="#fff"/><circle cx="-38" cy="-104" r="8" fill="#1a1a1f"/><circle cx="38" cy="-104" r="8" fill="#1a1a1f"/><circle cx="-35" cy="-107" r="3" fill="#fff"/><circle cx="41" cy="-107" r="3" fill="#fff"/>`;
  g+=`<path d="M-34,-68 Q0,-46 34,-68" fill="none" stroke="#22571c" stroke-width="5" stroke-linecap="round"/>`;
  g+=`</g>`;
  return wrap(x,y,s,dir,g);
};

// 16. Butterfly: orange & golden-yellow butterfly with flapping wings
window.butterfly=function(x,y,t,{s=1,dir=1}={}){
  const flap=0.55+0.45*Math.abs(Math.cos(t*7.5));
  let g=`<g transform="scale(${f1(flap)},1)">`;
  g+=`<ellipse cx="-54" cy="-24" rx="54" ry="40" fill="#e85c24"/><ellipse cx="54" cy="-24" rx="54" ry="40" fill="#e85c24"/>`;
  g+=`<circle cx="-68" cy="-30" r="12" fill="#1a1a1f"/><circle cx="-68" cy="-30" r="5" fill="#fff"/>`;
  g+=`<circle cx="68" cy="-30" r="12" fill="#1a1a1f"/><circle cx="68" cy="-30" r="5" fill="#fff"/>`;
  g+=`<ellipse cx="-38" cy="36" rx="34" ry="32" fill="#f0b826"/><ellipse cx="38" cy="36" rx="34" ry="32" fill="#f0b826"/>`;
  g+=`<circle cx="-42" cy="38" r="10" fill="#1a1a1f"/><circle cx="-42" cy="38" r="4" fill="#fff"/>`;
  g+=`<circle cx="42" cy="38" r="10" fill="#1a1a1f"/><circle cx="42" cy="38" r="4" fill="#fff"/>`;
  g+=`</g>`;
  g+=`<ellipse cx="0" cy="4" rx="11" ry="52" fill="#2b201a"/><circle cx="0" cy="-54" r="12" fill="#2b201a"/>`;
  g+=`<path d="M-4,-62 Q-16,-92 -32,-98 M4,-62 Q16,-92 32,-98" fill="none" stroke="#c7b89c" stroke-width="4" stroke-linecap="round"/>`;
  g+=`<circle cx="-32" cy="-98" r="5" fill="#e0d2b4"/><circle cx="32" cy="-98" r="5" fill="#e0d2b4"/>`;
  return wrap(x,y,s,dir,g);
};

})();

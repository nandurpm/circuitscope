// ---- characters (front view). origin = head centre ----
// optional skin tone: o.skin = 'deep'|'medium'|'light'|'#rrggbb', o.skinD = shade hex. null when not set (old colours).
const _SKIN_TONES={deep:['url(#skinDeep)','#74462c','#583320'],medium:['url(#skinMed)','#97603f','#7a4a30'],light:['url(#skinLight)','#bd8a63','#9c6c4a']};
function _hexMix(h,to,k){const p=c=>{c=c.replace('#','');if(c.length===3)c=c.replace(/./g,'$&$&');return [0,2,4].map(i=>parseInt(c.slice(i,i+2),16))};
  const a=p(h),b=p(to);return '#'+a.map((v,i)=>Math.round(lerp(v,b[i],k)).toString(16).padStart(2,'0')).join('')}
function _skinOf(o){
  if(!o||!o.skin) return null;
  const t=_SKIN_TONES[o.skin];
  if(t) return {pre:'',fill:t[0],base:t[1],shade:o.skinD||t[2]};
  const id=uid('skx'), sd=o.skinD||_hexMix(o.skin,'#000000',.2);
  return {pre:`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${_hexMix(o.skin,'#ffffff',.14)}"/><stop offset=".55" stop-color="${o.skin}"/><stop offset="1" stop-color="${sd}"/></linearGradient>`,fill:`url(#${id})`,base:o.skin,shade:sd};
}
// height scale about the ground line (feet stay put); the head shrinks/grows less than the body
function _tall(svg,h,foot){return h===1?svg:`<g transform="translate(0,${f1(foot*(1-h))}) scale(${h})">${svg}</g>`}
function _headFor(o,h){const s=head(o);return h===1?s:`<g transform="scale(${f1(Math.pow(h,-.4)*1000)/1000})">${s}</g>`}
function _wide(svg,b){return b===1?svg:`<g transform="scale(${b},1)">${svg}</g>`}
function eye(cx,cy,s,o,id){
  const ex=o.tears&&o.expr===undefined?'sad':o.expr, big=ex==='shock';
  const look=o.look||(ex==='downcast'?'down':'');
  const lid=o.lid??(look==='down'?.55:ex==='sad'?.28:ex==='firm'?.3:0);   // 0..1 lowered upper lid
  const w=22*s,h=13*s*(big?1.28:1),bl=clamp(o.blink||0),open=1-bl;
  if(open<.25) return `<path d="M${cx-w},${cy} Q${cx},${cy+5*s} ${cx+w},${cy}" fill="none" stroke="#2a1a14" stroke-width="${3*s}" stroke-linecap="round"/>`;
  const top=cy-h*1.25*open*(1-lid*.62),bot=cy+h*.9*open, cp=uid('e');
  const lx=(o.lookX??(look==='side-left'?-1:look==='side-right'?1:0))*9*s, ly=(o.lookY??(look==='down'?1:0))*5*s, ir=big?.82:1;
  let g=`<clipPath id="${cp}"><path d="M${cx-w},${cy} Q${cx},${top} ${cx+w},${cy} Q${cx},${bot} ${cx-w},${cy}Z"/></clipPath>`;
  g+=`<path d="M${cx-w},${cy} Q${cx},${top} ${cx+w},${cy} Q${cx},${bot} ${cx-w},${cy}Z" fill="#f4ede4"/>`;
  g+=`<g clip-path="url(#${cp})"><circle cx="${cx+lx}" cy="${cy+ly}" r="${10.5*s*ir}" fill="#4a2c1c"/><circle cx="${cx+lx}" cy="${cy+ly}" r="${7*s*ir}" fill="#2a160d"/><circle cx="${cx+lx}" cy="${cy+ly}" r="${4.2*s*ir}" fill="#0b0605"/>
     <circle cx="${cx+lx+3.5*s}" cy="${cy+ly-4*s}" r="${3*s}" fill="#fff"/><circle cx="${cx+lx-3*s}" cy="${cy+ly+3.5*s}" r="${1.4*s}" fill="#fff" opacity=".7"/>
     <path d="M${cx-w},${cy-h} L${cx+w},${cy-h} L${cx+w},${cy-h*.35*open} Q${cx},${top+3*s} ${cx-w},${cy-h*.35*open}Z" fill="#000" opacity=".12"/></g>`;
  g+=`<path d="M${cx-w-1},${cy+1} Q${cx},${top-1} ${cx+w+1},${cy+1}" fill="none" stroke="#24150f" stroke-width="${3.6*s}" stroke-linecap="round"/>`;
  if(o.lashes){const side=cx<0?-1:1;
    for(const u0 of [.62,.74,.86,.96]){const u=side>0?u0:1-u0, x=(1-u)*(1-u)*(cx-w)+2*u*(1-u)*cx+u*u*(cx+w), y=(1-u)*(1-u)*cy+2*u*(1-u)*(top-1)+u*u*cy;
      g+=`<path d="M${f1(x)},${f1(y)} l${f1(side*6*s)},${f1(-7*s)}" stroke="#1d120d" stroke-width="${2.6*s}" stroke-linecap="round"/>`}}
  if(o.tears||ex==='tears'){const side=cx<0?-1:1, k=o.tears===true||o.tears===undefined?1:clamp(o.tears);
    g+=`<path d="M${f1(cx-w*.7)},${f1(cy+5*s)} Q${cx},${f1(cy+13*s)} ${f1(cx+w*.7)},${f1(cy+5*s)}" fill="none" stroke="#eaf6ff" stroke-width="${3.4*s}" stroke-linecap="round" opacity="${f1(.85*k*100)/100}"/>`;
    g+=`<path d="M${f1(cx+side*w*.55)},${f1(cy+9*s)} q${f1(-6*s)},${f1(10*s)} 0,${f1(14*s)} q${f1(6*s)},${f1(-4*s)} 0,${f1(-14*s)}Z" fill="#dff1ff" opacity="${f1(.9*k*100)/100}"/><circle cx="${f1(cx+side*w*.55-1.5*s)}" cy="${f1(cy+19*s)}" r="${1.7*s}" fill="#fff" opacity="${k}"/>`;}
  return g;
}
function head(o){
  const k=o.kid, wm=o.woman, tone=_skinOf(o), sk=tone?tone.fill:(k?'url(#skinC)':(wm?'url(#skinW)':'url(#skinA)')), s=1, shd=tone?tone.shade:(k?'#8a5839':'#7e4f33');
  const ex=o.tears&&o.expr===undefined?'sad':o.expr, hs=o.hairStyle, hcol=o.hairCol;
  let g=tone?tone.pre:'';
  // ears
  g+=`<ellipse cx="-77" cy="2" rx="13" ry="24" fill="${shd}"/><ellipse cx="77" cy="2" rx="13" ry="24" fill="${shd}"/>`;
  // woman: bun behind the head
  if(wm&&!hs) g+=`<circle cx="58" cy="-58" r="38" fill="${hcol||'url(#hairG)'}"/><path d="M40,-80 Q62,-60 46,-30" stroke="#4a3b31" stroke-width="3" fill="none" opacity=".6"/>`;
  // face
  g+=`<path d="M-76,-18 C-80,-112 80,-112 76,-18 C73,52 40,${k?92:100} 0,${k?95:103} C-40,${k?92:100} -73,52 -76,-18Z" fill="${sk}" stroke="#5f3824" stroke-opacity=".6" stroke-width="3"/>`;
  g+=`<ellipse cx="-44" cy="36" rx="26" ry="16" fill="url(#cheek)"/><ellipse cx="44" cy="36" rx="26" ry="16" fill="url(#cheek)"/>`;
  // jaw shade
  g+=`<path d="M-60,50 C-40,${k?90:98} 40,${k?90:98} 60,50 C40,${k?84:90} -40,${k?84:90} -60,50Z" fill="#000" opacity=".08"/>`;
  // beard (narrator)
  if(o.beard) g+=`<path d="M-74,10 C-72,58 -40,104 0,106 C40,104 72,58 74,10 C66,50 44,74 28,72 C14,64 -14,64 -28,72 C-44,74 -66,50 -74,10Z" fill="#1d1511" opacity=".55"/>`;
  // eyes
  const ey=k?2:-4;
  g+=eye(-32,ey,s*(k?1.12:1),Object.assign({lashes:wm||hs==='girl'},o))+eye(32,ey,s*(k?1.12:1),Object.assign({lashes:wm||hs==='girl'},o));
  // brows
  const by=ey-(k?30:28)-(o.browUp||0)*6, bw=wm?5:(k?6:8);
  const BR={sad:[4,-6,-10,0],tears:[4,-6,-10,0],worry:[3,-12,-13,4],firm:[-3,-1,9,-3],shock:[-9,-25,-12,0]}[ex];   // [outer dy, control dy, inner dy, inner dx]
  if(BR){const [o1,c1,i1,dx]=BR; for(const m of [1,-1]) g+=`<path d="M${-56*m},${by+6+o1} Q${-36*m},${by+c1} ${(-14-dx)*m},${by+2+i1}" fill="none" stroke="#1f1510" stroke-width="${bw}" stroke-linecap="round"/>`}
  else g+=`<path d="M-56,${by+6} Q-36,${by-6} -14,${by+2}" fill="none" stroke="#1f1510" stroke-width="${bw}" stroke-linecap="round"/><path d="M56,${by+6} Q36,${by-6} 14,${by+2}" fill="none" stroke="#1f1510" stroke-width="${bw}" stroke-linecap="round"/>`;
  // nose
  g+=`<path d="M-2,${ey+4} L-13,${ey+38} Q0,${ey+44} 13,${ey+38} L4,${ey+4}Z" fill="${shd}" opacity=".55"/><ellipse cx="-8" cy="${ey+40}" rx="4.5" ry="3" fill="#4d2a1c"/><ellipse cx="8" cy="${ey+40}" rx="4.5" ry="3" fill="#4d2a1c"/><ellipse cx="0" cy="${ey+33}" rx="6" ry="4" fill="#fff" opacity=".18"/>`;
  // mustache
  if(o.mustache) g+=`<path d="M-34,${ey+56} Q-18,${ey+44} 0,${ey+50} Q18,${ey+44} 34,${ey+56} Q18,${ey+58} 0,${ey+55} Q-18,${ey+58} -34,${ey+56}Z" fill="#17100c"/>`;
  // mouth (with true 30fps RMS lip-sync via o.mouth 0..1)
  const my=ey+(k?60:(o.mustache?68:66)), sm=o.smile||0, mo=clamp(o.mouth||0);
  const lip=(d,w=4)=>`<path d="${d}" fill="none" stroke="#5e2c22" stroke-width="${w}" stroke-linecap="round"/>`;
  if(mo>0.07){
    const mh=4.5+mo*19.5, mw=13.5+(1-mo*0.24)*9.5, sc=sm*4.5;
    const lipCol=wm?'#8a3b33':'#5e2c22';
    g+=`<path d="M${f1(-mw)},${f1(my-sc*0.35)} Q0,${f1(my-3.2+sc*0.25)} ${f1(mw)},${f1(my-sc*0.35)} Q${f1(mw*0.86)},${f1(my+mh)} 0,${f1(my+mh+2.2)} Q${f1(-mw*0.86)},${f1(my+mh)} ${f1(-mw)},${f1(my-sc*0.35)}Z" fill="#4c1c19" stroke="${lipCol}" stroke-width="${wm?3.2:3.4}" stroke-linejoin="round"/>`;
    if(mo>0.24){
      const th=Math.min(6.2,mh*0.32);
      g+=`<path d="M${f1(-mw*0.68)},${f1(my-1.2)} Q0,${f1(my+1.6)} ${f1(mw*0.68)},${f1(my-1.2)} L${f1(mw*0.58)},${f1(my+th)} Q0,${f1(my+th+1.6)} ${f1(-mw*0.58)},${f1(my+th)}Z" fill="#f4eee6"/>`;
    }
    if(mo>0.42){
      g+=`<ellipse cx="0" cy="${f1(my+mh*0.76)}" rx="${f1(mw*0.46)}" ry="${f1(Math.max(3,mh*0.24))}" fill="#b34d47" opacity=".82"/>`;
    }
    if(wm){
      g+=`<path d="M${f1(-mw-1)},${f1(my-sc*0.35)} Q0,${f1(my-6.2+sc*0.2)} ${f1(mw+1)},${f1(my-sc*0.35)} Q0,${f1(my-1.5+sc*0.2)} ${f1(-mw-1)},${f1(my-sc*0.35)}Z" fill="#8a3b33"/>`;
    }
  }
  else if(ex==='sad'||ex==='tears') g+=lip(`M-20,${my+8} Q0,${my-6} 20,${my+8}`);
  else if(ex==='worry') g+=lip(`M-18,${my+5} Q-7,${my-4} 3,${my+2} Q11,${my+6} 19,${my+1}`);
  else if(ex==='firm') g+=lip(`M-21,${my+2} Q0,${my-1} 21,${my+2}`,5);
  else if(ex==='shock') g+=`<ellipse cx="0" cy="${my+6}" rx="12" ry="15" fill="#4a1d1a" stroke="#8a3b33" stroke-width="3"/>`;
  else if(sm>.5){g+=`<path d="M-24,${my} Q0,${my+28} 24,${my} Q0,${my+6} -24,${my}Z" fill="#5b2420"/><path d="M-19,${my+2} Q0,${my+9} 19,${my+2} L17,${my+7} Q0,${my+13} -17,${my+7}Z" fill="#f3ece4"/>`}
  else if(wm) g+=`<path d="M-20,${my} Q0,${my-5} 20,${my} Q0,${my+10+sm*10} -20,${my}Z" fill="#8a3b33"/><path d="M-20,${my} Q0,${my+4+sm*10} 20,${my}" fill="none" stroke="#5e2622" stroke-width="2.5"/>`;
  else g+=`<path d="M-22,${my} Q0,${my+8+sm*14} 22,${my}" fill="none" stroke="#5e2c22" stroke-width="4" stroke-linecap="round"/>`;
  // hair
  if(hs==='girl'||hs==='long'){
    const hc=hcol||'url(#hairG)';
    g+=`<path d="M-84,6 C-96,-92 -46,-126 0,-124 C46,-126 96,-92 84,6 C78,-34 62,-62 34,-72 C18,-78 6,-84 0,-96 C-6,-84 -18,-78 -34,-72 C-62,-62 -78,-34 -84,6Z" fill="${hc}"/>`;
    g+=`<path d="M0,-122 L0,-96" stroke="#8a6f5c" stroke-width="3" opacity=".7"/><path d="M-60,-96 Q-32,-112 -8,-116 M60,-96 Q32,-112 8,-116" stroke="#4a3b31" stroke-width="2" fill="none" opacity=".55"/>`;
    if(wm) g+=`<circle cx="-78" cy="28" r="5" fill="#e2b44a"/><circle cx="78" cy="28" r="5" fill="#e2b44a"/>`;
  } else if(wm){
    const hc=hcol||(o.grey?'#6f6760':'url(#hairG)');
    g+=`<path d="M-84,14 C-96,-92 -44,-128 0,-126 C44,-128 96,-92 84,14 C80,-20 72,-48 50,-66 C30,-80 10,-84 0,-80 C-10,-84 -30,-80 -50,-66 C-72,-48 -80,-20 -84,14Z" fill="${hc}"/>`;
    g+=`<path d="M0,-124 L0,-82" stroke="#8a6f5c" stroke-width="3" opacity=".7"/><path d="M-56,-100 Q-30,-112 -8,-118 M56,-100 Q30,-112 8,-118 M-70,-70 Q-50,-86 -20,-96 M70,-70 Q50,-86 20,-96" stroke="#4a3b31" stroke-width="2" fill="none" opacity=".55"/>`;
    g+=`<circle cx="0" cy="${ey-34}" r="7" fill="#b3202a"/><circle cx="-78" cy="28" r="6" fill="#e2b44a"/><circle cx="78" cy="28" r="6" fill="#e2b44a"/>`;
  } else if(k){
    g+=`<path d="M-82,-6 C-92,-96 -44,-124 0,-122 C48,-124 94,-94 82,-6 C80,-36 74,-52 62,-60 L54,-44 L46,-62 L34,-48 L24,-66 L10,-50 L-2,-68 L-14,-50 L-28,-66 L-38,-48 L-50,-62 L-60,-44 C-70,-48 -78,-30 -82,-6Z" fill="url(#hairG)"/>`;
  } else {
    g+=`<path d="M-82,-10 C-92,-98 -40,-130 2,-128 C52,-130 94,-94 82,-10 C79,-44 72,-60 58,-70 C22,-84 -26,-80 -58,-66 C-70,-56 -78,-36 -82,-10Z" fill="${hcol||'url(#hairG)'}"/>`;
    g+=`<path d="M-60,-96 Q-20,-118 30,-112 M-50,-84 Q0,-104 52,-96 M-70,-60 Q-40,-90 10,-92" fill="none" stroke="#4a3b31" stroke-width="2" opacity=".6"/>`;
    g+=`<path d="M-34,-118 Q-30,-96 -36,-78" fill="none" stroke="#5b4a40" stroke-width="2.5" opacity=".7"/>`;
    if(o.grey) g+=`<path d="M70,-62 C78,-50 80,-32 81,-14 M-70,-62 C-78,-50 -80,-32 -81,-14" stroke="#8d8378" stroke-width="5" fill="none" opacity=".8"/>`;
  }
  g+=`<path d="${k?'M-60,-84 Q-10,-118 52,-96':'M-64,-86 Q-12,-124 54,-104'}" stroke="#7a6658" stroke-width="7" stroke-linecap="round" fill="none" opacity=".45" filter="url(#b2)"/>`;
  if(o.glasses){g+=`<rect x="-60" y="${ey-20}" width="50" height="38" rx="12" fill="#cfe3ea" fill-opacity=".12" stroke="#1d1d22" stroke-width="5"/><rect x="10" y="${ey-20}" width="50" height="38" rx="12" fill="#cfe3ea" fill-opacity=".12" stroke="#1d1d22" stroke-width="5"/><path d="M-10,${ey-4} Q0,${ey-10} 10,${ey-4}" stroke="#1d1d22" stroke-width="4" fill="none"/><path d="M-60,${ey-8} L-76,${ey-12} M60,${ey-8} L76,${ey-12}" stroke="#1d1d22" stroke-width="4"/>`}
  return `<g transform="rotate(${o.headTilt||0}) translate(0,${o.headDY||0})">${g}</g>`;
}
const EDGE='#5f3824';
const V=(a,b)=>[b[0]-a[0],b[1]-a[1]];
const nrm=v=>{const l=Math.hypot(v[0],v[1])||1;return [v[0]/l,v[1]/l]};
const P=p=>f1(p[0])+','+f1(p[1]);
// outline only on the outside: draw shapes stroked, then the same shapes filled on top
function outlined(shapes,col,ew=5,eo=.7){return `<g fill="${col}" stroke="${EDGE}" stroke-width="${ew}" stroke-opacity="${eo}" stroke-linejoin="round">${shapes}</g><g fill="${col}">${shapes}</g>`}
function limbShapes(A,B,wa,wb){const d=nrm(V(A,B)),n=[-d[1],d[0]];
  const q=(Q,w,s)=>[Q[0]+n[0]*w/2*s,Q[1]+n[1]*w/2*s];
  return `<path d="M${P(q(A,wa,1))} L${P(q(B,wb,1))} L${P(q(B,wb,-1))} L${P(q(A,wa,-1))}Z"/><circle cx="${f1(A[0])}" cy="${f1(A[1])}" r="${f1(wa/2)}"/><circle cx="${f1(B[0])}" cy="${f1(B[1])}" r="${f1(wb/2)}"/>`}
function limb(A,B,wa,wb,col){
  const d=nrm(V(A,B)),n=[-d[1],d[0]];
  let g=outlined(limbShapes(A,B,wa,wb),col);
  // soft light along one side, shade along the other
    g+=`<path d="M${P([A[0]-n[0]*wa*.3,A[1]-n[1]*wa*.3])} L${P([B[0]-n[0]*wb*.3,B[1]-n[1]*wb*.3])}" stroke="#000" stroke-opacity=".08" stroke-width="${f1(wa*.3)}" stroke-linecap="round"/>`;
  return g;
}
// short sleeve: from the torso's shoulder corner (top) and armpit (pit) out over the upper arm S->E, hem at len
function sleeve(S,E,{w=50,len=150,col,dark,wet=0,top,pit}){
  const d=nrm(V(S,E)); let n=[-d[1],d[0]];
  if(n[0]*Math.sign(S[0])<0) n=[-n[0],-n[1]];          // n points away from the body
  const a2=w/2+13, H=[S[0]+d[0]*len,S[1]+d[1]*len];
  const ho=[H[0]+n[0]*a2,H[1]+n[1]*a2], hi=[H[0]-n[0]*a2,H[1]-n[1]*a2], c=[H[0]+d[0]*12,H[1]+d[1]*12];
  const sh=[S[0]+n[0]*(w/2+8),S[1]+n[1]*(w/2+8)];
  pit=[S[0]-n[0]*(w/2+10)+d[0]*len*.3,S[1]-n[1]*(w/2+10)+d[1]*len*.3];
  const path=`M${P(top)} Q${P([sh[0]+n[0]*4-d[0]*10,sh[1]+n[1]*4-d[1]*10])} ${P(sh)} L${P(ho)} Q${P(c)} ${P(hi)} L${P(pit)}Z`;
  let g=`<path d="${path}" fill="${col}"/>`;
  for(const k of [-.25,.2,.55]){const a=[S[0]+d[0]*len*.35+n[0]*a2*k,S[1]+d[1]*len*.35+n[1]*a2*k], b=[S[0]+d[0]*len*.9+n[0]*a2*k*1.05,S[1]+d[1]*len*.9+n[1]*a2*k*1.05];
    g+=`<path d="M${P(a)} L${P(b)}" stroke="${dark}" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>`}
  g+=`<path d="M${P(sh)} L${P(ho)} L${P([H[0]+n[0]*a2*.2,H[1]+n[1]*a2*.2])} L${P([S[0]+n[0]*w*.15,S[1]+n[1]*w*.15])}Z" fill="#000" opacity=".07"/>`;
  if(wet) g+=`<path d="${path}" fill="#1d3550" opacity="${f1(.42*wet*100)/100}"/>`;
  g+=`<path d="M${P(top)} Q${P([sh[0]+n[0]*4-d[0]*10,sh[1]+n[1]*4-d[1]*10])} ${P(sh)} L${P(ho)}" fill="none" stroke="${dark}" stroke-width="3" stroke-opacity=".8"/>`;
  g+=`<path d="M${P(ho)} Q${P(c)} ${P(hi)}" fill="none" stroke="${dark}" stroke-width="5" stroke-linecap="round"/>`;
  return g;
}
// open hand hanging along direction ang (deg, 90 = straight down)
function handHang(W,ang,col,s=1){
  const fx=[-15,-5,5,14], fl=[40,46,45,38];
  let sh=`<rect x="-19" y="-8" width="38" height="40" rx="15"/>`;
  fx.forEach((x,i)=>sh+=`<rect x="${x-4.8}" y="20" width="9.6" height="${fl[i]}" rx="4.8"/>`);
  sh+=`<ellipse cx="-19" cy="14" rx="7.5" ry="17" transform="rotate(22 -19 14)"/>`;
  let g=outlined(sh,col,4.5,.7);
  fx.forEach((x,i)=>g+=`<ellipse cx="${x}" cy="${20+fl[i]-6}" rx="3" ry="3.6" fill="#f3d8c4" opacity=".55"/>`);
  g+=`<path d="M-12,30 L12,30" stroke="#000" stroke-opacity=".12" stroke-width="2"/>`;
  return `<g transform="translate(${P(W)}) rotate(${f1(ang-90)}) scale(${s})">${g}</g>`;
}
// fist wrapped around a vertical handle/strap; thumb on top
function gripHand(x,y,col,s=1,flip=1){
  let sh=`<rect x="-26" y="-22" width="52" height="46" rx="17"/>`;
  sh+=`<ellipse cx="${-10*flip}" cy="-21" rx="17" ry="9" transform="rotate(${-14*flip} ${-10*flip} -21)"/>`;
  let g=outlined(sh,col,4.5,.7);
  [-8,4,15].forEach(yy=>g+=`<path d="M${-2*flip},${yy} L${24*flip},${yy}" stroke="${EDGE}" stroke-opacity=".45" stroke-width="2.5" stroke-linecap="round"/>`);
  [-14,-2,10,21].forEach(yy=>g+=`<ellipse cx="${22*flip}" cy="${yy}" rx="3.2" ry="3.6" fill="#f3d8c4" opacity=".45"/>`);
  return `<g transform="translate(${f1(x)},${f1(y)}) scale(${s})">${g}</g>`;
}

// adult man. o.shirt colour, o.lower 'mundu'|'trousers', o.wet 0..1 (viewer-left shoulder), o.umb {tilt}
const MAN_GRIP=[130,336];
function man(o){
  const sw=o.swing||0;
  const tone=_skinOf(o), sk=tone?tone.base:'#9c6643', skd=tone?tone.shade:'#86563a', sh=o.shirt||'#9fb8c9', shd=o.shirtD||'#7d97aa';
  const b=o.build??1, ht=o.height??1, lw=b===1?1:Math.sqrt(b);   // body width, height, limb thickness
  let g=`<ellipse cx="0" cy="1136" rx="230" ry="34" fill="#1d140d" opacity=".35" filter="url(#b8)"/>`, cp=uid('sh');
  const shirtD=`M-58,128 C-100,140 -138,146 -156,162 C-174,178 -176,200 -174,232 L-166,560 Q0,580 166,560 L174,232 C176,200 174,178 156,162 C138,146 100,140 58,128Z`;
  // neck
  g+=`<path d="M-30,60 L-30,150 L30,150 L30,60Z" fill="${skd}"/><ellipse cx="0" cy="96" rx="34" ry="16" fill="#000" opacity=".14"/>`;
  let low='';
  // lower
  if(o.lower==='trousers'){
    low+=`<path d="M-160,540 L-150,1110 L-28,1110 L-6,640 L6,640 L28,1110 L150,1110 L160,540Z" fill="${o.pant||'#3d4350'}"/><path d="M-90,620 L-92,1100 M90,620 L92,1100" stroke="#000" stroke-opacity=".15" stroke-width="5"/>`;
    low+=`<ellipse cx="-90" cy="${f1(1120+sw*10)}" rx="${f1(64+sw*6)}" ry="22" fill="#231a15"/><ellipse cx="90" cy="${f1(1120-sw*10)}" rx="${f1(64-sw*6)}" ry="22" fill="#231a15"/>`;
  } else {
    low+=`<ellipse cx="-70" cy="${f1(1128+sw*10)}" rx="${f1(50+sw*6)}" ry="18" fill="#3b2418"/><ellipse cx="70" cy="${f1(1128-sw*10)}" rx="${f1(50-sw*6)}" ry="18" fill="#3b2418"/>`;
    low+=`<path d="M-166,540 L166,540 L186,1112 Q0,1128 -186,1112Z" fill="url(#mundu)"/>`;
    low+=`<path d="M40,560 L66,1116" stroke="#c9a54a" stroke-width="7" opacity=".85"/><path d="M-186,1090 Q0,1106 186,1090" stroke="#c9a54a" stroke-width="9" fill="none" opacity=".85"/>`;
    low+=`<path d="M-100,600 L-118,1090 M-30,610 L-36,1100 M110,600 L126,1090" stroke="#000" stroke-opacity=".07" stroke-width="10"/>`;
  }
  g+=_wide(low,b);
  // upper arms sit BEHIND the torso; sleeves and forearms are drawn over it later
  const bx=(b-1)*150;
  const SL=[-150*b,196], EL=[-180+sw*3-bx,404], WL=[-168+sw*20-bx,588];
  // right arm: across to the umbrella grip (default), or o.handR=[x,y] (free hand, e.g. a walking stick)
  const hang=o.hang&&!o.umb&&!o.handR;                  // o.hang: right arm rests at the side like the left
  const SR=[150*b,196], WR=o.handR||(hang?[168-sw*20+bx,588]:MAN_GRIP), ER=o.handR?elbowFor(SR,WR,200,185,1):hang?[180-sw*3+bx,404]:[206+bx,388];
  g+=limb(SL,EL,50*lw,44*lw,sk)+limb(SR,ER,50*lw,44*lw,sk);
  // torso
  let tor='';
  tor+=`<clipPath id="${cp}"><path d="${shirtD}"/></clipPath>`;
  tor+=`<path d="${shirtD}" fill="${sh}" stroke="${shd}" stroke-width="3"/>`;
  tor+=`<g clip-path="url(#${cp})">`;
  if(o.check){for(let x=-180;x<200;x+=46)tor+=`<rect x="${x}" y="120" width="16" height="470" fill="${o.check}" opacity=".35"/>`;for(let y=140;y<590;y+=46)tor+=`<rect x="-190" y="${y}" width="380" height="16" fill="${o.check}" opacity=".3"/>`}
  tor+=`<rect x="-180" y="120" width="360" height="470" fill="url(#shadeX)"/>`;
  tor+=`<path d="M-60,300 Q-40,420 -64,540 M50,320 Q66,430 44,548 M-120,250 Q-110,330 -126,420" stroke="${shd}" stroke-opacity=".45" stroke-width="4" fill="none"/>`;
  if(o.wet){const wv=o.wet;tor+=`<ellipse cx="-150" cy="215" rx="${f1(45+110*wv)}" ry="${f1(50+190*wv)}" fill="#1d3550" opacity="${f1(.2+.4*wv)}" filter="url(#b8)"/>`;
    const r=mul(5);for(let i=0;i<Math.floor(22*wv);i++){tor+=`<circle cx="${f1(-170+r()*100)}" cy="${f1(175+r()*220*wv)}" r="${f1(3+r()*4)}" fill="#dfe9f0" opacity=".8"/>`}}
  tor+=`</g>`;
  // buttons + collar
  tor+=`<path d="M0,190 L0,566" stroke="#000" stroke-opacity=".12" stroke-width="3"/>${[240,320,400,480].map(y=>`<circle cx="7" cy="${y}" r="5" fill="#eee" opacity=".8"/>`).join('')}`;
  tor+=`<path d="M-22,140 L0,190 L22,140" fill="${skd}"/>`;
  tor+=`<path d="M-58,128 L-22,196 L-4,150Z M58,128 L22,196 L4,150Z" fill="${sh}" stroke="${shd}" stroke-width="3" stroke-linejoin="round"/>`;
  g+=_wide(tor,b);
  // left arm (viewer left), hanging and swinging; the sleeve sits over the upper arm
  g+=limb(EL,WL,44*lw,36*lw,sk);
  g+=sleeve(SL,EL,{w:50*lw,len:150,col:sh,dark:shd,wet:o.wet||0,top:[-150*b,158],pit:[-171*b,300]});
  g+=handHang(WL,Math.atan2(WL[1]-EL[1],WL[0]-EL[0])*180/Math.PI,sk);
  // right arm: upper arm + sleeve, then forearm across to the umbrella grip
  g+=sleeve(SR,ER,{w:50*lw,len:140,col:sh,dark:shd,top:[150*b,158],pit:[171*b,290]});
  g+=limb(ER,o.handR||hang?WR:[WR[0]+20,WR[1]+6],44*lw,(hang?36:38)*lw,sk);
  if(hang) g+=handHang(WR,Math.atan2(WR[1]-ER[1],WR[0]-ER[0])*180/Math.PI,sk);
  if(o.holdR) g+=o.holdR;                                  // object held in the right hand
  if(o.handR) g+=gripHand(WR[0],WR[1],sk);
  if(o.umb&&!o.umbSkip){g+=umbrellaFront(Object.assign({x:WR[0],y:WR[1]},o.umb));g+=gripHand(WR[0],WR[1],sk);}
  // head
  g+=_headFor(o,ht);
  return `<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(g,ht,1128)}</g>`;
}
// child in school uniform. origin head centre
function kid(o){
  const tone=_skinOf(o), sk=tone?tone.base:'#a8714b', skd=tone?tone.shade:'#8a5839', sh=o.shirt||'#f1f1ee', shd=o.shirtD||'#c9c9c4';
  const b=o.build??1, ht=o.height??1, lw=b===1?1:Math.sqrt(b);
  let g='', cp=uid('ks');
  const lp=o.legPhase||0, l1=Math.sin(lp)*14, l2=-Math.sin(lp)*14;
  g+=`<ellipse cx="0" cy="792" rx="130" ry="24" fill="#1d140d" opacity=".35" filter="url(#b8)"/>`;
  // legs
  g+=limb([-38*b,560],[-40*b,748+l1],40*lw,34*lw,sk)+limb([38*b,560],[40*b,748+l2],40*lw,34*lw,sk);
  let low='';
  low+=`<rect x="-58" y="${712+l1}" width="38" height="34" rx="4" fill="#f2f2f2"/><rect x="20" y="${712+l2}" width="38" height="34" rx="4" fill="#f2f2f2"/>`;
  low+=`<path d="M-62,${748+l1} q-8,24 22,26 l38,0 q8,-16 -4,-26Z" fill="#131014"/><path d="M62,${748+l2} q8,24 -22,26 l-38,0 q-8,-16 4,-26Z" fill="#131014"/>`;
  // bag behind (only its top shows between the shoulders)
  low+=`<rect x="-92" y="122" width="184" height="290" rx="40" fill="url(#bagG)"/>`;
  // shorts
  low+=`<path d="M-106,420 L106,420 L114,600 L8,600 L0,520 L-8,600 L-114,600Z" fill="${o.shorts||'#2c3c6b'}"/><path d="M-106,436 L106,436" stroke="#000" stroke-opacity=".2" stroke-width="4"/>`;
  g+=_wide(low,b);
  // shirt
  const shirtD=`M-42,118 C-70,126 -92,130 -104,142 C-118,156 -120,172 -118,196 L-110,446 Q0,458 110,446 L118,196 C120,172 118,156 104,142 C92,130 70,126 42,118Z`;
  g+=`<path d="M-30,60 L-30,130 L30,130 L30,60Z" fill="${skd}"/><ellipse cx="0" cy="92" rx="30" ry="14" fill="#000" opacity=".14"/>`;
  const KA=[-1,1].map(sgn=>({sgn,S:[sgn*100*b,166],E:[sgn*120*b,292],W:[sgn*66*b,318]}));
  KA.forEach(a=>g+=limb(a.S,a.E,38*lw,34*lw,sk));
  let tor='';
  tor+=`<clipPath id="${cp}"><path d="${shirtD}"/></clipPath>`;
  tor+=`<path d="${shirtD}" fill="${sh}" stroke="${shd}" stroke-width="3"/>`;
  tor+=`<g clip-path="url(#${cp})"><rect x="-130" y="110" width="260" height="350" fill="url(#shadeX)"/><path d="M-50,260 Q-40,340 -56,430 M48,270 Q58,350 44,436" stroke="${shd}" stroke-opacity=".6" stroke-width="3" fill="none"/></g>`;
  tor+=`<path d="M-42,118 L-14,170 L0,136Z M42,118 L14,170 L0,136Z" fill="${sh}" stroke="${shd}" stroke-width="3" stroke-linejoin="round"/>`;
  if(o.badge) tor+=`<rect x="34" y="210" width="40" height="30" rx="4" fill="${o.badge}"/>`;
  // straps
  tor+=`<path d="M-74,132 L-62,420 M74,132 L62,420" stroke="#5a1d17" stroke-width="22" stroke-linecap="round"/>`;
  g+=_wide(tor,b);
  // arms: upper arm + sleeve, forearm in to the strap, fist on the strap
  for(const {sgn,S,E,W} of KA){
    g+=sleeve(S,E,{w:38*lw,len:78,col:sh,dark:shd,top:[sgn*100*b,138],pit:[sgn*118*b,232]})+limb(E,[W[0]+sgn*12,W[1]],34*lw,30*lw,sk);
    g+=gripHand(W[0],W[1],sk,.72,sgn);
  }
  g+=`<g transform="scale(.94)">${_headFor(Object.assign({kid:1},o),ht)}</g>`;
  return `<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(g,ht,792)}</g>`;
}

// ---- two-bone arm: shoulder S to wrist W; elbow bends outward (side = -1 left, +1 right) ----
function elbowFor(S,Wr,l1,l2,side){
  const dx=Wr[0]-S[0], dy=Wr[1]-S[1], d=Math.min(Math.hypot(dx,dy), l1+l2-1), a=Math.atan2(dy,dx);
  const c=Math.acos(clamp((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));
  // choose the bend that pushes the elbow away from the body
  const e1=[S[0]+l1*Math.cos(a+c),S[1]+l1*Math.sin(a+c)], e2=[S[0]+l1*Math.cos(a-c),S[1]+l1*Math.sin(a-c)];
  return (e1[0]-S[0])*side>(e2[0]-S[0])*side?e1:e2;
}
function bangles(W,E,{cols=['#d9a93a','#2f8a57','#d9a93a'],w=34}={}){
  const d=nrm(V(E,W)), ang=Math.atan2(d[1],d[0])*180/Math.PI; let g='';
  const k=w/34;
  cols.forEach((c,i)=>{const p=[W[0]-d[0]*(26+i*9)*k,W[1]-d[1]*(26+i*9)*k];
    g+=`<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(5*k)}" ry="${f1(w/2+4*k)}" transform="rotate(${f1(ang)} ${f1(p[0])} ${f1(p[1])})" fill="none" stroke="${c}" stroke-width="${f1(5*k)}"/>`});
  return g;
}
// woman (Amma) in blouse + saree. origin = head centre.
// o.hands = {L:[x,y], R:[x,y]} wrist targets (local coords); o.handAng = {L,R} finger direction in degrees.
function woman(o){
  const tone=_skinOf(o), sk=tone?tone.base:'#97603f', skd=tone?tone.shade:'#7f4f33', bl=o.blouse||'#8e2a36', bld=o.blouseD||'#6c1d28', sa=o.saree||'#e8d6b8', sad=o.sareeD||'#c9b28c';
  let g='', cp=uid('ws');
  const b=o.build??1, ht=o.height??1, lw=b===1?1:Math.sqrt(b);
  const SL=[-128*b,190], SR=[128*b,190];
  // hand targets stay where asked even when the body is made shorter/taller
  const hand=(p,d)=>p?(ht===1?p:[p[0]/ht,(p[1]-1128*(1-ht))/ht]):d;
  const WL=hand(o.hands&&o.hands.L,[-150*b,560]), WR=hand(o.hands&&o.hands.R,[150*b,560]);
  const EL=elbowFor(SL,WL,190,175,-1), ER=elbowFor(SR,WR,190,175,1);
  // lower: saree skirt (hidden behind counters in most shots)
  if(!o.noLower) g+=_wide(`<path d="M-150,540 L150,540 L176,1110 Q0,1126 -176,1110Z" fill="${sa}"/><path d="M-40,560 L-60,1110 M0,560 L0,1116 M40,560 L58,1110" stroke="${sad}" stroke-width="4" opacity=".8"/>`,b);
  // upper arms behind the torso
  g+=limb(SL,EL,44*lw,40*lw,sk)+limb(SR,ER,44*lw,40*lw,sk);
  // neck + blouse
  const tD=`M-50,124 C-86,134 -112,140 -130,154 C-148,168 -150,190 -148,220 L-142,560 Q0,574 142,560 L148,220 C150,190 148,168 130,154 C112,140 86,134 50,124Z`;
  g+=`<path d="M-28,60 L-28,150 L28,150 L28,60Z" fill="${skd}"/><ellipse cx="0" cy="92" rx="32" ry="15" fill="#000" opacity=".14"/>`;
  let tor='';
  tor+=`<clipPath id="${cp}"><path d="${tD}"/></clipPath><path d="${tD}" fill="${bl}"/>`;
  tor+=`<g clip-path="url(#${cp})"><path d="M-46,124 Q0,190 46,124 L46,110 L-46,110Z" fill="${skd}"/><rect x="-160" y="110" width="320" height="470" fill="url(#shadeX)"/>`;
  // pallu: saree band from her left shoulder (viewer right) across to the waist
  tor+=`<path d="M40,118 L150,150 L150,250 L-40,580 L-150,580 L-150,520Z" fill="${sa}"/>`;
  tor+=`<path d="M70,150 L-110,560 M105,170 L-70,575 M135,200 L-30,580" stroke="${sad}" stroke-width="4" opacity=".85"/>`;
  tor+=`<path d="M40,118 L-150,520" stroke="#c4973c" stroke-width="7" opacity=".9"/></g>`;
  // gold chain
  tor+=`<path d="M-34,128 Q0,196 34,128" fill="none" stroke="#e0b448" stroke-width="3"/>`;
  g+=_wide(tor,b);
  // sleeves (puffed blouse sleeves), forearms, hands, bangles
  g+=sleeve(SL,EL,{w:44*lw,len:105,col:bl,dark:bld,top:[-126*b,150]})+sleeve(SR,ER,{w:44*lw,len:105,col:bl,dark:bld,top:[126*b,150]});
  const ha=o.handAng||{}; let hs='';
  for(const [E,Wr,a] of [[EL,WL,ha.L],[ER,WR,ha.R]]){
    hs+=limb(E,Wr,40*lw,32*lw,sk)+bangles(Wr,E);
    hs+=handHang(Wr,a??Math.atan2(Wr[1]-E[1],Wr[0]-E[0])*180/Math.PI,sk,.95);
  }
  g+=_headFor(Object.assign({woman:1},o),ht);
  // o.part: 'all' (default) | 'body' (no forearms/hands) | 'hands' (only forearms/hands, to draw over a counter)
  const out=o.part==='body'?g:o.part==='hands'?hs:g.replace('<!--HANDS-->','')+hs;
  return `<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(out,ht,1128)}</g>`;
}
// top-down forearm + hand reaching in from outside the frame. W = wrist, ang = finger direction (deg)
function handTop(W,ang,{len=700,col,s=1,bangle=true,w=120,skin,skinD}={}){
  if(!col){const tone=_skinOf({skin,skinD});col=tone?tone.base:'#97603f';}
  const a=ang*Math.PI/180, E=[W[0]-Math.cos(a)*len,W[1]-Math.sin(a)*len];
  const sx=Math.cos(a), sy=Math.sin(a); let g=`<path d="M${f1(E[0]+30)},${f1(E[1]+50)} L${f1(W[0]+sx*120+30)},${f1(W[1]+sy*120+50)}" stroke="#000" stroke-width="${w*1.1}" stroke-linecap="round" opacity=".2" filter="url(#b14)"/>`;
  g+=limb(E,W,w*1.1,w*.85,col);
  if(bangle) g+=bangles(W,E,{w:w*.85});
  g+=handHang(W,ang,col,s*w/34);
  return g;
}

// ================= v2 presets =================
// Assigned to window.* (not declared) so an older story.js with its own `const girl = …` still loads.

// schoolgirl: pinafore, two braids with ribbons. origin head centre, feet at y≈792 (same as kid)
window.girl=function(o){
  const tone=_skinOf(o), sk=tone?tone.base:'#a8714b', skd=tone?tone.shade:'#8a5839';
  const sh=o.shirt||'#f4f2ec', shd=o.shirtD||'#cbc8bf', pf=o.pinafore||'#2f5d62', pfd=o.pinaforeD||'#21454a', rb=o.ribbon||'#b3202a';
  const b=o.build??1, ht=o.height??1, lw=b===1?1:Math.sqrt(b), lp=o.legPhase||0, l1=Math.sin(lp)*14, l2=-l1, cp=uid('gs');
  let g=`<ellipse cx="0" cy="792" rx="130" ry="24" fill="#1d140d" opacity=".35" filter="url(#b8)"/>`;
  g+=limb([-38*b,560],[-40*b,748+l1],36*lw,30*lw,sk)+limb([38*b,560],[40*b,748+l2],36*lw,30*lw,sk);
  g+=_wide(`<rect x="-57" y="${f1(700+l1)}" width="34" height="50" rx="5" fill="#f2f2f2"/><rect x="23" y="${f1(700+l2)}" width="34" height="50" rx="5" fill="#f2f2f2"/><path d="M-62,${f1(748+l1)} q-8,24 22,26 l34,0 q8,-16 -4,-26Z M62,${f1(748+l2)} q8,24 -22,26 l-34,0 q-8,-16 4,-26Z" fill="#131014"/>`,b);
  g+=`<path d="M-28,60 L-28,140 L28,140 L28,60Z" fill="${skd}"/><ellipse cx="0" cy="92" rx="28" ry="13" fill="#000" opacity=".14"/>`;
  const A=[-1,1].map(m=>({m,S:[m*94*b,170],E:[m*(122*b+8),300],W:[m*(128*b+8),430]}));
  A.forEach(a=>g+=limb(a.S,a.E,36*lw,32*lw,sk));
  const blouse=`M-40,120 C-68,128 -90,134 -100,146 C-112,160 -114,176 -112,198 L-100,400 L100,400 L112,198 C114,176 112,160 100,146 C90,134 68,128 40,120Z`;
  let t=`<path d="${blouse}" fill="${sh}" stroke="${shd}" stroke-width="3"/><path d="M-40,120 L-12,168 L0,136Z M40,120 L12,168 L0,136Z" fill="${sh}" stroke="${shd}" stroke-width="3" stroke-linejoin="round"/>`;
  const skirt=`M-84,190 L-44,190 L-30,262 L30,262 L44,190 L84,190 L88,380 L148,610 Q0,636 -148,610 L-88,380Z`;
  t+=`<clipPath id="${cp}"><path d="${skirt}"/></clipPath><path d="${skirt}" fill="${pf}"/><g clip-path="url(#${cp})"><rect x="-150" y="180" width="300" height="460" fill="url(#shadeX)"/><path d="M-42,420 L-84,630 M0,420 L0,640 M42,420 L84,630" stroke="${pfd}" stroke-width="6" fill="none"/></g>`;
  t+=`<rect x="-90" y="382" width="180" height="24" rx="6" fill="${pfd}"/>`;
  g+=_wide(t,b);
  for(const {m,S,E,W} of A){
    g+=sleeve(S,E,{w:36*lw,len:74,col:sh,dark:shd,top:[m*94*b,142],pit:[m*108*b,228]})+limb(E,W,32*lw,27*lw,sk)+handHang(W,90-m*6,sk,.72);
  }
  let braids='';
  for(const m of [-1,1]){
    for(let i=0;i<7;i++){const x=m*(74+i*4+(i>3?(i-3)*2:0)), y=14+i*31, r=21-i*1.6;
      braids+=`<ellipse cx="${x}" cy="${y}" rx="${f1(r*.82)}" ry="${f1(r*1.15)}" fill="url(#hairG)" transform="rotate(${m*(i%2?22:-22)} ${x} ${y})"/>`}
    const x=m*104,y=228;
    braids+=`<path d="M${x},${y} l-26,-12 q-4,14 2,24Z M${x},${y} l26,-12 q4,14 -2,24Z" fill="${rb}"/><circle cx="${x}" cy="${y}" r="8" fill="${rb}"/><path d="M${x-7},${y+8} q7,26 0,30 q14,-4 14,-30Z" fill="url(#hairG)"/>`;
  }
  g+=braids;
  g+=`<g transform="scale(.94)">${_headFor(Object.assign({kid:1,hairStyle:'girl'},o),ht)}</g>`;
  return `<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(g,ht,792)}</g>`;
};

// young adult. o.gender 'woman'(default)|'man'; o.outfit 'kurta'|'casual' (tee + jeans). feet at y≈1128
// o.top/o.topD colour, o.pant, o.dupatta (colour, kurta), o.hands={L,R}, o.handAng={L,R}, o.part 'all'|'body'|'hands'
window.youth=function(o){
  const wm=(o.gender||'woman')==='woman', fit=o.outfit||(wm?'kurta':'casual'), kurta=fit==='kurta';
  const tone=_skinOf(o), sk=tone?tone.base:(wm?'#97603f':'#9c6643'), skd=tone?tone.shade:(wm?'#7f4f33':'#86563a');
  const top=o.top||(kurta?(wm?'#b4553f':'#e8e0cc'):(wm?'#d99a3d':'#3f6f78')), topD=o.topD||_hexMix(top,'#000000',.22);
  const pant=o.pant||(kurta?(wm?'#2f3b55':'#ece6d8'):'#36465f');
  const b=o.build??1, ht=o.height??1, lw=b===1?1:Math.sqrt(b), cp=uid('yt');
  const sx=(wm?116:142)*b, hem=kurta?(wm?800:740):560;
  const hand=(p,d)=>p?(ht===1?p:[p[0]/ht,(p[1]-1128*(1-ht))/ht]):d;
  const SL=[-sx,194], SR=[sx,194];
  const WL=hand(o.hands&&o.hands.L,[-sx-24,578]), WR=hand(o.hands&&o.hands.R,[sx+24,578]);
  const EL=elbowFor(SL,WL,205,190,-1), ER=elbowFor(SR,WR,205,190,1);
  let g=`<ellipse cx="0" cy="1134" rx="200" ry="30" fill="#1d140d" opacity=".35" filter="url(#b8)"/>`;
  if(wm) g+=`<path d="M-74,-40 C-112,40 -104,190 -120,300 Q-60,340 0,300 Q60,340 120,300 C104,190 112,40 74,-40Z" fill="url(#hairG)"/>`;
  if(!o.noLower){
    const leg=kurta&&wm?`M-106,540 L-86,940 L-72,1100 L-30,1100 L-8,640 L8,640 L30,1100 L72,1100 L86,940 L106,540Z`:`M-126,520 L-104,1104 L-30,1104 L-6,640 L6,640 L30,1104 L104,1104 L126,520Z`;
    g+=_wide(`<path d="${leg}" fill="${pant}"/><path d="M-66,660 L-66,1090 M66,660 L66,1090" stroke="#000" stroke-opacity=".12" stroke-width="5"/><ellipse cx="-60" cy="1118" rx="46" ry="19" fill="#2b1d17"/><ellipse cx="60" cy="1118" rx="46" ry="19" fill="#2b1d17"/>`,b);
  }
  g+=limb(SL,EL,(wm?42:48)*lw,(wm?36:42)*lw,sk)+limb(SR,ER,(wm?42:48)*lw,(wm?36:42)*lw,sk);
  g+=`<path d="M-28,60 L-28,150 L28,150 L28,60Z" fill="${skd}"/><ellipse cx="0" cy="94" rx="30" ry="14" fill="#000" opacity=".14"/>`;
  const sw=wm?128:154, ww=wm?(kurta?108:100):128, hw=kurta?(wm?158:146):ww+10;
  const tD=`M-46,126 C-80,136 -${sw-24},142 -${sw-8},156 C-${sw+8},172 -${sw+8},196 -${sw+4},222 L-${ww},440 L-${hw},${hem} Q0,${hem+18} ${hw},${hem} L${ww},440 L${sw+4},222 C${sw+8},196 ${sw+8},172 ${sw-8},156 C${sw-24},142 80,136 46,126Z`;
  let t=`<clipPath id="${cp}"><path d="${tD}"/></clipPath><path d="${tD}" fill="${top}" stroke="${topD}" stroke-width="3"/><g clip-path="url(#${cp})"><rect x="-170" y="110" width="340" height="720" fill="url(#shadeX)"/><path d="M-70,300 Q-50,400 -66,520 M64,310 Q80,420 58,530" stroke="${topD}" stroke-width="4" fill="none" opacity=".5"/></g>`;
  t+=kurta?`<path d="M-30,126 Q0,172 30,126Z" fill="${skd}"/><path d="M-32,128 Q0,180 32,128 M0,154 L0,300" fill="none" stroke="#d9b45a" stroke-width="5"/>`
          :`<path d="M-36,126 Q0,170 36,126Z" fill="${skd}"/><path d="M-38,126 Q0,176 38,126" fill="none" stroke="${topD}" stroke-width="10"/>`;
  if(o.dupatta) t+=`<path d="M-104,148 Q-60,150 -52,170 L-70,720 L-124,700 L-108,300Z M104,148 Q60,150 52,170 L70,720 L124,700 L108,300Z" fill="${o.dupatta}" opacity=".96"/>`;
  g+=_wide(t,b);
  const sl=kurta?150:100;
  g+=sleeve(SL,EL,{w:(wm?42:48)*lw,len:sl,col:top,dark:topD,top:[-sx+2,152]})+sleeve(SR,ER,{w:(wm?42:48)*lw,len:sl,col:top,dark:topD,top:[sx-2,152]});
  const ha=o.handAng||{}; let hs='';
  for(const [E,W,a] of [[EL,WL,ha.L],[ER,WR,ha.R]]){
    hs+=limb(E,W,(wm?36:42)*lw,(wm?30:34)*lw,sk)+(wm&&kurta?bangles(W,E,{w:32}):'')+handHang(W,a??Math.atan2(W[1]-E[1],W[0]-E[0])*180/Math.PI,sk,wm?.9:1);
  }
  g+=_headFor(Object.assign(wm?{woman:1,hairStyle:'long'}:{},o),ht);
  const out=o.part==='body'?g:o.part==='hands'?hs:g+hs;
  return `<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(out,ht,1128)}</g>`;
};

// Ammoomma / Appooppan. o.gender 'woman'(default)|'man'; o.stick (walking stick in the right hand);
// o.stoop 0..1 (default .7). Passes other options to woman()/man().
window.elder=function(o){
  const wm=(o.gender||'woman')==='woman', st=o.stoop??.7;
  const a=Object.assign({grey:1,hairCol:'#b9b2a8',height:.95,smile:.3},o,{headDY:(o.headDY||0)+26*st,headTilt:(o.headTilt||0)+5*st});
  const G=wm?[206,560]:[212,548], fy=1128, h=a.height;
  const stick=`<path d="M${G[0]},${G[1]-6} L${G[0]+34},${fy-4}" stroke="#4a2c18" stroke-width="20" stroke-linecap="round"/><path d="M${G[0]},${G[1]-6} L${G[0]+34},${fy-4}" stroke="url(#woodG)" stroke-width="13" stroke-linecap="round"/><path d="M${G[0]},${G[1]} q-4,-42 -40,-28" fill="none" stroke="url(#woodG)" stroke-width="15" stroke-linecap="round"/>`;
  if(!o.stick) return wm?woman(a):man(Object.assign({hang:true},a,{umb:null}));
  if(!wm) return man(Object.assign(a,{umb:null,handR:G,holdR:stick}));
  // woman(): body, then stick, then hands on top. hands.R is given in un-scaled coords so it meets the stick.
  const hands=Object.assign({},a.hands,{R:[G[0]*h,fy*(1-h)+G[1]*h]}), A=Object.assign(a,{hands,handAng:Object.assign({R:100},a.handAng)});
  if(o.part==='body') return woman(A);
  const wrap=s=>`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(s,h,fy)}</g>`;
  if(o.part==='hands') return wrap(stick)+woman(A);
  return woman(Object.assign({},A,{part:'body'}))+wrap(stick)+woman(Object.assign({},A,{part:'hands'}));
};

// ================= v2.1 extended Kerala cast (9 new characters) =================
function _wrapCast(o, inner){
  const ht=o.height??1;
  return `<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(inner,ht,1128)}</g>`;
}

// 1. Tea-shop Chettan: white sleeveless banyan, teal checked lungi, shoulder thorthu, optional chaya glass
window.teaShopChettan=function(o){
  const sw=o.swing||0, b=o.build??1, ht=o.height??1, lw=b===1?1:Math.sqrt(b);
  const tone=_skinOf(o), sk=tone?tone.base:'#97603f', skd=tone?tone.shade:'#7a4a30';
  const showProp=(o.prop!==false)&&!o.hang;
  let g=`<ellipse cx="0" cy="1136" rx="220" ry="34" fill="#1d140d" opacity=".35" filter="url(#b8)"/>`, cp=uid('tc');
  // neck
  g+=`<path d="M-30,60 L-30,150 L30,150 L30,60Z" fill="${skd}"/><ellipse cx="0" cy="96" rx="34" ry="16" fill="#000" opacity=".14"/>`;
  // checked lungi + barefoot
  const lcol=o.lungi||'#255c73';
  let low=`<ellipse cx="-70" cy="${f1(1128+sw*10)}" rx="50" ry="18" fill="${skd}"/><ellipse cx="70" cy="${f1(1128-sw*10)}" rx="50" ry="18" fill="${skd}"/>`;
  low+=`<clipPath id="${cp}l"><path d="M-166,540 L166,540 L182,1110 Q0,1124 -182,1110Z"/></clipPath>`;
  low+=`<path d="M-166,540 L166,540 L182,1110 Q0,1124 -182,1110Z" fill="${lcol}"/>`;
  low+=`<g clip-path="url(#${cp}l)">`;
  for(let x=-180;x<=180;x+=44) low+=`<line x1="${x}" y1="540" x2="${x}" y2="1120" stroke="#b9d6e0" stroke-width="5" opacity=".7"/>`;
  for(let y=565;y<=1110;y+=52) low+=`<line x1="-190" y1="${y}" x2="190" y2="${y}" stroke="#b9d6e0" stroke-width="5" opacity=".7"/>`;
  low+=`<rect x="-190" y="540" width="380" height="590" fill="url(#shadeX)"/></g>`;
  g+=_wide(low,b);
  // arms
  const bx=(b-1)*150;
  const SL=[-148*b,200], EL=[-180+sw*3-bx,404], WL=[-168+sw*20-bx,588];
  const SR=[148*b,200], WR=o.handR||(showProp?[138+bx,415]:[168-sw*20+bx,588]);
  const ER=o.handR||showProp?elbowFor(SR,WR,200,185,1):[180-sw*3+bx,404];
  g+=limb(SL,EL,48*lw,42*lw,sk)+limb(SR,ER,48*lw,42*lw,sk);
  // white sleeveless banyan
  const vestD=`M-54,128 C-98,136 -136,154 -148,184 C-134,244 -138,296 -156,312 L-164,556 Q0,574 164,556 L156,312 C138,296 134,244 148,184 C136,154 98,136 54,128 C38,176 -38,176 -54,128Z`;
  let tor=`<path d="${vestD}" fill="#eceae6" stroke="#c9c4bc" stroke-width="3"/>`;
  tor+=`<path d="M-54,128 C-38,176 38,176 54,128" fill="none" stroke="#c4bfb6" stroke-width="4"/>`;
  // shoulder thorthu with red stripes
  tor+=`<path d="M62,130 L122,148 L128,452 L66,452 Z" fill="#f7f4ee" stroke="#d1cbc0" stroke-width="2.5"/>`;
  tor+=`<line x1="66" y1="418" x2="128" y2="418" stroke="#c9362e" stroke-width="5"/><line x1="66" y1="430" x2="128" y2="430" stroke="#c9362e" stroke-width="4"/>`;
  g+=_wide(tor,b);
  // forearms + hands
  g+=limb(EL,WL,42*lw,35*lw,sk)+handHang(WL,Math.atan2(WL[1]-EL[1],WL[0]-EL[0])*180/Math.PI,sk);
  g+=limb(ER,WR,42*lw,35*lw,sk);
  if(showProp){
    // glass of chaya
    g+=`<g transform="translate(${f1(WR[0]-10)},${f1(WR[1]-12)})">
      <path d="M-24,-34 L-18,36 C-16,42 16,42 18,36 L24,-34 Z" fill="#c77a38" stroke="#e8e2d8" stroke-width="4"/>
      <ellipse cx="0" cy="-28" rx="22" ry="6" fill="#f2dec2"/>
    </g>`;
    g+=gripHand(WR[0],WR[1],sk);
  } else {
    g+=handHang(WR,Math.atan2(WR[1]-ER[1],WR[0]-ER[0])*180/Math.PI,sk);
  }
  g+=_headFor(Object.assign({mustache:true},o),ht);
  return _wrapCast(o,g);
};

// 2. Auto Driver: khaki shirt & trousers, beard, optional key ring
window.autoDriver=function(o){
  const showProp=(o.prop!==false)&&!o.hang;
  const keySvg=`<g transform="translate(155,490)" stroke="#e6eaef" stroke-width="5" fill="none">
    <circle cx="0" cy="0" r="20"/><line x1="0" y1="20" x2="0" y2="56"/><line x1="0" y1="42" x2="14" y2="42"/><line x1="0" y1="52" x2="11" y2="52"/>
  </g>`;
  return man(Object.assign({
    shirt:'#b09e6c', shirtD:'#8a794c', lower:'trousers', pant:'#968456',
    beard:true, mustache:true, umb:null,
    hang:!showProp,
    handR:showProp?[160,468]:undefined,
    holdR:showProp?keySvg:undefined,
  }, o));
};

// 3. Police Constable: khaki Kerala police uniform, shoulder epaulettes, pockets, belt + gold buckle, cap
window.policeConstable=function(o){
  const ht=o.height??1, b=o.build??1;
  const base=Object.assign({
    shirt:'#a8986c', shirtD:'#82744e', lower:'trousers', pant:'#8c7d55',
    mustache:true, umb:null, hang:true
  }, o);
  const m=man(base);
  // overlay police details (epaulettes, chest pockets, black belt with gold buckle, khaki cap)
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(
    _wide(`
      <path d="M-148,158 L-88,138 L-82,158 L-142,178Z M148,158 L88,138 L82,158 L142,178Z" fill="#3b3228"/>
      <rect x="-112" y="246" width="66" height="58" rx="6" fill="#9c8d62" stroke="#6e6140" stroke-width="3"/>
      <path d="M-112,262 L-79,274 L-46,262" fill="none" stroke="#6e6140" stroke-width="3"/>
      <rect x="46" y="246" width="66" height="58" rx="6" fill="#9c8d62" stroke="#6e6140" stroke-width="3"/>
      <path d="M46,262 L79,274 L112,262" fill="none" stroke="#6e6140" stroke-width="3"/>
      <rect x="-166" y="518" width="332" height="32" rx="4" fill="#1e1d1b"/>
      <rect x="-28" y="512" width="56" height="44" rx="6" fill="#d4a638" stroke="#8a681c" stroke-width="3"/>
    `, b) +
    `<g transform="rotate(${o.headTilt||0}) translate(0,${o.headDY||0})">
      <path d="M-84,-68 C-86,-132 86,-132 84,-68 Z" fill="#9e8f64" stroke="#6e6140" stroke-width="3"/>
      <path d="M-92,-68 Q0,-46 92,-68 Q0,-56 -92,-68 Z" fill="#3b3228"/>
      <rect x="-84" y="-82" width="168" height="14" fill="#4f4334"/>
      <circle cx="0" cy="-102" r="13" fill="#d4a638" stroke="#8a681c" stroke-width="2.5"/>
    </g>`
  , ht, 1128)}</g>`;
  return m + extra;
};

// 4. School Teacher: cotton saree, glasses, optional teal textbook
window.schoolTeacher=function(o){
  const showProp=(o.prop!==false)&&!o.hang;
  const ht=o.height??1;
  const base=Object.assign({
    blouse:'#693d7d', blouseD:'#4a285a', saree:'#e6b3c6', sareeD:'#c48da2',
    glasses:true,
    hands:showProp?{L:[-68,425], R:[90,418]}:o.hands
  }, o);
  const w=woman(base);
  if(!showProp) return w;
  const book=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(
    `<g transform="translate(-8,388) rotate(-8)">
      <rect x="-78" y="-92" width="156" height="184" rx="10" fill="#2c7b96" stroke="#1b5468" stroke-width="4"/>
      <rect x="-56" y="-66" width="112" height="24" rx="4" fill="#f2efe9"/>
      <line x1="-68" y1="-92" x2="-68" y2="92" stroke="#1b5468" stroke-width="4"/>
    </g>`, ht, 1128)}</g>`;
  return w + book;
};

// 5. Nurse: white uniform + skirt, nurse cap with red cross, stethoscope
window.nurse=function(o){
  const ht=o.height??1, b=o.build??1;
  const base=Object.assign({
    blouse:'#f5f6f8', blouseD:'#d4d8de', saree:'#f5f6f8', sareeD:'#d4d8de'
  }, o);
  const w=woman(base);
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(
    _wide(`
      <path d="M-54,148 C-76,264 -54,368 0,368 C54,368 76,264 54,148" fill="none" stroke="#2a2f36" stroke-width="10" stroke-linecap="round"/>
      <line x1="0" y1="368" x2="0" y2="416" stroke="#2a2f36" stroke-width="9"/>
      <circle cx="0" cy="432" r="22" fill="#cfd6de" stroke="#2a2f36" stroke-width="7"/>
    `, b) +
    `<g transform="rotate(${o.headTilt||0}) translate(0,${o.headDY||0})">
      <path d="M-58,-96 L-44,-146 L44,-146 L58,-96 Z" fill="#ffffff" stroke="#cfd5dc" stroke-width="3"/>
      <rect x="-7" y="-136" width="14" height="32" rx="2" fill="#cc2929"/>
      <rect x="-16" y="-127" width="32" height="14" rx="2" fill="#cc2929"/>
    </g>`
  , ht, 1128)}</g>`;
  return w + extra;
};

// 6. Fisherman: sleeveless light vest, folded royal-blue lungi, red headcloth, optional fishing net
window.fisherman=function(o){
  const sw=o.swing||0, b=o.build??1, ht=o.height??1, lw=b===1?1:Math.sqrt(b);
  const tone=_skinOf(o), sk=tone?tone.base:'#8c5636', skd=tone?tone.shade:'#6e4026';
  const showProp=(o.prop!==false)&&!o.hang;
  let g=`<ellipse cx="0" cy="1136" rx="210" ry="32" fill="#1d140d" opacity=".35" filter="url(#b8)"/>`;
  g+=`<path d="M-30,60 L-30,150 L30,150 L30,60Z" fill="${skd}"/><ellipse cx="0" cy="96" rx="34" ry="16" fill="#000" opacity=".14"/>`;
  // bare lower legs + folded blue lungi
  let low=`<rect x="-106" y="830" width="54" height="270" rx="22" fill="${sk}"/><rect x="52" y="830" width="54" height="270" rx="22" fill="${sk}"/>`;
  low+=`<ellipse cx="-78" cy="${f1(1118+sw*8)}" rx="46" ry="17" fill="${skd}"/><ellipse cx="78" cy="${f1(1118-sw*8)}" rx="46" ry="17" fill="${skd}"/>`;
  low+=`<path d="M-164,540 L164,540 L176,860 Q0,874 -176,860Z" fill="#2c4e8a" stroke="#1e3866" stroke-width="3"/>`;
  low+=`<path d="M-174,832 Q0,844 174,832" fill="none" stroke="#85a7db" stroke-width="7"/>`;
  g+=_wide(low,b);
  const bx=(b-1)*150;
  const SL=[-148*b,200], WL=showProp?[-172-bx,540]:[-168+sw*20-bx,588], EL=[-180+sw*3-bx,404];
  const SR=[148*b,200], WR=[168-sw*20+bx,588], ER=[180-sw*3+bx,404];
  g+=limb(SL,EL,48*lw,42*lw,sk)+limb(SR,ER,48*lw,42*lw,sk);
  const vestD=`M-54,128 C-98,136 -136,154 -148,184 C-134,244 -138,296 -156,312 L-164,556 Q0,574 164,556 L156,312 C138,296 134,244 148,184 C136,154 98,136 54,128 C38,176 -38,176 -54,128Z`;
  g+=_wide(`<path d="${vestD}" fill="#c8c5bc" stroke="#a6a297" stroke-width="3"/>`,b);
  if(showProp){
    // woven fishing net hanging from left hand
    g+=`<g transform="translate(${f1(WL[0]-10)},${f1(WL[1])})" stroke="#e8e2d5" stroke-width="3" fill="none" opacity=".88">
      <path d="M0,0 C-90,110 -125,250 -105,360 Q-10,390 85,355 C70,245 45,110 0,0Z" fill="rgba(232,226,213,0.10)"/>
      <path d="M0,0 L-62,366 M0,0 L-18,374 M0,0 L28,370 M0,0 L64,358"/>
      <path d="M-42,100 Q0,114 32,100 M-76,195 Q-10,214 54,195 M-98,290 Q-10,312 74,288"/>
    </g>`;
  }
  g+=limb(EL,WL,42*lw,35*lw,sk)+(showProp?gripHand(WL[0],WL[1],sk,1,-1):handHang(WL,Math.atan2(WL[1]-EL[1],WL[0]-EL[0])*180/Math.PI,sk));
  g+=limb(ER,WR,42*lw,35*lw,sk)+handHang(WR,Math.atan2(WR[1]-ER[1],WR[0]-ER[0])*180/Math.PI,sk);
  g+=_headFor(Object.assign({beard:true, mustache:true, skin:o.skin||'deep'},o),ht);
  // red knotted headcloth
  g+=`<g transform="rotate(${o.headTilt||0}) translate(0,${o.headDY||0})">
    <path d="M-84,-54 Q0,-86 84,-54 L80,-80 Q0,-108 -80,-80 Z" fill="#c9382e" stroke="#8f221b" stroke-width="2.5"/>
    <path d="M74,-68 L112,-50 L102,-32 L68,-54 Z" fill="#c9382e"/>
  </g>`;
  return _wrapCast(o,g);
};

// 7. Farmer: green shirt, white thalekettu headwrap, thorthu, folded brown lungi, optional spade
window.farmer=function(o){
  const sw=o.swing||0, b=o.build??1, ht=o.height??1, lw=b===1?1:Math.sqrt(b);
  const tone=_skinOf(o), sk=tone?tone.base:'#8c5636', skd=tone?tone.shade:'#6e4026';
  const showProp=(o.prop!==false)&&!o.hang;
  let g=`<ellipse cx="0" cy="1136" rx="220" ry="32" fill="#1d140d" opacity=".35" filter="url(#b8)"/>`;
  g+=`<path d="M-30,60 L-30,150 L30,150 L30,60Z" fill="${skd}"/><ellipse cx="0" cy="96" rx="34" ry="16" fill="#000" opacity=".14"/>`;
  let low=`<rect x="-104" y="830" width="52" height="270" rx="20" fill="${sk}"/><rect x="52" y="830" width="52" height="270" rx="20" fill="${sk}"/>`;
  low+=`<ellipse cx="-78" cy="${f1(1118+sw*8)}" rx="46" ry="17" fill="${skd}"/><ellipse cx="78" cy="${f1(1118-sw*8)}" rx="46" ry="17" fill="${skd}"/>`;
  low+=`<path d="M-164,540 L164,540 L176,860 Q0,874 -176,860Z" fill="#8c583a" stroke="#663c24" stroke-width="3"/>`;
  low+=`<path d="M-174,834 Q0,846 174,834" fill="none" stroke="#d9c6b0" stroke-width="6"/>`;
  g+=_wide(low,b);
  const bx=(b-1)*150;
  const SL=[-150*b,196], EL=[-180+sw*3-bx,404], WL=[-168+sw*20-bx,588];
  const SR=[150*b,196], WR=o.handR||(showProp?[195+bx,458]:[168-sw*20+bx,588]);
  const ER=o.handR||showProp?elbowFor(SR,WR,200,185,1):[180-sw*3+bx,404];
  g+=limb(SL,EL,50*lw,44*lw,sk)+limb(SR,ER,50*lw,44*lw,sk);
  const sh='#5b8053', shd='#3f5c39';
  const shirtD=`M-58,128 C-100,140 -138,146 -156,162 C-174,178 -176,200 -174,232 L-166,560 Q0,580 166,560 L174,232 C176,200 174,178 156,162 C138,146 100,140 58,128Z`;
  let tor=`<path d="${shirtD}" fill="${sh}" stroke="${shd}" stroke-width="3"/>`;
  tor+=`<path d="M-58,128 L-22,196 L-4,150Z M58,128 L22,196 L4,150Z" fill="${sh}" stroke="${shd}" stroke-width="3"/>`;
  tor+=`<path d="M64,132 L124,148 L128,452 L68,452 Z" fill="#f7f4ee" stroke="#d1cbc0" stroke-width="2.5"/>`;
  tor+=`<line x1="68" y1="418" x2="128" y2="418" stroke="#c9362e" stroke-width="5"/><line x1="68" y1="430" x2="128" y2="430" stroke="#c9362e" stroke-width="4"/>`;
  g+=_wide(tor,b);
  g+=limb(EL,WL,44*lw,36*lw,sk)+sleeve(SL,EL,{w:50*lw,len:150,col:sh,dark:shd,top:[-150*b,158],pit:[-171*b,300]})+handHang(WL,Math.atan2(WL[1]-EL[1],WL[0]-EL[0])*180/Math.PI,sk);
  g+=sleeve(SR,ER,{w:50*lw,len:140,col:sh,dark:shd,top:[150*b,158],pit:[171*b,290]})+limb(ER,WR,44*lw,36*lw,sk);
  if(showProp){
    // spade standing at right hand
    g+=`<g transform="translate(${f1(WR[0]+4)},0)">
      <rect x="-10" y="420" width="20" height="695" rx="6" fill="#9c6b43" stroke="#664326" stroke-width="3"/>
      <path d="M-4,1045 L88,1045 L76,1122 L-4,1122 Z" fill="#9ba5b0" stroke="#5b6570" stroke-width="3"/>
    </g>`;
    g+=gripHand(WR[0],WR[1],sk);
  } else {
    g+=handHang(WR,Math.atan2(WR[1]-ER[1],WR[0]-ER[0])*180/Math.PI,sk);
  }
  g+=_headFor(Object.assign({mustache:true},o),ht);
  // white thalekettu headwrap
  g+=`<g transform="rotate(${o.headTilt||0}) translate(0,${o.headDY||0})">
    <path d="M-86,-56 C-92,-136 92,-136 86,-56 Q0,-76 -86,-56 Z" fill="#f2efe9" stroke="#cfc8bc" stroke-width="3"/>
    <path d="M-76,-84 Q0,-108 76,-84 M-64,-106 Q0,-124 64,-106" fill="none" stroke="#d4cdc0" stroke-width="4"/>
  </g>`;
  return _wrapCast(o,g);
};

// 8. Postman: olive-khaki uniform, red-trimmed cap, glasses, leather crossbody satchel, optional envelope
window.postman=function(o){
  const showProp=(o.prop!==false)&&!o.hang;
  const ht=o.height??1, b=o.build??1;
  const base=Object.assign({
    shirt:'#9d9972', shirtD:'#787454', lower:'trousers', pant:'#6b6948',
    glasses:true, mustache:true, umb:null,
    hang:!showProp,
    handR:showProp?[-54,436]:undefined
  }, o);
  const m=man(base);
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(
    _wide(`
      <line x1="-112" y1="154" x2="178" y2="542" stroke="#5e3b22" stroke-width="22" stroke-linecap="round"/>
      <rect x="132" y="516" width="124" height="106" rx="14" fill="#6b4428" stroke="#472b17" stroke-width="4"/>
      <path d="M132,542 L194,578 L256,542" fill="none" stroke="#472b17" stroke-width="4"/>
      <circle cx="194" cy="576" r="8" fill="#d4a638"/>
    `, b) +
    (showProp?`<g transform="translate(-54,434) rotate(-14)">
      <rect x="-64" y="-42" width="128" height="84" rx="6" fill="#f7f4ee" stroke="#c9c2b6" stroke-width="3"/>
      <path d="M-64,-42 L0,8 L64,-42" fill="none" stroke="#c9c2b6" stroke-width="3"/>
    </g>`:'') +
    `<g transform="rotate(${o.headTilt||0}) translate(0,${o.headDY||0})">
      <path d="M-84,-68 C-86,-132 86,-132 84,-68 Z" fill="#827e58" stroke="#5c593c" stroke-width="3"/>
      <rect x="-84" y="-82" width="168" height="14" fill="#c9362e"/>
      <circle cx="0" cy="-104" r="12" fill="#d4a638"/>
    </g>`
  , ht, 1128)}</g>`;
  return m + extra;
};

// 9. Lift Technician: yellow safety helmet, navy workwear, orange hi-vis harness straps, optional 415V multimeter
window.liftTechnician=function(o){
  const showProp=(o.prop!==false)&&!o.hang;
  const ht=o.height??1, b=o.build??1;
  const base=Object.assign({
    shirt:'#254a82', shirtD:'#18335e', lower:'trousers', pant:'#1d3b6b',
    mustache:true, umb:null,
    hang:!showProp,
    handR:showProp?[-94,458]:undefined
  }, o);
  const m=man(base);
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(
    _wide(`
      <rect x="-94" y="156" width="28" height="366" fill="#f2741f"/>
      <rect x="66" y="156" width="28" height="366" fill="#f2741f"/>
      <rect x="-94" y="294" width="28" height="22" fill="#dfe6ed"/>
      <rect x="66" y="294" width="28" height="22" fill="#dfe6ed"/>
      <rect x="-166" y="516" width="332" height="32" rx="4" fill="#1e1d1b"/>
      <rect x="-26" y="512" width="52" height="40" rx="6" fill="#f0c028"/>
    `, b) +
    (showProp?`<g transform="translate(-96,460)">
      <rect x="-44" y="-66" width="88" height="132" rx="12" fill="#f0be26" stroke="#a67c10" stroke-width="4"/>
      <rect x="-32" y="-52" width="64" height="34" rx="4" fill="#c9d6c5" stroke="#454d42" stroke-width="2.5"/>
      <text x="0" y="-28" text-anchor="middle" fill="#182018" font-family="monospace" font-size="22" font-weight="800">415</text>
      <circle cx="0" cy="18" r="22" fill="#2b2f36"/><line x1="0" y1="18" x2="12" y2="6" stroke="#f0be26" stroke-width="4" stroke-linecap="round"/>
    </g>`:'') +
    `<g transform="rotate(${o.headTilt||0}) translate(0,${o.headDY||0})">
      <path d="M-88,-54 C-92,-142 92,-142 88,-54 Z" fill="#f2bd1d" stroke="#b8880d" stroke-width="3"/>
      <rect x="-18" y="-134" width="36" height="58" rx="10" fill="#ffd447" opacity=".7"/>
      <path d="M-104,-54 Q0,-34 104,-54 Q0,-64 -104,-54 Z" fill="#e0a810" stroke="#b8880d" stroke-width="2.5"/>
    </g>`
  , ht, 1128)}</g>`;
  return m + extra;
};

// 10. Tamil Bride: maroon silk blouse, emerald silk saree with gold zari border, oddiyanam, gold necklaces, jasmine & netti chutti, optional garland
window.tamilBride=function(o){
  const ht=o.height??1, b=o.build??1;
  const showGarland=(o.garland!==false)&&(o.prop!==false);
  const base=Object.assign({
    blouse:'#7c1a36', blouseD:'#591025', saree:'#0f6b5a', sareeD:'#094d40'
  }, o);
  const w=woman(base);
  // Decorative zari hem bars (gold + maroon temple checks)
  let hemBars='';
  for(let xx=-156; xx<=156; xx+=24){
    hemBars+=`<rect x="${xx}" y="1062" width="11" height="24" rx="1" fill="#7c1a36"/>`;
  }
  // Red & white wedding garland (maalai) beads along a U-curve
  let garland='';
  if(showGarland){
    const pts=[
      [-74,142,'#faf7f0',15],[-68,180,'#d42c3e',16],[-60,220,'#faf7f0',15],[-52,262,'#d42c3e',16],
      [-43,304,'#faf7f0',15],[-34,346,'#d42c3e',16],[-22,386,'#faf7f0',15],[-9,418,'#d42c3e',17],
      [9,418,'#d42c3e',17],[22,386,'#faf7f0',15],[34,346,'#d42c3e',16],[43,304,'#faf7f0',15],
      [52,262,'#d42c3e',16],[60,220,'#faf7f0',15],[68,180,'#d42c3e',16],[74,142,'#faf7f0',15]
    ];
    garland=pts.map(([cx,cy,col,r])=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" stroke="#c9bca4" stroke-width="2.2"/>`).join('');
  }
  // Jasmine buds hanging down both sides of the hair
  let jas='';
  for(let i=0;i<6;i++){
    const yy=-52+i*31, xx=80+i*3.2;
    jas+=`<circle cx="${f1(-xx)}" cy="${f1(yy)}" r="10.5" fill="#fbf9f3" stroke="#d9d2c0" stroke-width="1.5"/>`;
    jas+=`<circle cx="${f1(xx)}" cy="${f1(yy)}" r="10.5" fill="#fbf9f3" stroke="#d9d2c0" stroke-width="1.5"/>`;
  }
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(
    _wide(`
      ${!o.noLower?`
        <path d="M-170,1048 L170,1048 L174,1100 Q0,1114 -174,1100 Z" fill="#e4b838"/>
        ${hemBars}
        <path d="M-171,1054 Q0,1066 171,1054" fill="none" stroke="#9e2038" stroke-width="5"/>
        <path d="M-173,1092 Q0,1104 173,1092" fill="none" stroke="#9e2038" stroke-width="5"/>
      `:''}
      <path d="M44,124 L-138,528" fill="none" stroke="#e4b838" stroke-width="16" stroke-linecap="round"/>
      <rect x="-150" y="528" width="300" height="30" rx="10" fill="#e4b838" stroke="#b58918" stroke-width="3"/>
      <path d="M-38,136 Q0,218 38,136" fill="none" stroke="#e8bf44" stroke-width="8" stroke-linecap="round"/>
      <path d="M-50,144 Q0,262 50,144" fill="none" stroke="#e8bf44" stroke-width="7" stroke-linecap="round"/>
      <path d="M-58,152 Q0,308 58,152" fill="none" stroke="#d9a82b" stroke-width="6" stroke-linecap="round"/>
      ${garland}
    `, b) +
    `<g transform="rotate(${o.headTilt||0}) translate(0,${o.headDY||0})">
      <path d="M-74,-44 C-58,-96 58,-96 74,-44" fill="none" stroke="#e8bf44" stroke-width="6" stroke-linecap="round"/>
      <line x1="0" y1="-96" x2="0" y2="-40" stroke="#e8bf44" stroke-width="5"/>
      <circle cx="0" cy="-34" r="14" fill="#e8bf44" stroke="#b58918" stroke-width="2"/>
      <circle cx="0" cy="-34" r="7.5" fill="#b81d33"/>
      ${jas}
    </g>`
  , ht, 1128)}</g>`;
  return w + extra;
};

// 11. Tamil Groom: ivory silk shirt, cream silk veshti with gold/maroon zari border, angavastram over right shoulder, optional garland
window.tamilGroom=function(o){
  const ht=o.height??1, b=o.build??1;
  const showGarland=(o.garland!==false)&&(o.prop!==false);
  const base=Object.assign({
    shirt:'#f6f4ee', shirtD:'#dedad0', lower:'mundu', mustache:true, hang:true
  }, o);
  const m=man(base);
  let hemBars='';
  for(let xx=-150; xx<=150; xx+=24){
    hemBars+=`<rect x="${xx}" y="1062" width="11" height="22" rx="1" fill="#7c1a36"/>`;
  }
  let garland='';
  if(showGarland){
    const pts=[
      [-74,142,'#faf7f0',15],[-68,180,'#d42c3e',16],[-60,220,'#faf7f0',15],[-52,262,'#d42c3e',16],
      [-43,304,'#faf7f0',15],[-34,346,'#d42c3e',16],[-22,386,'#faf7f0',15],[-9,418,'#d42c3e',17],
      [9,418,'#d42c3e',17],[22,386,'#faf7f0',15],[34,346,'#d42c3e',16],[43,304,'#faf7f0',15],
      [52,262,'#d42c3e',16],[60,220,'#faf7f0',15],[68,180,'#d42c3e',16],[74,142,'#faf7f0',15]
    ];
    garland=pts.map(([cx,cy,col,r])=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" stroke="#c9bca4" stroke-width="2.2"/>`).join('');
  }
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(
    _wide(`
      <path d="M-164,538 L164,538 L174,1104 Q0,1118 -174,1104 Z" fill="#f7f1df"/>
      <path d="M-164,538 L164,538 L174,1104 Q0,1118 -174,1104 Z" fill="url(#shadeX)" opacity=".35"/>
      <rect x="40" y="538" width="28" height="568" fill="#d8ab34"/>
      <path d="M-171,1050 L171,1050 L174,1096 Q0,1108 -174,1096 Z" fill="#d8ab34"/>
      ${hemBars}
      <path d="M-171,1056 Q0,1066 171,1056" fill="none" stroke="#7c1a36" stroke-width="4.5"/>
      <path d="M-173,1088 Q0,1098 173,1088" fill="none" stroke="#7c1a36" stroke-width="4.5"/>
      <path d="M-46,136 L-14,196 L0,174 L14,196 L46,136" fill="none" stroke="#cfc9bc" stroke-width="3.5" stroke-linejoin="round"/><path d="M-142,146 L-72,140 L-62,676 L-148,676 Z" fill="#f6ecd2" stroke="#dfd2b0" stroke-width="2.5"/>
      <rect x="-148" y="646" width="86" height="28" fill="#d8ab34"/>
      ${garland}
    `, b)
  , ht, 1128)}</g>`;
  return m + extra;
};

// 12. Bus Conductor: khaki uniform, brown crossbody ticket bag + white ticket pad
window.busConductor=function(o){
  const showProp=(o.prop!==false)&&!o.hang, ht=o.height??1, b=o.build??1;
  const base=Object.assign({shirt:'#9c8d64',shirtD:'#7a6e4c',lower:'trousers',pant:'#7d704e',mustache:true,hang:!showProp},o);
  if(showProp&&!o.handR) base.handR=[-105,465];
  const m=man(base);
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(`
    <line x1="-112" y1="154" x2="112" y2="546" stroke="#5a3820" stroke-width="18" stroke-linecap="round"/>
    <rect x="64" y="534" width="112" height="114" rx="14" fill="#6b4426" stroke="#472b16" stroke-width="3"/>
    <path d="M64,562 Q120,584 176,562" fill="none" stroke="#472b16" stroke-width="3"/>
    ${showProp?`<rect x="-132" y="424" width="66" height="82" rx="6" fill="#f5f1e6" stroke="#c7bfb0" stroke-width="3"/>
    <line x1="-118" y1="446" x2="-80" y2="446" stroke="#8a7f6d" stroke-width="4"/>
    <line x1="-118" y1="464" x2="-86" y2="464" stroke="#8a7f6d" stroke-width="4"/>`:''}
  `,b),ht,1128)}</g>`;
  return m+extra;
};

// 13. Shopkeeper: light blue shirt, white mundu, brown RICE sack
window.shopkeeper=function(o){
  const showProp=(o.prop!==false)&&!o.hang, ht=o.height??1, b=o.build??1;
  const base=Object.assign({shirt:'#6c9bc2',shirtD:'#4e789c',lower:'mundu',mustache:true,hang:!showProp},o);
  const m=man(base);
  if(!showProp) return m;
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(`
    <rect x="-86" y="430" width="172" height="148" rx="16" fill="#b89468" stroke="#8a6c45" stroke-width="3.5"/>
    <text x="0" y="514" text-anchor="middle" fill="#4f3920" font-family="Quicksand,sans-serif" font-size="38" font-weight="800">RICE</text>
  `,b),ht,1128)}</g>`;
  return m+extra;
};

// 14. Kerala Bride: emerald blouse, crimson-red kasavu silk saree, gold necklaces, jasmine, garland
window.keralaBride=function(o){
  const ht=o.height??1, b=o.build??1, showG=(o.garland!==false)&&(o.prop!==false);
  const base=Object.assign({blouse:'#0f6b5a',blouseD:'#094d40',saree:'#a8202c',sareeD:'#7d141e'},o);
  const w=woman(base);
  let garland='', jas='';
  if(showG){
    const pts=[[-74,142,'#faf7f0',15],[-66,184,'#d42c3e',16],[-56,228,'#faf7f0',15],[-46,274,'#d42c3e',16],[-34,320,'#faf7f0',15],[-18,364,'#d42c3e',16],[0,384,'#faf7f0',16],[18,364,'#d42c3e',16],[34,320,'#faf7f0',15],[46,274,'#d42c3e',16],[56,228,'#faf7f0',15],[66,184,'#d42c3e',16],[74,142,'#faf7f0',15]];
    garland=pts.map(([cx,cy,col,r])=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" stroke="#c9bca4" stroke-width="2"/>`).join('');
  }
  for(let i=0;i<5;i++){const yy=-48+i*30, xx=80+i*2.5; jas+=`<circle cx="${f1(-xx)}" cy="${f1(yy)}" r="10" fill="#fbf9f3" stroke="#d9d2c0" stroke-width="1.5"/><circle cx="${f1(xx)}" cy="${f1(yy)}" r="10" fill="#fbf9f3" stroke="#d9d2c0" stroke-width="1.5"/>`;}
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(`
    ${!o.noLower?`<path d="M-170,1054 L170,1054 L174,1096 Q0,1110 -174,1096 Z" fill="#e4b838"/>`:''}
    <path d="M44,124 L-138,528" fill="none" stroke="#e4b838" stroke-width="14" stroke-linecap="round"/>
    <path d="M-38,136 Q0,214 38,136" fill="none" stroke="#e8bf44" stroke-width="7"/>
    <path d="M-50,144 Q0,260 50,144" fill="none" stroke="#e8bf44" stroke-width="6"/>
    ${garland}
  `,b)+`<g transform="rotate(${o.headTilt||0}) translate(0,${o.headDY||0})">
    <path d="M-72,-44 C-56,-94 56,-94 72,-44" fill="none" stroke="#e8bf44" stroke-width="5"/>
    <circle cx="0" cy="-34" r="11" fill="#e8bf44"/><circle cx="0" cy="-34" r="6" fill="#b81d33"/>${jas}
  </g>`,ht,1128)}</g>`;
  return w+extra;
};

// 15. Kerala Groom: cream silk shirt, kasavu mundu, red-white garland
window.keralaGroom=function(o){
  const ht=o.height??1, b=o.build??1, showG=(o.garland!==false)&&(o.prop!==false);
  const base=Object.assign({shirt:'#f7f3e8',shirtD:'#e0dac9',lower:'mundu',mustache:true,hang:true},o);
  const m=man(base);
  let garland='';
  if(showG){
    const pts=[[-74,142,'#faf7f0',15],[-66,184,'#d42c3e',16],[-56,228,'#faf7f0',15],[-46,274,'#d42c3e',16],[-34,320,'#faf7f0',15],[-18,364,'#d42c3e',16],[0,384,'#faf7f0',16],[18,364,'#d42c3e',16],[34,320,'#faf7f0',15],[46,274,'#d42c3e',16],[56,228,'#faf7f0',15],[66,184,'#d42c3e',16],[74,142,'#faf7f0',15]];
    garland=pts.map(([cx,cy,col,r])=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" stroke="#c9bca4" stroke-width="2"/>`).join('');
  }
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(`
    <path d="M-164,538 L164,538 L174,1104 Q0,1118 -174,1104 Z" fill="#f7f2e3"/>
    <path d="M-171,1054 L171,1054 L174,1090 Q0,1102 -174,1090 Z" fill="#d8ab34"/>
    ${garland}
  `,b),ht,1128)}</g>`;
  return m+extra;
};

// 16. Toddler: cheerful yellow romper, barefoot (feet at y≈792 like kid)
window.toddler=function(o){
  const ht=o.height??1, b=o.build??1;
  const base=Object.assign({shirt:'#f2c735',shirtD:'#d4a81e',shorts:'#f2c735',badge:false},o);
  const k=kid(base);
  const cover=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(
    `<rect x="-92" y="138" width="184" height="310" rx="18" fill="#f2c735"/>`,b),ht,792)}</g>`;
  return k+cover;
};

// 17. Doctor: white coat, dark trousers, glasses, blue pocket pen, stethoscope
window.doctor=function(o){
  const ht=o.height??1, b=o.build??1, showProp=(o.prop!==false);
  const base=Object.assign({shirt:'#f5f7fa',shirtD:'#d7dde6',lower:'trousers',pant:'#364152',glasses:true,mustache:true,hang:true},o);
  const m=man(base);
  if(!showProp) return m;
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(`
    <rect x="44" y="236" width="52" height="10" rx="4" fill="#2c6ed5"/>
    <path d="M-56,144 C-78,256 -56,356 0,356 C56,356 78,256 56,144" fill="none" stroke="#262c36" stroke-width="10" stroke-linecap="round"/>
    <line x1="0" y1="356" x2="0" y2="404" stroke="#262c36" stroke-width="9"/>
    <circle cx="0" cy="420" r="22" fill="#d6dce5" stroke="#262c36" stroke-width="6"/>
  `,b),ht,1128)}</g>`;
  return m+extra;
};

// 18. Site Engineer: white hard hat, glasses, blue shirt, blueprint drawing
window.siteEngineer=function(o){
  const ht=o.height??1, b=o.build??1, showProp=(o.prop!==false)&&!o.hang;
  const base=Object.assign({shirt:'#5c86b5',shirtD:'#41668f',lower:'trousers',pant:'#39424f',glasses:true,mustache:true,hang:!showProp},o);
  if(showProp&&!o.handR) base.handR=[-105,410];
  const m=man(base);
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(
    showProp?`<g transform="translate(-84,420)"><rect x="-72" y="-88" width="144" height="176" rx="10" fill="#2d5fa3" stroke="#1d4275" stroke-width="4"/><path d="M-46,-46 H38 M-46,-16 H14 M-46,20 H30 V54 H-14" fill="none" stroke="#e6f0ff" stroke-width="6" stroke-linecap="round"/></g>`:'',b)+
    `<g transform="rotate(${o.headTilt||0}) translate(0,${o.headDY||0})">
      <path d="M-88,-54 C-92,-142 92,-142 88,-54 Z" fill="#f5f6f8" stroke="#c5cbd4" stroke-width="3"/>
      <path d="M-106,-54 Q0,-34 106,-54 Q0,-64 -106,-54 Z" fill="#e6e9ef" stroke="#c5cbd4" stroke-width="2.5"/>
    </g>`,ht,1128)}</g>`;
  return m+extra;
};

// 19. Electrical Lineman: orange hard hat, khaki shirt, insulated red-hook rod
window.electricalLineman=function(o){
  const ht=o.height??1, b=o.build??1, showProp=(o.prop!==false)&&!o.hang;
  const base=Object.assign({shirt:'#a89668',shirtD:'#85754e',lower:'trousers',pant:'#52575e',mustache:true,hang:!showProp},o);
  if(showProp&&!o.handR) base.handR=[148,430];
  const m=man(base);
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(
    (showProp?`<line x1="148" y1="485" x2="188" y2="-100" stroke="#9ea6b0" stroke-width="14" stroke-linecap="round"/><path d="M188,-100 C188,-126 164,-128 158,-112" fill="none" stroke="#c92e2e" stroke-width="12" stroke-linecap="round"/>`:'')+
    `<g transform="rotate(${o.headTilt||0}) translate(0,${o.headDY||0})">
      <path d="M-88,-54 C-92,-142 92,-142 88,-54 Z" fill="#e8622a" stroke="#b34416" stroke-width="3"/>
      <path d="M-104,-54 Q0,-34 104,-54 Q0,-64 -104,-54 Z" fill="#d4521c" stroke="#b34416" stroke-width="2.5"/>
    </g>`,ht,1128)}</g>`;
  return m+extra;
};

// 20. Software Developer: glasses, dark navy shirt, blue jeans, silver laptop
window.softwareDeveloper=function(o){
  const ht=o.height??1, b=o.build??1, showProp=(o.prop!==false)&&!o.hang;
  const base=Object.assign({shirt:'#373c4d',shirtD:'#262a38',lower:'trousers',pant:'#42638a',glasses:true,mustache:true,hang:!showProp},o);
  const m=man(base);
  if(!showProp) return m;
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(`
    <rect x="-126" y="340" width="252" height="162" rx="12" fill="#c7cdd6" stroke="#8e96a3" stroke-width="4"/>
    <circle cx="0" cy="420" r="18" fill="#eef2f7"/>
    <rect x="-144" y="498" width="288" height="18" rx="6" fill="#9ea6b3"/>
  `,b),ht,1128)}</g>`;
  return m+extra;
};

// 21. Security Guard: navy peaked cap, light blue shirt, belt, navy trousers, wooden lathi
window.securityGuard=function(o){
  const ht=o.height??1, b=o.build??1, showProp=(o.prop!==false)&&!o.hang;
  const base=Object.assign({shirt:'#cfd8e3',shirtD:'#aebac9',lower:'trousers',pant:'#2a375e',mustache:true,hang:!showProp},o);
  const m=man(base);
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(`
    <rect x="-166" y="516" width="332" height="30" rx="4" fill="#1a1c22"/>
    <rect x="-24" y="512" width="48" height="38" rx="5" fill="#e6be3c"/>
    ${showProp?`<rect x="160" y="456" width="22" height="248" rx="10" fill="#c2935b" stroke="#8c6436" stroke-width="3" transform="rotate(-6 171 580)"/>`:''}
  `,b)+`<g transform="rotate(${o.headTilt||0}) translate(0,${o.headDY||0})">
    <path d="M-82,-64 C-86,-132 86,-132 82,-64 Z" fill="#2c3a63" stroke="#1b2542" stroke-width="3"/>
    <path d="M-90,-64 Q0,-46 90,-64 Q0,-72 -90,-64 Z" fill="#1b2542"/>
    <circle cx="0" cy="-94" r="10" fill="#e6be3c"/>
  </g>`,ht,1128)}</g>`;
  return m+extra;
};

// 22. Delivery Rider: white/orange helmet, bright orange shirt, yellow parcel box
window.deliveryRider=function(o){
  const ht=o.height??1, b=o.build??1, showProp=(o.prop!==false)&&!o.hang;
  const base=Object.assign({shirt:'#eb5828',shirtD:'#c24017',lower:'trousers',pant:'#2f3640',mustache:true,hang:!showProp},o);
  const m=man(base);
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(
    showProp?`<g transform="translate(-116,456)"><rect x="-70" y="-66" width="140" height="132" rx="12" fill="#f0c026" stroke="#b88d10" stroke-width="4"/><path d="M-34,-66 C-34,-94 34,-94 34,-66" fill="none" stroke="#b88d10" stroke-width="10"/></g>`:'',b)+
    `<g transform="rotate(${o.headTilt||0}) translate(0,${o.headDY||0})">
      <path d="M-86,-48 C-92,-138 92,-138 86,-48 Z" fill="#f2f3f5" stroke="#c4c8cf" stroke-width="3"/>
      <path d="M-86,-82 Q0,-96 86,-82" fill="none" stroke="#eb5828" stroke-width="16"/>
    </g>`,ht,1128)}</g>`;
  return m+extra;
};

// 23. Soldier: olive green camouflage uniform, beret w/ gold badge, belt
window.soldier=function(o){
  const ht=o.height??1, b=o.build??1;
  const base=Object.assign({shirt:'#5d733e',shirtD:'#44572c',lower:'trousers',pant:'#516635',mustache:true,hang:true},o);
  const m=man(base);
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(`
    <ellipse cx="-78" cy="240" rx="34" ry="18" fill="#3a4a24" opacity=".8"/>
    <ellipse cx="64" cy="296" rx="38" ry="20" fill="#3a4a24" opacity=".8"/>
    <ellipse cx="-32" cy="396" rx="40" ry="20" fill="#3a4a24" opacity=".8"/>
    <ellipse cx="82" cy="440" rx="32" ry="18" fill="#3a4a24" opacity=".8"/>
    <rect x="-166" y="516" width="332" height="30" rx="4" fill="#1e211b"/>
    <rect x="-24" y="512" width="48" height="38" rx="5" fill="#e6be3c"/>
  `,b)+`<g transform="rotate(${o.headTilt||0}) translate(0,${o.headDY||0})">
    <path d="M-84,-62 C-92,-136 74,-144 92,-76 Q10,-58 -84,-62 Z" fill="#4f6b32" stroke="#364a20" stroke-width="3"/>
    <circle cx="-32" cy="-94" r="10" fill="#e6be3c"/>
  </g>`,ht,1128)}</g>`;
  return m+extra;
};

// 24. Carpenter: terracotta shirt, brown apron, hammer
window.carpenter=function(o){
  const ht=o.height??1, b=o.build??1, showProp=(o.prop!==false)&&!o.hang;
  const base=Object.assign({shirt:'#b56a46',shirtD:'#8f4e30',lower:'trousers',pant:'#575049',mustache:true,hang:!showProp},o);
  const m=man(base);
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(`
    <path d="M-94,218 L94,218 L118,744 L-118,744 Z" fill="#7d5c3b" stroke="#5c4127" stroke-width="3"/>
    <line x1="-68" y1="146" x2="-68" y2="218" stroke="#5c4127" stroke-width="10"/>
    <line x1="68" y1="146" x2="68" y2="218" stroke="#5c4127" stroke-width="10"/>
    ${showProp?`<g transform="translate(190,290) rotate(26)"><rect x="-10" y="-44" width="20" height="168" rx="6" fill="#a87646"/><rect x="-46" y="-66" width="92" height="38" rx="8" fill="#6f7782"/></g>`:''}
  `,b),ht,1128)}</g>`;
  return m+extra;
};

// 25. Mason: red headcloth, off-white shirt, thorthu, folded brown mundu, trowel
window.mason=function(o){
  const ht=o.height??1, b=o.build??1, showProp=(o.prop!==false)&&!o.hang;
  const tone=_skinOf(o), sk=tone?tone.base:'#9c6643', skd=tone?tone.shade:'#7f4f33';
  const base=Object.assign({shirt:'#dcd9d0',shirtD:'#bdb8ac',lower:'trousers',pant:'none',mustache:true,hang:!showProp},o);
  const m=man(base);
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(`
    <rect x="-92" y="810" width="44" height="284" rx="18" fill="${sk}"/><rect x="48" y="810" width="44" height="284" rx="18" fill="${sk}"/>
    <ellipse cx="-70" cy="1102" rx="40" ry="16" fill="${skd}"/><ellipse cx="70" cy="1102" rx="40" ry="16" fill="${skd}"/>
    <path d="M-162,538 L162,538 L170,842 Q0,856 -170,842 Z" fill="#7a6855"/>
    <path d="M-168,816 Q0,828 168,816" fill="none" stroke="#c9bfb0" stroke-width="7"/>
    <rect x="64" y="144" width="60" height="360" rx="6" fill="#f5f2eb" stroke="#d8d3c8" stroke-width="2"/>
    <line x1="68" y1="454" x2="120" y2="454" stroke="#c43030" stroke-width="7"/>
    <line x1="68" y1="470" x2="120" y2="470" stroke="#c43030" stroke-width="7"/>
    ${showProp?`<g transform="translate(184,458) rotate(18)"><polygon points="0,-36 96,0 0,36" fill="#8f98a3" stroke="#5c636e" stroke-width="3"/><rect x="-46" y="-8" width="46" height="16" rx="6" fill="#7a4c2a"/></g>`:''}
  `,b)+`<g transform="rotate(${o.headTilt||0}) translate(0,${o.headDY||0})">
    <path d="M-82,-64 C-62,-108 62,-108 82,-64 Q0,-76 -82,-64 Z" fill="#c9362c"/>
  </g>`,ht,1128)}</g>`;
  return m+extra;
};

// 26. Tailor: glasses, teal shirt, yellow measuring tape, red-handled scissors
window.tailor=function(o){
  const ht=o.height??1, b=o.build??1, showProp=(o.prop!==false);
  const base=Object.assign({shirt:'#548c70',shirtD:'#3b6b53',lower:'trousers',pant:'#364152',glasses:true,mustache:true,hang:true},o);
  const m=man(base);
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(`
    <path d="M-54,142 C-74,260 -86,420 -84,560 M54,142 C74,260 86,420 84,560" fill="none" stroke="#f0c832" stroke-width="20" stroke-linecap="round"/>
    ${showProp?`<g transform="translate(88,430) rotate(-32)"><line x1="-20" y1="0" x2="112" y2="-16" stroke="#d5dce3" stroke-width="10" stroke-linecap="round"/><line x1="-20" y1="0" x2="112" y2="16" stroke="#b8c0c9" stroke-width="10" stroke-linecap="round"/><circle cx="-30" cy="-12" r="16" fill="none" stroke="#cc2e2e" stroke-width="9"/><circle cx="-30" cy="12" r="16" fill="none" stroke="#cc2e2e" stroke-width="9"/></g>`:''}
  `,b),ht,1128)}</g>`;
  return m+extra;
};

// 27. Cook: white chef hat, white shirt, white apron, dark trousers, ladle
window.cook=function(o){
  const ht=o.height??1, b=o.build??1, showProp=(o.prop!==false)&&!o.hang;
  const base=Object.assign({shirt:'#f5f5f2',shirtD:'#dbdbd4',lower:'trousers',pant:'#303845',mustache:true,hang:!showProp},o);
  const m=man(base);
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(`
    <path d="M-104,226 L104,226 L124,812 L-124,812 Z" fill="#f0eee6" stroke="#d1cec2" stroke-width="3"/>
    <line x1="-68" y1="146" x2="-68" y2="226" stroke="#d1cec2" stroke-width="8"/>
    <line x1="68" y1="146" x2="68" y2="226" stroke="#d1cec2" stroke-width="8"/>
    ${showProp?`<g transform="translate(178,360) rotate(14)"><line x1="0" y1="-90" x2="0" y2="120" stroke="#aeb6c2" stroke-width="12" stroke-linecap="round"/><ellipse cx="0" cy="-104" rx="38" ry="44" fill="#c6cdd6" stroke="#8f98a6" stroke-width="3"/></g>`:''}
  `,b)+`<g transform="rotate(${o.headTilt||0}) translate(0,${o.headDY||0})">
    <path d="M-64,-78 L-78,-156 C-78,-192 -32,-196 -16,-176 C0,-202 36,-196 42,-174 C66,-190 88,-172 78,-144 L64,-78 Z" fill="#ffffff" stroke="#d4d7dc" stroke-width="3"/>
  </g>`,ht,1128)}</g>`;
  return m+extra;
};

// 28. Barber: off-white shirt, slate trousers, scissors & comb
window.barber=function(o){
  const ht=o.height??1, b=o.build??1, showProp=(o.prop!==false)&&!o.hang;
  const base=Object.assign({shirt:'#ece8dc',shirtD:'#cfc9b8',lower:'trousers',pant:'#4e5a70',mustache:true,hang:!showProp},o);
  const m=man(base);
  if(!showProp) return m;
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(`
    <g transform="translate(-174,404) rotate(-14)"><line x1="0" y1="16" x2="-24" y2="-92" stroke="#d5dce3" stroke-width="9"/><line x1="0" y1="16" x2="20" y2="-92" stroke="#b8c0c9" stroke-width="9"/><circle cx="-12" cy="28" r="14" fill="none" stroke="#454c57" stroke-width="7"/><circle cx="12" cy="28" r="14" fill="none" stroke="#454c57" stroke-width="7"/></g>
    <g transform="translate(174,400)"><rect x="-12" y="-58" width="24" height="116" rx="5" fill="#2c2f36"/><path d="M12,-44 H32 M12,-24 H32 M12,-4 H32 M12,16 H32 M12,36 H32" stroke="#2c2f36" stroke-width="7"/></g>
  `,b),ht,1128)}</g>`;
  return m+extra;
};

// 29. Milkman: white shirt, shoulder thorthu, green checked lungi, aluminum milk can
window.milkman=function(o){
  const ht=o.height??1, b=o.build??1, showProp=(o.prop!==false)&&!o.hang;
  const base=Object.assign({shirt:'#f2f0ea',shirtD:'#d4d0c7',lower:'mundu',mustache:true,hang:!showProp},o);
  const m=man(base);
  let grid='';
  for(let xx=-130;xx<=130;xx+=44) grid+=`<line x1="${xx}" y1="538" x2="${xx}" y2="1102" stroke="#a6cbb8" stroke-width="5" opacity=".65"/>`;
  for(let yy=580;yy<=1080;yy+=48) grid+=`<line x1="-164" y1="${yy}" x2="164" y2="${yy}" stroke="#a6cbb8" stroke-width="5" opacity=".65"/>`;
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(`
    <path d="M-164,538 L164,538 L172,1104 Q0,1118 -172,1104 Z" fill="#2d6e54"/>
    ${grid}
    <rect x="68" y="144" width="60" height="360" rx="6" fill="#f7f4ed" stroke="#d8d3c8" stroke-width="2"/>
    <line x1="72" y1="454" x2="124" y2="454" stroke="#c43030" stroke-width="7"/>
    <line x1="72" y1="470" x2="124" y2="470" stroke="#c43030" stroke-width="7"/>
    ${showProp?`<g transform="translate(-174,584)"><rect x="-56" y="-76" width="112" height="162" rx="18" fill="url(#steelG)" stroke="#8b949e" stroke-width="4"/><path d="M-36,-76 C-36,-116 36,-116 36,-76" fill="none" stroke="#8b949e" stroke-width="10"/></g>`:''}
  `,b),ht,1128)}</g>`;
  return m+extra;
};

// 30. Chenda Drummer: cream sleeveless vest, white mundu, red strap, chenda drum & sticks
window.chendaDrummer=function(o){
  const ht=o.height??1, b=o.build??1, showProp=(o.prop!==false);
  const base=Object.assign({shirt:'#f2ece0',shirtD:'#d9d0be',lower:'mundu',mustache:true,hang:true},o);
  const m=man(base);
  if(!showProp) return m;
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(`
    <line x1="-84" y1="142" x2="36" y2="394" stroke="#b8242e" stroke-width="18" stroke-linecap="round"/>
    <g transform="translate(0,486)">
      <rect x="-102" y="-114" width="204" height="228" rx="16" fill="#9c5628" stroke="#6e3814" stroke-width="4"/>
      <ellipse cx="0" cy="-114" rx="102" ry="20" fill="#f5e9cf" stroke="#b89d72" stroke-width="4"/>
      <path d="M-86,-96 L-44,108 L0,-96 L44,108 L86,-96" fill="none" stroke="#f0e5d1" stroke-width="6" stroke-linejoin="round"/>
      <line x1="-112" y1="-150" x2="-22" y2="-112" stroke="#e0c28b" stroke-width="10" stroke-linecap="round"/>
      <line x1="112" y1="-150" x2="22" y2="-112" stroke="#e0c28b" stroke-width="10" stroke-linecap="round"/>
    </g>
  `,b),ht,1128)}</g>`;
  return m+extra;
};

// 31. Painter: white cap w/ red dot, paint-splattered white shirt, grey trousers, blue paint roller
window.painter=function(o){
  const ht=o.height??1, b=o.build??1, showProp=(o.prop!==false)&&!o.hang;
  const base=Object.assign({shirt:'#f2f3f5',shirtD:'#d4d7dc',lower:'trousers',pant:'#7a828c',mustache:true,hang:!showProp},o);
  const m=man(base);
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(`
    <circle cx="-68" cy="284" r="18" fill="#e8622a"/>
    <circle cx="14" cy="222" r="12" fill="#f0c026"/>
    <circle cx="56" cy="390" r="22" fill="#2c7ad5"/>
    ${showProp?`<g transform="translate(178,340) rotate(24)"><rect x="-10" y="-26" width="20" height="148" rx="6" fill="#a87646"/><rect x="-46" y="-66" width="92" height="44" rx="10" fill="#2c7ad5"/></g>`:''}
  `,b)+`<g transform="rotate(${o.headTilt||0}) translate(0,${o.headDY||0})">
    <path d="M-82,-64 C-86,-132 86,-132 82,-64 Z" fill="#f5f6f8" stroke="#c5cbd4" stroke-width="3"/>
    <circle cx="0" cy="-94" r="12" fill="#e85828"/>
  </g>`,ht,1128)}</g>`;
  return m+extra;
};

// 32. Sanitation Worker: teal blouse, blue saree, neon-green hi-vis vest, long broom
window.sanitationWorker=function(o){
  const ht=o.height??1, b=o.build??1, showProp=(o.prop!==false)&&!o.hang;
  const base=Object.assign({blouse:'#2c6e5c',blouseD:'#1d4d40',saree:'#527db5',sareeD:'#3b5f8f'},o);
  const w=woman(base);
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(`
    <rect x="-86" y="236" width="172" height="196" rx="12" fill="#b8eb34" stroke="#8ab81a" stroke-width="3"/>
    <rect x="-86" y="346" width="172" height="26" fill="#f0f4f8"/>
    ${showProp?`<g transform="translate(184,780) rotate(-6)"><line x1="0" y1="-340" x2="0" y2="120" stroke="#9c6c3e" stroke-width="14" stroke-linecap="round"/><path d="M0,110 L-58,280 M0,110 L-28,286 M0,110 L0,290 M0,110 L28,286 M0,110 L58,280" stroke="#d9b452" stroke-width="10" stroke-linecap="round"/></g>`:''}
  `,b),ht,1128)}</g>`;
  return w+extra;
};

// 33. Flower Seller: orange blouse, purple saree, woven basket with flowers & hanging jasmine
window.flowerSeller=function(o){
  const ht=o.height??1, b=o.build??1, showProp=(o.prop!==false)&&!o.hang;
  const base=Object.assign({blouse:'#d96b27',blouseD:'#a84e18',saree:'#7d2c7a',sareeD:'#5c1d59',hands:showProp?{L:[-96,435],R:[96,435]}:o.hands},o);
  const w=woman(base);
  if(!showProp) return w;
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(`
    <g transform="translate(0,468)">
      <circle cx="-68" cy="-46" r="22" fill="#f28c28"/><circle cx="-26" cy="-56" r="24" fill="#faf7f0"/>
      <circle cx="18" cy="-54" r="22" fill="#f28c28"/><circle cx="62" cy="-44" r="22" fill="#faf7f0"/>
      <polygon points="-108,-36 108,-36 82,74 -82,74" fill="#b88d58" stroke="#856238" stroke-width="4"/>
      <circle cx="88" cy="-14" r="10" fill="#faf7f0"/><circle cx="104" cy="14" r="10" fill="#faf7f0"/><circle cx="118" cy="42" r="10" fill="#faf7f0"/><circle cx="132" cy="70" r="10" fill="#faf7f0"/>
    </g>
  `,b),ht,1128)}</g>`;
  return w+extra;
};

// 34. Fish Seller: blue blouse, golden-yellow saree, flat basket with silver fish on head
window.fishSeller=function(o){
  const ht=o.height??1, b=o.build??1, showProp=(o.prop!==false)&&!o.hang;
  const base=Object.assign({blouse:'#1c659c',blouseD:'#124870',saree:'#e6b338',sareeD:'#bf9022',hands:showProp?{L:[-148,560],R:[88,-72]}:o.hands},o);
  const w=woman(base);
  if(!showProp) return w;
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(
    `<g transform="rotate(${o.headTilt||0}) translate(0,${(o.headDY||0)-124})">
      <ellipse cx="-26" cy="-18" rx="52" ry="14" fill="#b8c4d0"/><polygon points="24,-18 46,-30 46,-6" fill="#9eaab8"/>
      <ellipse cx="32" cy="-16" rx="48" ry="13" fill="#cfd8e3"/><polygon points="78,-16 98,-26 98,-6" fill="#9eaab8"/>
      <path d="M-116,-8 L116,-8 C108,30 -108,30 -116,-8 Z" fill="#b88d58" stroke="#856238" stroke-width="4"/>
    </g>`,ht,1128)}</g>`;
  return w+extra;
};

// 35. Vegetable Vendor: grey hair, maroon blouse, green saree, produce basket
window.vegetableVendor=function(o){
  const ht=o.height??1, b=o.build??1, showProp=(o.prop!==false)&&!o.hang;
  const base=Object.assign({blouse:'#7d263e',blouseD:'#59172a',saree:'#468f4c',sareeD:'#306935',grey:true,hands:showProp?{L:[-98,430],R:[98,430]}:o.hands},o);
  const w=woman(base);
  if(!showProp) return w;
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(`
    <g transform="translate(0,468)">
      <circle cx="-64" cy="-42" r="24" fill="#d9382e"/><circle cx="-18" cy="-50" r="24" fill="#52b848"/>
      <circle cx="28" cy="-48" r="24" fill="#7d2c8f"/><circle cx="70" cy="-40" r="22" fill="#f28c28"/>
      <polygon points="-112,-32 112,-32 86,84 -86,84" fill="#b88d58" stroke="#856238" stroke-width="4"/>
    </g>
  `,b),ht,1128)}</g>`;
  return w+extra;
};

// 36. College Student: glasses, blue kurta, yellow backpack straps, dark trousers, red book
window.collegeStudent=function(o){
  const ht=o.height??1, b=o.build??1, showProp=(o.prop!==false)&&!o.hang;
  const base=Object.assign({gender:'woman',outfit:'kurta',top:'#3a86c8',topD:'#286499',pant:'#2e4066',glasses:true,hands:showProp?{L:[-84,435],R:[148,560]}:o.hands},o);
  const y=youth(base);
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(`
    <rect x="-86" y="152" width="22" height="360" rx="8" fill="#f0c832"/>
    <rect x="64" y="152" width="22" height="360" rx="8" fill="#f0c832"/>
    ${showProp?`<g transform="translate(-52,418)"><rect x="-66" y="-82" width="132" height="164" rx="10" fill="#d94236" stroke="#a32b22" stroke-width="4"/><rect x="-46" y="-56" width="92" height="22" rx="4" fill="#f5f2eb"/></g>`:''}
  `,b),ht,1128)}</g>`;
  return y+extra;
};

// 37. Classical Dancer: red & golden-yellow silk dance costume, temple jewellery, jasmine, raised mudra pose
window.classicalDancer=function(o){
  const ht=o.height??1, b=o.build??1;
  const base=Object.assign({
    blouse:'#b8202c',blouseD:'#8a141e',saree:'#f0ba26',sareeD:'#c79514',
    hands:o.hands||{L:[-246,380],R:[246,380]}
  },o);
  const w=woman(base);
  let hem='', jas='';
  for(let xx=-156;xx<=156;xx+=24) hem+=`<rect x="${xx}" y="1062" width="10" height="22" fill="#8a141e"/>`;
  for(let i=0;i<5;i++){const yy=-48+i*28, xx=78+i*2.5; jas+=`<circle cx="${f1(-xx)}" cy="${f1(yy)}" r="10" fill="#fbf9f3" stroke="#d9d2c0" stroke-width="1.5"/><circle cx="${f1(xx)}" cy="${f1(yy)}" r="10" fill="#fbf9f3" stroke="#d9d2c0" stroke-width="1.5"/>`;}
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(`
    ${!o.noLower?`<rect x="-152" y="528" width="304" height="32" rx="8" fill="#f5e6b8" stroke="#c79514" stroke-width="3"/>
    <path d="M-170,1054 L170,1054 L174,1096 Q0,1110 -174,1096 Z" fill="#f5e6b8"/>${hem}`:''}
    <path d="M-38,136 Q0,214 38,136 M-52,146 Q0,276 52,146" fill="none" stroke="#f2c744" stroke-width="7"/>
  `,b)+`<g transform="rotate(${o.headTilt||0}) translate(0,${o.headDY||0})">
    <line x1="0" y1="-94" x2="0" y2="-38" stroke="#f2c744" stroke-width="5"/><circle cx="0" cy="-34" r="10" fill="#f2c744"/>${jas}
  </g>`,ht,1128)}</g>`;
  return w+extra;
};

// 38. Kabaddi Player: sleeveless yellow #7 jersey, royal blue athletic shorts, barefoot
window.kabaddiPlayer=function(o){
  const ht=o.height??1, b=o.build??1;
  const tone=_skinOf(o), sk=tone?tone.base:'#9c6643', skd=tone?tone.shade:'#7f4f33';
  const base=Object.assign({shirt:'#f0c426',shirtD:'#c99e12',lower:'trousers',pant:'none',mustache:true,hang:true},o);
  const m=man(base);
  const extra=`<g transform="translate(${f1(o.x)},${f1(o.y)}) scale(${o.s??1})">${_tall(_wide(`
    <rect x="-92" y="810" width="44" height="284" rx="18" fill="${sk}"/><rect x="48" y="810" width="44" height="284" rx="18" fill="${sk}"/>
    <ellipse cx="-70" cy="1102" rx="40" ry="16" fill="${skd}"/><ellipse cx="70" cy="1102" rx="40" ry="16" fill="${skd}"/>
    <path d="M-164,538 L164,538 L170,836 Q0,848 -170,836 Z" fill="#264fa3"/>
    <path d="M-168,810 Q0,822 168,810" fill="none" stroke="#7ea2e8" stroke-width="7"/>
    <text x="0" y="340" text-anchor="middle" fill="#1d3d7d" font-family="Quicksand,sans-serif" font-size="112" font-weight="800">${o.num||7}</text>
  `,b),ht,1128)}</g>`;
  return m+extra;
};

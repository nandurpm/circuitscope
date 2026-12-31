// ---- umbrella ----
// front view. origin = handle grip (hand). tilt in degrees (positive = canopy leans right)
function umbrellaFront({x,y,s=1,tilt=0,R=430,L=720,Hc=210,t=0,splash=true,open=1}){
  const top=-L, rim=-L+Hc*open, n=6, Rw=R*(.25+.75*open);
  let tips=[]; for(let i=0;i<=n;i++){tips.push(-Rw+i*2*Rw/n)}
  let g='';
  // shaft + handle
  g+=`<line x1="0" y1="${top}" x2="0" y2="40" stroke="#2a2a2e" stroke-width="9"/>`;
  g+=`<path d="M0,30 L0,70 Q0,118 -38,118 Q-68,118 -68,88" fill="none" stroke="url(#woodG)" stroke-width="18" stroke-linecap="round"/>`;
  // panels
  for(let i=0;i<n;i++){
    const a=tips[i], b=tips[i+1], m=(a+b)/2;
    const shade=['#101013','#1d1d21','#2a2a30','#25252a','#18181b','#0c0c0e'][i];
    g+=`<path d="M0,${top} Q${f1(a*.82)},${f1(top+Hc*.28)} ${f1(a)},${f1(rim)} Q${f1(m)},${f1(rim-26*open)} ${f1(b)},${f1(rim)} Q${f1(b*.82)},${f1(top+Hc*.28)} 0,${top}Z" fill="${shade}"/>`;
  }
  // ribs
  for(let i=1;i<n;i++){const a=tips[i];g+=`<path d="M0,${top} Q${f1(a*.82)},${f1(top+Hc*.28)} ${f1(a)},${f1(rim)}" fill="none" stroke="#3b3b42" stroke-width="2.5" opacity=".8"/>`}
  // sheen
  g+=`<path d="M${f1(-Rw*.12)},${top+18} Q${f1(-Rw*.55)},${f1(top+Hc*.3)} ${f1(-Rw*.78)},${f1(rim-30)}" fill="none" stroke="#9aa0aa" stroke-width="16" opacity=".22" stroke-linecap="round" filter="url(#b4)"/>`;
  // tips + ferrule
  tips.forEach(a=>g+=`<circle cx="${f1(a)}" cy="${f1(rim+2)}" r="5" fill="#b9bcc2"/>`);
  g+=`<rect x="-6" y="${top-46}" width="12" height="50" rx="5" fill="#8d9097"/>`;
  // rain splashes on canopy
  if(splash){const r=mul(77);for(let i=0;i<26;i++){const u=r()*2-1, ph=r(), p=((t*1.6+ph)%1);if(p>.35)continue;
      const xx=u*Rw*.92, yy=top+Hc*.95*Math.pow(Math.abs(u),1.7)*open-4, k=p/.35;
      g+=`<path d="M${f1(xx-10*k-3)},${f1(yy-2)} q${f1(4+6*k)},${f1(-10-10*k)} ${f1(10+12*k)},0" fill="none" stroke="#dfe6ea" stroke-width="2.4" opacity="${f1((1-k)*.9*10)/10}"/>`}}
  return `<g transform="translate(${f1(x)},${f1(y)}) scale(${s}) rotate(${tilt})">${g}</g>`;
}
// top view (from above) at center cx,cy radius R. squash for tilt
function umbrellaTop({cx,cy,R=330,rot=0,sx=1,sy=1,t=0,op=1}){
  const n=8; let g=`<ellipse cx="18" cy="34" rx="${R*1.02}" ry="${R*1.0}" fill="#1b120c" opacity=".35" filter="url(#b22)"/>`;
  const pts=[];for(let i=0;i<n;i++){const a=i/n*Math.PI*2;pts.push([Math.cos(a)*R,Math.sin(a)*R])}
  for(let i=0;i<n;i++){const [ax,ay]=pts[i],[bx,by]=pts[(i+1)%n];const mx=(ax+bx)/2*.9,my=(ay+by)/2*.9;
    g+=`<path d="M0,0 L${f1(ax)},${f1(ay)} Q${f1(mx)},${f1(my)} ${f1(bx)},${f1(by)}Z" fill="${i%2?'#141417':'#1f1f23'}"/>`}
  g+=`<circle r="${R}" fill="url(#canopyTop)" opacity=".75" style="mix-blend-mode:screen"/>`;
  for(let i=0;i<n;i++){const [ax,ay]=pts[i];g+=`<line x1="0" y1="0" x2="${f1(ax)}" y2="${f1(ay)}" stroke="#45454d" stroke-width="3"/><circle cx="${f1(ax)}" cy="${f1(ay)}" r="6" fill="#b6b9bf"/>`}
  // re-cut the scalloped edge (cover outside) by drawing nothing; add rim highlight
  g+=`<circle r="14" fill="#9a9da4"/><circle r="6" fill="#e3e5e8"/>`;
  // drops landing on canopy: tiny rings
  g+=ripples(t,0,0,R*.9,R*.9,{seed:91,n:22,period:.7,max:18,col:'#c9ced6',op:.55,w:2});
  return `<g transform="translate(${f1(cx)},${f1(cy)}) rotate(${rot}) scale(${sx},${sy})" opacity="${op}">${g}</g>`;
}

// ---- text inserts (notes, slips, labels). Text is real SVG text, so Malayalam renders with the bundled fonts ----
// paper note / slip / letter. lines = ['line 1','line 2']; hand=true uses a looser handwritten feel (slight rotation per line)
function noteCard(x,y,lines,{w=520,h=null,rot=-4,size=46,font='Manjari',col='#2b2420',paper='#f6efe0',lineGap=1.5,ruled=true,hand=true,reveal=1}={}){
  const H=h||Math.max(220,lines.length*size*lineGap+120);
  let g=`<rect x="${-w/2+14}" y="${-H/2+22}" width="${w}" height="${H}" rx="8" fill="#000" opacity=".28" filter="url(#b8)"/><rect x="${-w/2}" y="${-H/2}" width="${w}" height="${H}" rx="8" fill="${paper}"/>`;
  if(ruled) for(let yy=-H/2+60+size;yy<H/2-20;yy+=size*lineGap) g+=`<line x1="${-w/2+30}" y1="${yy+8}" x2="${w/2-30}" y2="${yy+8}" stroke="#9fb4c8" stroke-width="2" opacity=".5"/>`;
  const shown=Math.ceil(lines.length*clamp(reveal));
  lines.slice(0,shown).forEach((l,i)=>{const yy=-H/2+60+size+i*size*lineGap;
    g+=`<text x="${-w/2+44}" y="${yy}" font-family="${font}" font-weight="700" font-size="${size}" fill="${col}" transform="rotate(${hand?f1((i%2?.6:-.5)):0} ${-w/2+44} ${yy})">${l}</text>`});
  g+=`<rect x="${-w/2}" y="${-H/2}" width="${w}" height="${H}" rx="8" fill="url(#shadeX)" opacity=".5"/>`;
  return `<g transform="translate(${f1(x)},${f1(y)}) rotate(${rot})">${g}</g>`;
}
// wall calendar page (front view). flip 0..1 lifts the top page (`day`) up and away to show `next`
function calendarPage(x,y,{top='',day='',next='',flip=0,circle=0,s=1,brand=''}={}){
  const page=d=>`<rect x="-170" y="-40" width="340" height="360" fill="#fbf7ee"/><rect x="-170" y="-40" width="340" height="360" fill="url(#shadeX)" opacity=".35"/><text x="0" y="40" text-anchor="middle" font-family="Manjari" font-weight="700" font-size="44" fill="#2b2420">${top}</text><text x="0" y="250" text-anchor="middle" font-family="Quicksand" font-weight="700" font-size="190" fill="#b3202a">${d}</text>`;
  let g=`<rect x="-176" y="-130" width="352" height="460" rx="6" fill="#000" opacity=".25" filter="url(#b8)"/>`;
  g+=page(next||day);
  if(circle>0) g+=`<ellipse cx="0" cy="186" rx="118" ry="96" fill="none" stroke="#c0392b" stroke-width="9" stroke-linecap="round" stroke-dasharray="${f1(680*circle)} 800" transform="rotate(-80 0 186)"/>`;
  const k=easeIn(clamp(flip));
  if(k<1) g+=`<g transform="translate(0,-40) scale(1,${f1((1-k)*1000)/1000}) translate(0,40)">${page(day)}<rect x="-170" y="-40" width="340" height="360" fill="#000" opacity="${f1(k*.3*100)/100}"/></g>`;
  g+=`<rect x="-176" y="-136" width="352" height="100" fill="#b3202a"/><rect x="-176" y="-40" width="352" height="6" fill="#000" opacity=".2"/><text x="0" y="-72" text-anchor="middle" font-family="Manjari" font-weight="700" font-size="40" fill="#fff">${brand}</text><circle cx="0" cy="-150" r="10" fill="#555"/>`;
  return `<g transform="translate(${f1(x)},${f1(y)}) scale(${s})">${g}</g>`;
}

// ================= v2 theme props =================
// Assigned to window.* so a story.js with its own `const dustbin = …` still loads.
(()=>{
const esc=v=>String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const stack=f=>`${f},'Mukta Malar',Manjari,sans-serif`;
let ctx; const textW=(t,size,font,wt=700)=>{ctx??=document.createElement('canvas').getContext('2d'); ctx.font=`${wt} ${size}px ${stack(font)}`; return ctx.measureText(t).width};
const at=(x,y,s,rot,g,extra='')=>`<g transform="translate(${f1(x)},${f1(y)}) rotate(${rot}) scale(${s})" ${extra}>${g}</g>`;

// floating remark (gossip, body-shaming, superstition). blur px-ish 0..n, strike 0..1 draws a line through it
window.whisperTag=function(x,y,text,{op=1,rot=0,size=44,font='Manjari',col='#fff4e4',blur=0,strike=0}={}){
  const w=textW(text,size,font)+size*1.5, h=size*1.9, id=uid('wt');
  let g=blur>0?`<filter id="${id}" x="-40%" y="-80%" width="180%" height="260%"><feGaussianBlur stdDeviation="${blur}"/></filter>`:'';
  let b=`<rect x="${f1(-w/2)}" y="${f1(-h/2)}" width="${f1(w)}" height="${f1(h)}" rx="${f1(h/2)}" fill="#1b0f0a" opacity=".58"/><text x="0" y="${f1(size*.34)}" text-anchor="middle" font-family="${stack(font)}" font-weight="700" font-size="${size}" fill="${col}">${esc(text)}</text>`;
  if(strike>0) b+=`<path d="M${f1(-w/2+size*.5)},2 l${f1((w-size)*clamp(strike))},-6" stroke="#e0523f" stroke-width="${f1(size*.13)}" stroke-linecap="round"/>`;
  return at(x,y,1,rot,g+(blur>0?`<g filter="url(#${id})">${b}</g>`:b),`opacity="${op}"`);
};

// wall mirror centred on x,y. reflection = SVG in mirror-centre coordinates, clipped to the glass
window.mirrorFrame=function(x,y,{w=440,h=640,reflection='',rot=0,s=1,crack=0}={}){
  const cp=uid('mr'), gl=uid('mg'), L=-w/2, T=-h/2, rx=Math.min(w,h)*.08;
  let g=`<rect x="${L-24}" y="${T-14}" width="${w+68}" height="${h+68}" rx="${rx+20}" fill="#000" opacity=".3" filter="url(#b14)"/><rect x="${L-34}" y="${T-34}" width="${w+68}" height="${h+68}" rx="${rx+24}" fill="url(#woodG)"/><rect x="${L-10}" y="${T-10}" width="${w+20}" height="${h+20}" rx="${rx+8}" fill="#3a2414"/>`;
  g+=`<clipPath id="${cp}"><rect x="${L}" y="${T}" width="${w}" height="${h}" rx="${rx}"/></clipPath><linearGradient id="${gl}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dbe7e6"/><stop offset="1" stop-color="#8fa3a6"/></linearGradient>`;
  g+=`<g clip-path="url(#${cp})"><rect x="${L}" y="${T}" width="${w}" height="${h}" fill="url(#${gl})"/>${reflection}<path d="M${L},${T+h*.34} L${L+w*.52},${T} L${L+w*.74},${T} L${L},${T+h*.5}Z M${L+w*.5},${T+h} L${L+w},${T+h*.66} L${L+w},${T+h*.74} L${L+w*.62},${T+h}Z" fill="#fff" opacity=".13"/>`;
  if(crack>0){const P0=[w*.16,-h*.18], E=[[-.5,-.36],[.5,-.3],[.5,.12],[.05,.5],[-.5,.2],[-.12,-.5]];
    g+=`<g stroke="#f4fbff" stroke-width="3" fill="none" opacity=".85">`+E.map(([u,v],i)=>{const k=clamp(crack), ex=lerp(P0[0],u*w,k), ey=lerp(P0[1],v*h,k);return `<path d="M${f1(P0[0])},${f1(P0[1])} L${f1((P0[0]+ex)/2+(i%2?14:-12))},${f1((P0[1]+ey)/2+(i%3?-10:12))} L${f1(ex)},${f1(ey)}"/>`}).join('')+`</g>`}
  g+=`</g><rect x="${L}" y="${T}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="#c99a35" stroke-width="5" opacity=".8"/>`;
  return at(x,y,s,rot,g);
};

// drishti bundle. x,y = the nail it hangs from
window.lemonChilli=function(x,y,t,{s=1,sway=1}={}){
  const a=Math.sin(t*1.7)*5*sway;
  let g=`<circle r="7" fill="#555"/><line x1="0" y1="0" x2="0" y2="262" stroke="#2a2320" stroke-width="4"/>`;
  // lemon on top, chillies threaded through their middles, charcoal at the bottom
  g+=`<ellipse cx="0" cy="70" rx="38" ry="34" fill="#e6c52e"/><ellipse cx="-12" cy="58" rx="13" ry="9" fill="#fff6b0" opacity=".75"/><path d="M-28,87 Q0,110 28,87" fill="none" stroke="#b08f16" stroke-width="6" opacity=".6"/>`;
  for(let i=0;i<7;i++){const yy=118+i*19, m=i%2?1:-1, rot=m*(7+(i%3)*4);
    g+=`<g transform="translate(${m*5},${yy}) rotate(${rot}) scale(${m},1)"><path d="M-48,-4 C-24,-15 24,-12 62,8 C26,9 -18,12 -48,7 Q-55,1 -48,-4Z" fill="${i%2?'#3f8f2e':'#4f9f34'}"/><path d="M-38,-4 C-14,-9 16,-6 42,3" fill="none" stroke="#b5e08c" stroke-width="2.6" stroke-linecap="round" opacity=".8"/><path d="M-50,1 q-12,-2 -16,-12" fill="none" stroke="#6d7a2c" stroke-width="6" stroke-linecap="round"/></g>`}
  g+=`<path d="M-24,252 L-8,238 L14,242 L26,258 L12,278 L-14,276Z" fill="#17120f"/><path d="M-12,250 L4,246 L8,256Z" fill="#4a3d36"/>`;
  return at(x,y,s,f1(a),g);
};

// nilavilakku. x,y = base on the floor/table; about 380 px tall at s=1
window.vilakku=function(x,y,t,{s=1,lit=true}={}){
  let g=`<ellipse cx="0" cy="2" rx="120" ry="18" fill="#000" opacity=".3" filter="url(#b8)"/><path d="M-96,0 C-90,-26 -52,-30 -26,-44 L26,-44 C52,-30 90,-26 96,0 Q0,16 -96,0Z" fill="url(#brassG)"/>`;
  g+=`<path d="M-18,-44 C-8,-90 -30,-112 -14,-134 C-6,-170 -12,-200 -10,-236 L10,-236 C12,-200 6,-170 14,-134 C30,-112 8,-90 18,-44Z" fill="url(#brassG)"/>`;
  g+=[-134,-200].map(yy=>`<ellipse cx="0" cy="${yy}" rx="26" ry="10" fill="url(#brassG)"/>`).join('');
  g+=`<path d="M-92,-262 Q-80,-226 0,-226 Q80,-226 92,-262Z" fill="url(#brassG)"/><ellipse cx="0" cy="-262" rx="92" ry="14" fill="#8a6420"/><ellipse cx="0" cy="-264" rx="72" ry="9" fill="#5a3d10"/>`;
  g+=`<path d="M-9,-264 L-6,-322 C-20,-336 -10,-352 0,-372 C10,-352 20,-336 6,-322 L9,-264Z" fill="url(#brassG)"/>`;
  if(lit){let fl='';[[-86,0],[0,1.9],[86,3.7]].forEach(([fx,p])=>{const k=1+.12*Math.sin(t*11+p)+.08*Math.sin(t*23+p*2), yy=fx?-266:-270, dx=Math.sin(t*7+p)*3;
      fl+=glow(fx,yy-24,70*k,.9)+`<path d="M${fx},${yy} C${fx-16},${yy-14} ${f1(fx-6+dx)},${f1(yy-30*k)} ${f1(fx+dx)},${f1(yy-54*k)} C${f1(fx+6+dx)},${f1(yy-30*k)} ${fx+16},${yy-14} ${fx},${yy}Z" fill="#ffc04a"/><ellipse cx="${fx}" cy="${yy-13}" rx="5" ry="11" fill="#fff3c4"/>`});g+=fl}
  return at(x,y,s,0,g);
};

// phone screen with a chat / forward. lines = strings (one bubble each). centred on x,y
window.phoneCard=function(x,y,lines,{title='Family Group',time='9:41',w=520,h=920,s=1,rot=0,font='Manjari'}={}){
  const L=-w/2, T=-h/2, cp=uid('ph'), size=36, maxW=w-120;
  let g=`<rect x="${L+14}" y="${T+24}" width="${w}" height="${h}" rx="64" fill="#000" opacity=".35" filter="url(#b14)"/><rect x="${L}" y="${T}" width="${w}" height="${h}" rx="64" fill="#15151a"/>`;
  g+=`<clipPath id="${cp}"><rect x="${L+16}" y="${T+16}" width="${w-32}" height="${h-32}" rx="50"/></clipPath><g clip-path="url(#${cp})"><rect x="${L}" y="${T}" width="${w}" height="${h}" fill="#e8ded0"/><rect x="${L}" y="${T}" width="${w}" height="150" fill="#1f6b5c"/>`;
  g+=`<text x="${L+48}" y="${T+52}" font-family="Quicksand" font-weight="700" font-size="26" fill="#fff">${esc(time)}</text><circle cx="${L+74}" cy="${T+106}" r="28" fill="#cfe3dc"/><text x="${L+118}" y="${T+118}" font-family="${stack(font)}" font-weight="700" font-size="34" fill="#fff">${esc(title)}</text>`;
  let yy=T+184;
  for(const line of lines){
    const rows=[]; let cur='';
    for(const word of String(line).split(' ')){const n=cur?cur+' '+word:word; if(cur&&textW(n,size,font)>maxW){rows.push(cur);cur=word}else cur=n}
    rows.push(cur);
    const bw=Math.min(maxW,Math.max(...rows.map(r=>textW(r,size,font))))+48, bh=rows.length*size*1.45+30;
    g+=`<rect x="${L+36}" y="${f1(yy)}" width="${f1(bw)}" height="${f1(bh)}" rx="24" fill="#fff"/>`+rows.map((r,i)=>`<text x="${L+60}" y="${f1(yy+15+size*1.05+i*size*1.45)}" font-family="${stack(font)}" font-weight="700" font-size="${size}" fill="#24201d">${esc(r)}</text>`).join('');
    yy+=bh+20;
  }
  g+=`</g><rect x="-60" y="${T+28}" width="120" height="26" rx="13" fill="#15151a"/>`;
  return at(x,y,s,rot,g);
};

// waste bin, x,y = bottom centre, about 330 px tall. open + lidAng (deg) swings the lid
window.dustbin=function(x,y,{s=1,col='#2f7d52',label='',open=false,lidAng=-62}={}){
  let g=`<ellipse cx="0" cy="2" rx="140" ry="18" fill="#000" opacity=".3" filter="url(#b8)"/><path d="M-112,-270 L112,-270 L92,0 Q0,12 -92,0Z" fill="${col}"/><path d="M-112,-270 L112,-270 L92,0 Q0,12 -92,0Z" fill="url(#shadeX)"/>`;
  g+=[-52,0,52].map(xx=>`<path d="M${xx},-240 L${xx*.85},-24" stroke="#000" stroke-opacity=".18" stroke-width="10" stroke-linecap="round"/>`).join('');
  if(open) g+=`<ellipse cx="0" cy="-270" rx="112" ry="16" fill="#17201b"/>`;
  g+=`<g transform="rotate(${open?lidAng:0} -122 -274)"><rect x="-122" y="-302" width="244" height="34" rx="14" fill="${col}"/><rect x="-122" y="-302" width="244" height="12" rx="6" fill="#fff" opacity=".18"/><rect x="-34" y="-318" width="68" height="20" rx="8" fill="${col}"/></g>`;
  if(label) g+=`<rect x="-78" y="-170" width="156" height="64" rx="10" fill="#f6f0e2"/><text x="0" y="-127" text-anchor="middle" font-family="${stack('Manjari')}" font-weight="700" font-size="${f1(Math.min(34,140*34/Math.max(1,textW(label,34,'Manjari'))))}" fill="#2b2420">${esc(label)}</text>`;
  return at(x,y,s,0,g);
};

// type: 'wrapper' | 'bottle' | 'cup'. x,y = where it touches the ground
window.litterProp=function(x,y,{type='wrapper',s=1,rot=0,col}={}){
  let g=`<ellipse cx="0" cy="2" rx="52" ry="8" fill="#000" opacity=".25" filter="url(#b4)"/>`;
  if(type==='bottle') g+=`<g opacity=".88"><path d="M-70,-38 Q-40,-48 -14,-34 Q4,-46 40,-38 L56,-30 L72,-28 L72,-12 L56,-10 L40,-2 Q4,6 -14,-6 Q-40,6 -70,-2 Q-80,-20 -70,-38Z" fill="${col||'#a9dbe3'}"/><rect x="-44" y="-38" width="34" height="34" fill="#2f6fb0"/><rect x="70" y="-29" width="14" height="18" rx="3" fill="#d84a3a"/><path d="M-62,-32 Q-20,-40 36,-32" stroke="#fff" stroke-width="5" fill="none" opacity=".8"/></g>`;
  else if(type==='cup') g+=`<g transform="rotate(-78 0 -28)"><path d="M-30,-64 L30,-64 L22,6 L-22,6Z" fill="${col||'#f1ece0'}"/><path d="M-27,-40 L27,-40 L24,-16 L-24,-16Z" fill="#b5542f"/><ellipse cx="0" cy="-64" rx="31" ry="8" fill="#c9c2b2"/></g>`;
  else g+=`<path d="M-58,-6 L-44,-38 L-20,-26 L4,-48 L24,-28 L56,-34 L44,-12 L60,2 L20,-4 L-4,6 L-28,-6Z" fill="${col||'#d8452f'}"/><path d="M-44,-38 L-20,-12 L4,-48 L12,-10 L56,-34" stroke="#fff" stroke-width="3" fill="none" opacity=".55"/><path d="M-20,-12 L20,-4 L-4,6Z" fill="#f2c94c"/>`;
  return at(x,y,s,rot,g);
};

// noise arcs leaving x,y toward dir (1 right, -1 left)
window.hornWaves=function(x,y,t,{s=1,dir=1,op=.9,col='#ffe9b0'}={}){
  let g='';
  for(let i=0;i<4;i++){const p=(t*1.4+i/4)%1, r=30+p*190;
    g+=`<path d="M${f1(r*.766)},${f1(-r*.643)} A${f1(r)},${f1(r)} 0 0 1 ${f1(r*.766)},${f1(r*.643)}" fill="none" stroke="${col}" stroke-width="${f1(14*(1-p)+3)}" stroke-linecap="round" opacity="${f1(op*(1-p)*Math.min(1,p*6)*100)/100}"/>`}
  return `<g transform="translate(${f1(x)},${f1(y)}) scale(${dir<0?-s:s},${s})">${g}</g>`;
};
})();

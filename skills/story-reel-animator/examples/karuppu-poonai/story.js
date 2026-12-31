// கருப்புப் பூனை — a black cat "crosses" Paatti's path; her granddaughter asks what happens to the cat.
// Arc 2 (casual habit -> quiet flip): belief · her errand waits · the child's question · payoff "பாவம் பூனை."
// NOTE: there is no recorded voice-over. vo/stt.json holds placeholder timings; record or generate the voice,
// make a real stt.json, re-run tools/align.py and adjust the shot times.
// S1 hook: cat walks across, up close · S2 Paatti stops · S3 the question · S4 she smiles · S5 end card

const PAATTI={x:330,y:560,s:.85,skin:'deep',saree:'#6f8f7a',sareeD:'#54705d',blouse:'#7a3b52',blouseD:'#5c2a3d'};
const PAAPA={x:760,y:810,s:.9,skin:'medium'};
const light=()=>grade('#ffe2b0','#4a2a18',.25);

function s1(T,t){
  const cam={z:lerp(1.75,1.6,ease(ramp(T,0,3.3))),cx:540,cy:1430};
  let g=layer(cam,.8,`<g filter="url(#b4)">${streetBusStop(t,{mood:'day'})}</g>`);
  g+=layer(cam,1,blackCat(lerp(250,720,ramp(T,0,3.3)),1530,t,{s:1.25,walk:1}));
  return g+light();
}
function s2(T,t){
  const cam={z:lerp(1.05,1.11,ease(ramp(T,0,3))),cx:540,cy:1180};
  let g=layer(cam,.8,`<g filter="url(#b4)">${sitoutFront(t)}</g>`);
  g+=layer(cam,1,elder(Object.assign({},PAATTI,{expr:'worry',look:'side-right',stick:true,blink:blinkAt(t,[4.6])}))
    +blackCat(lerp(700,860,ramp(T,0,3)),1530,t,{s:.95,walk:1}));
  return g+light();
}
function s3(T,t){
  const cam={z:lerp(1.05,1.12,ease(ramp(T,0,5))),cx:540,cy:1180};
  let g=layer(cam,.8,`<g filter="url(#b4)">${sitoutFront(t)}</g>`);
  g+=layer(cam,1,elder(Object.assign({},PAATTI,{expr:'firm',look:'side-right',blink:blinkAt(t,[8.2])}))
    +girl(Object.assign({},PAAPA,{lookX:-1,lookY:-.6,headTilt:-7,blink:blinkAt(t,[7.1,9.6])}))
    +blackCat(555,1530,t,{s:.62,dir:-1}));
  return g+light();
}
function s4(T,t){
  const cam={z:lerp(1.3,1.38,ease(ramp(T,0,2.2))),cx:525,cy:960};
  let g=layer(cam,.8,`<g filter="url(#b8)">${sitoutFront(t)}</g>`);
  g+=layer(cam,1,elder(Object.assign({},PAATTI,{smile:ramp(T,.2,.9),look:'side-right'}))+girl(PAAPA));
  return g+light();
}
function s5(T,t){
  const cam={z:lerp(1.3,1.2,ease(ramp(T,0,3))),cx:540,cy:1300};
  let g=layer(cam,.8,`<g filter="url(#b4)">${sitoutFront(t,{mood:'evening'})}</g>`);
  g+=layer(cam,1,blackCat(540,1530,t,{s:1.3}));
  return g+light();
}

window.STORY={
  dur:16.5, voOffset:0.3, dissolve:0.4, captions:'native',
  shots:[{a:0,b:3.6,f:s1},{a:3.6,b:6.6,f:s2},{a:6.6,b:11.6,f:s3},{a:11.6,b:14.3,f:s4},{a:14.3,b:16.5,f:s5}],
  title:{native:'பாவம் பூனை',en:'Paavam Poonai',meaning:'poor cat',handle:'',at:14.7}
};

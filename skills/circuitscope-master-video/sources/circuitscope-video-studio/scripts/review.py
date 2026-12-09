#!/usr/bin/env python3
"""Validate Tamil/English script, scene timings and engineering red flags."""
import argparse, json, pathlib, re, sys, math

RED_FLAGS={
 'free energy':'Check conservation of energy; no perpetual-motion claims',
 '100% efficient':'Efficiency claims need measured, bounded evidence',
 'zero losses':'Electrical and mechanical losses cannot generally be assumed zero',
 'motor always returns power':'Regeneration requires suitable operating conditions and energy-return path',
 'all motors generate electricity':'Distinguish machine behavior and power-electronics/regenerative path',
}
REPLACEMENTS={ 'V F D':'VFD','I O T':'IoT','K W H':'kWh','k w h':'kWh'}

def review(plan,auto_typography=False):
    errs=[];warn=[]; changed=0
    if not isinstance(plan.get('scenes'),list) or not plan['scenes']:
        return ['Missing nonempty scenes array'],[],0
    total=0
    for i,sc in enumerate(plan['scenes'],1):
        d=sc.get('duration');
        if not isinstance(d,(int,float)) or isinstance(d,bool) or not math.isfinite(d) or d<=0:
            errs.append(f'Scene {i}: invalid duration');continue
        total+=d
        for k in ('narration_ta','caption_en','title','visual'):
            if not isinstance(sc.get(k),str) or not sc[k].strip(): errs.append(f'Scene {i}: missing {k}')
        visual=sc.get('visual','').lower()
        known={'motor','generator','vfd','pcb','circuit','electronics','microchip','iot','network','sensor','automation','robotics','gear','energy','electricity','waveform','generic','custom'}
        if visual not in known and not (sc.get('image') or sc.get('video')):errs.append(f'Scene {i}: unsupported visual; supply custom layers, an image or a video instead of generic fallback')
        if visual=='custom' and not (sc.get('image') or sc.get('video')):
            layers=sc.get('layers')
            if not isinstance(layers,list) or not layers:errs.append(f'Scene {i}: custom visual needs nonempty layers')
            else:
                for layer in layers:
                    kind=layer.get('kind');coords=layer.get('coords',[])
                    if kind not in ('rect','ellipse','line','arrow','text') or len(coords)!=(2 if kind=='text' else 4) or not all(isinstance(x,(int,float)) and math.isfinite(x) and 0<=x<=1 for x in coords):errs.append(f'Scene {i}: invalid custom layer coordinates/type')
                    if kind=='text' and not layer.get('text'):errs.append(f'Scene {i}: custom text missing')
                    keys=layer.get('keyframes',[]);last=-1
                    for key in keys:
                        kt=key.get('t'); kc=key.get('coords',[])
                        if not isinstance(kt,(int,float)) or not math.isfinite(kt) or kt<=last or not 0<=kt<=d or len(kc)!=len(coords) or not all(isinstance(x,(int,float)) and math.isfinite(x) and 0<=x<=1 for x in kc):errs.append(f'Scene {i}: invalid custom keyframe')
                        else:last=kt
        ta=sc.get('narration_ta','');en=sc.get('caption_en','');title=sc.get('title','')
        if ta and not re.search(r'[\u0b80-\u0bff]',ta):warn.append(f'Scene {i}: narration lacks Tamil script')
        if len(en)>60: warn.append(f'Scene {i}: English subtitle is {len(en)} chars; it will be split into several 2-line cues (max ~30 chars/line)')
        if len(ta)>d*19:warn.append(f'Scene {i}: Tamil text may be too long for {d}s; the supplied narration audio decides the real timing')
        for issue,desc in RED_FLAGS.items():
            if issue in (' '.join([ta,en,title]).lower()):warn.append(f'Scene {i}: {desc}')
        if auto_typography:
            for k in ('caption_en','title'):
                old=sc.get(k,'');new=old
                for incorrect,correct in REPLACEMENTS.items():new=new.replace(incorrect,correct)
                if old!=new:sc[k]=new;changed+=1
    if total<3:warn.append('Very short video; verify it matches the request')
    return errs,warn,changed

def main():
    ap=argparse.ArgumentParser();ap.add_argument('plan');ap.add_argument('--apply-safe-typography',action='store_true');ap.add_argument('--output');a=ap.parse_args()
    p=pathlib.Path(a.plan);plan=json.loads(p.read_text(encoding='utf-8'))
    errs,warns,num=review(plan,a.apply_safe_typography)
    if a.apply_safe_typography:
        dest=pathlib.Path(a.output or a.plan);dest.write_text(json.dumps(plan,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print(json.dumps({'errors':errs,'warnings':warns,'safe_typography_fixes':num},ensure_ascii=False,indent=2))
    if errs:sys.exit(1)
if __name__=='__main__':main()

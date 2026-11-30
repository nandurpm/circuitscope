#!/usr/bin/env python3
"""Validate Tamil/English script, scene timings and engineering red flags."""
import argparse, json, pathlib, re, sys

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
        if not isinstance(d,(int,float)) or isinstance(d,bool) or d<=0:
            errs.append(f'Scene {i}: invalid duration');continue
        total+=d
        for k in ('narration_ta','caption_en','title','visual'):
            if not isinstance(sc.get(k),str) or not sc[k].strip(): errs.append(f'Scene {i}: missing {k}')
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
    if total>48.8: errs.append(f'Main video {total:.2f}s + 1.2s logo outro exceeds the 50 s CircuitScope maximum (limit for the main part: 48.8 s)')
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

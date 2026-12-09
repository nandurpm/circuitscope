#!/usr/bin/env python3
"""Procedural animated engineering motion graphics (2.5D, ILLUSTRATIVE - not photoreal), plus user-supplied video/image backdrops.
CircuitScope Version 4: colours come from the central design system (design/circuitscope_design.json). LIGHT MODE is the default;
pass theme='dark_cinematic' (or any other theme name) only when the video prompt or subject requires it.
Not photorealistic AI video or a physical simulation. FFmpeg encodes the frames.
"""
import math, pathlib, shutil, subprocess, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps

W,H=540,960   # half-scale working canvas; encoder upsamples to 1080x1920

_MASTER_SCRIPTS=pathlib.Path(__file__).resolve().parents[3]/'scripts'
if _MASTER_SCRIPTS.is_dir() and str(_MASTER_SCRIPTS) not in sys.path:sys.path.insert(0,str(_MASTER_SCRIPTS))
try:
    import cs_design
except ImportError:      # stand-alone copy of this folder: embedded light-mode defaults identical to the design system
    cs_design=None

_LIGHT=dict(bg_primary='#FFFFFF',bg_secondary='#F8FAFC',surface='#E2E8F0',text='#0F172A',accent_technical='#2563EB',accent_brand='#059669',warn='#D97706',grid_line='#E2E8F0')

def _rgb(h):h=h.lstrip('#');return tuple(int(h[i:i+2],16) for i in (0,2,4))
def _mix(a,b,t):return tuple(int(round(a[i]*(1-t)+b[i]*t)) for i in range(3))

def make_palette(theme=None):
    """Derive every drawing colour from the theme tokens so any theme stays internally consistent."""
    tk=cs_design.theme_tokens(theme) if cs_design else dict(_LIGHT,name='light')
    bg,bg2,sf,tx=_rgb(tk['bg_primary']),_rgb(tk['bg_secondary']),_rgb(tk['surface']),_rgb(tk['text'])
    P=dict(name=tk.get('name','light'),bg_top=bg,bg_bot=bg2,grid=_rgb(tk['grid_line']),text=tx,muted=_mix(tx,bg,.45),
           accent=_rgb(tk['accent_technical']),brand=_rgb(tk['accent_brand']),warn=_rgb(tk['warn']),
           box=sf,box_dark=_mix(sf,tx,.18),line=_mix(sf,tx,.38),steel=_mix(sf,tx,.25),steel_dark=_mix(sf,tx,.5),steel_hi=_mix(sf,bg,.55),
           shadow=_mix(bg,tx,.16),header=bg2,track=sf)
    P['light']=(cs_design.is_light(P['name']) if cs_design else True)
    return P

PAL=make_palette()
_FONT_CACHE={}

def get_font(size,role='title'):
    key=(size,role)
    if key in _FONT_CACHE:return _FONT_CACHE[key]
    f=None
    if cs_design:
        info=cs_design.resolve_font(role)
        if info['path']:
            try:f=ImageFont.truetype(info['path'],size)
            except Exception:f=None
    if f is None:
        for n in ('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf','/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf'):
            if pathlib.Path(n).exists():f=ImageFont.truetype(n,size);break
    _FONT_CACHE[key]=f or ImageFont.load_default()
    return _FONT_CACHE[key]

FONT=FONT_L=FONT_XL=FONT_SM=None
def _load_fonts():
    global FONT,FONT_L,FONT_XL,FONT_SM
    FONT=get_font(22,'label'); FONT_L=get_font(38,'title'); FONT_XL=get_font(48,'title'); FONT_SM=get_font(14,'subtitle')
_load_fonts()

BASE=None
def background():
    im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im)
    t,b=PAL['bg_top'],PAL['bg_bot']
    for y in range(H):
        u=y/H
        d.line([(0,y),(W,y)],fill=_mix(t,b,u))
    for x in range(0,W,42):d.line([(x,300),(x,H-200)],fill=PAL['grid'],width=1)
    for y in range(300,H-200,42):d.line([(0,y),(W,y)],fill=PAL['grid'],width=1)
    return im

def set_theme(theme=None):
    """Select the visual theme for subsequent renders (default: light)."""
    global PAL,BASE
    PAL=make_palette(theme);BASE=background();_load_fonts()
    return PAL['name']
set_theme(None)

def text_lines(txt,width,font):
    dummy=ImageDraw.Draw(BASE)
    words=txt.split();res=[];line=''
    for word in words:
        temp=(line+' '+word).strip()
        if dummy.textbbox((0,0),temp,font=font)[2]>width and line:
            res.append(line);line=word
        else:line=temp
    if line:res.append(line)
    return res[:3]

def glow_lines(img,strokes,accent=None):
    accent=accent or PAL['accent']
    overlay=Image.new('RGBA',img.size,(0,0,0,0)); d=ImageDraw.Draw(overlay)
    for xy,w in strokes:d.line(xy,fill=tuple(accent)+(180,),width=w,joint='curve')
    blurred=overlay.filter(ImageFilter.GaussianBlur(11 if not PAL['light'] else 5))   # restrained glow in light mode
    img.paste(blurred,(0,0),blurred);img.paste(overlay,(0,0),overlay)

# ---- illustrative scene drawings (coordinates in the 540x960 half-scale canvas; technical zone y~300..740) ----
def draw_pcb(draw,t):
    dy=30
    boxes=[(110,275+dy,192,363+dy),(315,390+dy,409,477+dy),(143,580+dy-30,235,664+dy-30),(335,668+dy-30,407,740+dy-30)]
    for x0,y0,x1,y1 in boxes:
        draw.rounded_rectangle((x0,y0,x1,y1),radius=10,fill=PAL['box_dark'] if not PAL['light'] else PAL['steel_hi'],outline=PAL['accent'],width=3)
        for yy in range(y0+8,y1-8,12):
            draw.rectangle((x0-9,yy,x0,yy+5),fill=PAL['warn'])
            draw.rectangle((x1,yy,x1+9,yy+5),fill=PAL['warn'])
    links=[((193,320+dy),(259,320+dy),(259,432+dy),(315,432+dy)),((185,365+dy),(185,520+dy),(190,550+dy)),((409,431+dy),(455,431+dy),(455,664+dy),(408,664+dy)),((236,594+dy),(300,594+dy),(300,671+dy),(335,671+dy))]
    for i,pts in enumerate(links):
        draw.line(pts,fill=PAL['line'],width=7,joint='curve')
        phase=(t*.55+i*.29)%1
        segs=list(pts)
        a=segs[int(phase*(len(segs)-1))];b=segs[min(len(segs)-1,int(phase*(len(segs)-1))+1)]
        u=(phase*(len(segs)-1))%1
        x=a[0]+(b[0]-a[0])*u;y=a[1]+(b[1]-a[1])*u
        draw.ellipse((x-9,y-9,x+9,y+9),fill=PAL['brand'])
    draw.text((151,309+dy),'MCU',fill=PAL['text'],font=FONT_SM)
    draw.text((352,428+dy),'SENSOR',fill=PAL['text'],anchor='mm',font=FONT_SM)

def draw_motor(draw,t):
    # Stylized depth cues: cylinder housing, endbell, cooling fins, spinning rotor and shaft. Illustrative, not a CAD model.
    draw.ellipse((100,560,450,610),fill=PAL['shadow'])
    draw.rounded_rectangle((132,420,426,572),radius=29,fill=PAL['steel'],outline=PAL['steel_dark'],width=3)
    draw.polygon([(132,426),(166,401),(415,401),(426,426)],fill=PAL['steel_hi'])
    for i in range(11):
        x=165+i*22
        draw.line([(x,432),(x+5,566)],fill=PAL['steel_dark'],width=8)
        draw.line([(x+4,432),(x+9,555)],fill=PAL['steel_hi'],width=2)
    draw.ellipse((71,419,213,577),fill=PAL['box'],outline=PAL['accent'],width=5)
    draw.ellipse((85,436,197,562),fill=PAL['steel_hi'],outline=PAL['steel_dark'],width=4)
    cx,cy=141,500
    for k in range(5):
        a=t*4.4+2*math.pi*k/5
        pts=[(cx+12*math.cos(a),cy+12*math.sin(a)),(cx+45*math.cos(a-.35),cy+45*math.sin(a-.35)),(cx+37*math.cos(a+.45),cy+37*math.sin(a+.45))]
        draw.polygon(pts,fill=PAL['accent'])
    draw.ellipse((cx-14,cy-14,cx+14,cy+14),fill=PAL['text'])
    draw.polygon([(426,470),(498,460),(498,518),(426,530)],fill=PAL['steel_dark'])
    draw.line([(456,464),(490,464)],fill=PAL['steel_hi'],width=6)
    # Regeneration is a conditional energy-path illustration, not a claim all motors regenerate.
    for i in range(3):
        x=70+int(((t*.30+i*.33)%1)*390)
        draw.ellipse((x-6,677-6,x+6,677+6),fill=PAL['warn'])
    draw.line([(76,676),(467,676)],fill=PAL['line'],width=3)
    draw.polygon([(456,666),(472,677),(456,688)],fill=PAL['brand'])

def draw_iot(draw,t):
    pts=[(264,466),(116,358),(435,337),(110,658),(436,649),(269,735)]
    for x,y in pts[1:]:draw.line((pts[0],(x,y)),fill=PAL['line'],width=3)
    for i,(x,y) in enumerate(pts):
        r=43 if i==0 else 31
        draw.ellipse((x-r,y-r,x+r,y+r),fill=PAL['box'],outline=PAL['accent'],width=3)
        for mul in [1.25,1.6]:
            rr=r*mul+7*math.sin(t*2+i)
            draw.arc((x-rr,y-rr,x+rr,y+rr),start=int(t*30+i*15)%360,end=int(t*30+i*15+195)%360,fill=PAL['line'],width=3)
        draw.ellipse((x-8,y-8,x+8,y+8),fill=PAL['warn'] if i==0 else PAL['brand'])

def draw_energy(draw,t):
    draw.rounded_rectangle((116,350,427,649),radius=18,fill=PAL['box'],outline=PAL['accent'],width=4)
    draw.rounded_rectangle((166,394,370,613),radius=11,fill=PAL['bg_top'],outline=PAL['line'],width=2)
    pts=[]
    for x in range(155,398,3):
        f=(x-155)/242
        y=516-77*math.sin(2*math.pi*(f*2.1-t*.75))
        pts.append((x,int(y)))
    draw.line(pts,fill=PAL['brand'],width=5,joint='curve')
    for k in range(5):
        x=190+k*44;draw.ellipse((x-5,711,x+5,721),fill=PAL['warn'])
    draw.arc((175,665,369,771),start=10,end=165,fill=PAL['warn'],width=5)

def draw_robotics(draw,t):
    cx,cy=275,513
    for r in (125,83):draw.ellipse((cx-r,cy-r,cx+r,cy+r),outline=PAL['line'],width=7)
    for i in range(8):
        a=t*.4+i*math.pi/4
        u=(cx+125*math.cos(a),cy+125*math.sin(a));v=(cx+157*math.cos(a),cy+157*math.sin(a))
        draw.line((u,v),fill=PAL['accent'],width=17)
    draw.ellipse((cx-58,cy-58,cx+58,cy+58),fill=PAL['box'],outline=PAL['warn'],width=6)
    a=.55*math.sin(t*.7)-.45
    mid=(cx+85*math.cos(a),cy+85*math.sin(a)-40)
    hand=(mid[0]+133*math.cos(a-.95),mid[1]+133*math.sin(a-.95))
    draw.line(((cx,cy),mid),fill=PAL['steel'],width=27)
    draw.line((mid,hand),fill=PAL['steel_dark'],width=22)
    draw.ellipse((mid[0]-23,mid[1]-23,mid[0]+23,mid[1]+23),fill=PAL['box'],outline=PAL['text'],width=4)
    x,y=hand
    draw.line((x-16,y-25,x,y),fill=PAL['warn'],width=9);draw.line((x+16,y-25,x,y),fill=PAL['warn'],width=9)

def draw_generic(draw,t):
    for i in range(3):
        x=115+i*154;y=370+(i%2)*160
        draw.rounded_rectangle((x-46,y-50,x+62,y+58),radius=12,fill=PAL['box'],outline=PAL['accent'],width=3)
        draw.line((x+62,y+10,x+85,y+10),fill=PAL['warn'],width=4)
        draw.ellipse((x+77,y+2,x+92,y+17),fill=PAL['brand'])
    for i in range(15):
        y=315+i*33;x=30+math.sin(t*.55+i*.73)*16
        draw.line((x,y,x+20,y),fill=PAL['line'],width=3)

def draw_custom(draw, t, scene):
    """Declarative, topic-specific animated diagrams; normalized coordinates and linear keyframes."""
    for layer in scene.get("layers", []):
        if not layer.get("start",0)<=t<layer.get("end",float(scene["duration"])+1):
            continue
        coords=layer["coords"]
        keys=layer.get("keyframes",[])
        if keys:
            before=next((k for k in reversed(keys) if k["t"]<=t),keys[0])
            after=next((k for k in keys if k["t"]>=t),keys[-1])
            ratio=0 if after["t"]==before["t"] else (t-before["t"])/(after["t"]-before["t"])
            coords=[a+(b-a)*ratio for a,b in zip(before["coords"],after["coords"])]
        xy=tuple(round(v*(W if i%2==0 else H)) for i,v in enumerate(coords))
        color=layer.get("fill","#2563EB"); outline=layer.get("outline","#0F172A")
        width=max(1,int(layer.get("width",3)))
        kind=layer["kind"]
        if kind=="rect":draw.rectangle(xy,fill=color,outline=outline,width=width)
        elif kind=="ellipse":draw.ellipse(xy,fill=color,outline=outline,width=width)
        elif kind in ("line","arrow"):
            draw.line(xy,fill=color,width=width)
            if kind=="arrow":
                x0,y0,x1,y1=xy
                angle=math.atan2(y1-y0,x1-x0);size=max(8,width*3)
                draw.polygon([(x1,y1),(x1-size*math.cos(angle-.45),y1-size*math.sin(angle-.45)),
                              (x1-size*math.cos(angle+.45),y1-size*math.sin(angle+.45))],fill=color)
        elif kind=="text":
            draw.text(xy,layer["text"],font=get_font(int(layer.get("size",18)),"label"),fill=color)
        else:raise ValueError("Unsupported custom scene layer: "+kind)

def fit_image(path):
    src=Image.open(path).convert('RGB')
    return ImageOps.fit(src,(W,H),Image.Resampling.LANCZOS,centering=(.5,.5))

def start_decoder(path,fps=30):
    if not shutil.which('ffmpeg'):raise RuntimeError('ffmpeg missing')
    vf=f'fps={fps},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},format=rgb24'
    return subprocess.Popen(['ffmpeg','-v','error','-stream_loop','-1','-i',str(path),'-an','-vf',vf,'-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE,stderr=subprocess.DEVNULL)

def render(plan,output,fps=30,logo=None,theme=None):
    """Render the visual track only (no audio, no subtitles, no logo).
    The CircuitScope logo outro is appended ONCE by sources/circuitscope-outro/outro.py; `logo` is accepted for backward compatibility and ignored."""
    if not shutil.which('ffmpeg'):raise RuntimeError('ffmpeg not found')
    name=set_theme(plan.get('theme') or theme)
    scenes=plan['scenes'];total=sum(float(s['duration']) for s in scenes)
    cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(fps),'-i','-',
         '-vf','scale=1080:1920:flags=lanczos,format=yuv420p','-r','30','-c:v','libx264','-threads','2','-preset','veryfast','-crf','18','-an','-movflags','+faststart',str(output)]
    pathlib.Path(output).parent.mkdir(parents=True,exist_ok=True)
    enc=subprocess.Popen(cmd,stdin=subprocess.PIPE)
    frame_idx=0
    elapsed=0.0
    try:
        for si,sc in enumerate(scenes):
            elapsed += float(sc['duration'])
            n=round(elapsed*fps)-frame_idx
            if n<1:raise ValueError(f'Scene {si+1} too short')
            img_file=sc.get('image');vid_file=sc.get('video')
            if img_file and not pathlib.Path(img_file).is_file():raise FileNotFoundError(img_file)
            if vid_file and not pathlib.Path(vid_file).is_file():raise FileNotFoundError(vid_file)
            still=fit_image(img_file) if img_file else None
            decoder=start_decoder(vid_file,fps) if vid_file else None
            for j in range(n):
                t=j/fps
                if decoder:
                    raw=decoder.stdout.read(W*H*3)
                    if len(raw)!=W*H*3:raise RuntimeError(f'Cannot decode scene video: {vid_file}')
                    im=Image.frombytes('RGB',(W,H),raw)
                    im=Image.blend(im,BASE,.10)      # very light unification tint; real footage keeps its natural colours
                elif still:
                    im=still.copy();im=Image.blend(im,BASE,.10)
                else:
                    im=BASE.copy()
                d=ImageDraw.Draw(im)
                if not (still or decoder):
                    visual=sc.get('visual','generic').lower()
                    if visual in ('motor','generator','vfd'):draw_motor(d,t)
                    elif visual in ('pcb','circuit','electronics','microchip'):draw_pcb(d,t)
                    elif visual in ('iot','network','sensor'):draw_iot(d,t)
                    elif visual in ('automation','robotics','gear'):draw_robotics(d,t)
                    elif visual in ('energy','electricity','waveform'):draw_energy(d,t)
                    elif visual=='custom':draw_custom(d,t,sc)
                    else:draw_generic(d,t)
                # Standard CircuitScope title block: inside the Reels safe area (title zone y=270..560 at 1080x1920 -> 135..280 here).
                d.rectangle((0,0,W,292),fill=PAL['header'])
                d.line((0,292,W,292),fill=PAL['grid'],width=2)
                d.text((36,132),'CIRCUITSCOPE',font=FONT,fill=PAL['brand'])
                d.line((36,166,140,166),fill=PAL['brand'],width=4)
                title=sc.get('title','ENGINEERING FACT').upper()
                big=len(title)<27
                tfont=FONT_L if big else FONT
                lines=text_lines(title,465,tfont)
                for k,line in enumerate(lines):
                    d.text((34,178+k*(44 if big else 30)),line,fill=PAL['text'],font=tfont)
                d.rectangle((35,282,W-35,286),fill=PAL['track'])
                frac=(j+1)/n
                d.rectangle((35,282,35+int(frac*(W-70)),286),fill=PAL['accent'])
                enc.stdin.write(im.tobytes());frame_idx+=1
            if decoder:
                decoder.stdout.close();decoder.kill();decoder.wait()
        enc.stdin.close();ret=enc.wait()
        if ret!=0:raise RuntimeError(f'FFmpeg video encoder failed with {ret}')
    except Exception:
        try:enc.stdin.close()
        except Exception:pass
        enc.kill();enc.wait();raise
    return frame_idx/fps

#!/usr/bin/env python3
"""Final export entry point: mandatory duration, language, QA and original outro."""
from datetime import datetime, timedelta, timezone
import argparse, json, math, os, re, shutil, subprocess, sys, tempfile
from pathlib import Path
from capture import render_frames, launch_browser, checked
from mix_audio_sfx import mix_master_audio, duration_of

ROOT=Path(__file__).resolve().parent.parent
MIN_DURATION=50.0
FPS=30

def language(value):
    key=str(value).lower().strip()
    aliases={"tamil":"ta","malayalam":"ml","english":"en","ta":"ta","ml":"ml","en":"en"}
    if key not in aliases: raise ValueError("choose Tamil, Malayalam or English")
    return aliases[key]

def timeline(lang, seconds, maximum=None, account=None):
    lang=language(lang)
    if not math.isfinite(seconds) or seconds<=0: raise ValueError("invalid narration duration")
    net=1.2 if lang=="ta" else 3.0 if lang=="ml" and account=="personal" else 0
    body=math.ceil(max(seconds+1,MIN_DURATION-net)*FPS-1e-7)/FPS
    total=round(body+net,6)
    if maximum is not None and (not math.isfinite(maximum) or maximum <= 0):
        raise ValueError("maximum must be positive and finite")
    if maximum is not None and total>maximum+1e-6: raise ValueError("maximum conflicts with narration, padding or outro")
    return {"language":lang,"body_seconds":body,"final_seconds":total,"lead":.4,"tail":.6,"outro_net":net,"extra_visual_seconds":max(0,body-seconds-1)}

def theme_for(lang,topic,override="auto"):
    if override and override!="auto":
        if override not in ("circuitscope","curiofy","industrial","electric-cyan","energy","historical"): raise ValueError("unknown theme preset")
        return override
    if re.search(r"history|historical|invention|1820|1947|1968",topic,re.I): return "historical"
    if re.search(r"laser|night|space|underwater|microscopic|dark",topic,re.I): return "electric-cyan"
    if lang=="ta": return "circuitscope"
    if re.search(r"factory|industrial|plc|motor|vfd",topic,re.I): return "industrial"
    if re.search(r"power|energy|voltage",topic,re.I): return "energy"
    return "curiofy"

def probe(path):
    return json.loads(checked(["ffprobe","-v","error","-show_streams","-show_format","-of","json",path]).stdout)

def verify(path, width,height,expected, minimum=MIN_DURATION):
    data=probe(path); streams=data["streams"]
    video=next((s for s in streams if s["codec_type"]=="video"),None)
    audio=next((s for s in streams if s["codec_type"]=="audio"),None)
    if not video or (video["width"],video["height"])!=(width,height) or video["codec_name"]!="h264" or video["pix_fmt"]!="yuv420p":
        raise RuntimeError("incorrect final video format")
    if video["avg_frame_rate"]!="30/1": raise RuntimeError("incorrect frame rate")
    actual=float(data["format"]["duration"])
    if actual<minimum-.001 or abs(actual-expected)>.12: raise RuntimeError(f"duration mismatch: {actual} vs {expected}")
    if (not audio or audio["codec_name"]!="aac" or audio["sample_rate"]!="48000"): raise RuntimeError("missing or invalid audio")
    if audio and abs(float(audio.get("duration",actual))-float(video.get("duration",actual)))>.15: raise RuntimeError("audio/video duration mismatch")
    checked(["ffmpeg","-v","error","-xerror","-i",path,"-f","null","-"])
    # Measure actual output; do not label unmeasured loudness as passing.
    m=checked(["ffmpeg","-hide_banner","-i",path,"-vn","-af","loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json","-f","null","-"]).stderr
    match=re.search(r'\{\s*"input_i".*?\}',m,re.S)
    if not match: raise RuntimeError("cannot measure final audio")
    loud=json.loads(match.group(0)); i=float(loud["input_i"]); peak=float(loud["input_tp"])
    if not math.isfinite(i) or peak>-1.0 or not -17<=i<=-11: raise RuntimeError(f"audio mastering failed: {i} LUFS, {peak} dBTP")
    return {"duration":actual,"width":width,"height":height,"lufs":i,"true_peak":peak,"decode":"pass"}

def contact_sheet(video,out,duration):
    from PIL import Image, ImageDraw, ImageStat
    sheet=Image.new("RGB",(4*216,3*400),"#111827"); draw=ImageDraw.Draw(sheet); blank=[]
    with tempfile.TemporaryDirectory() as tmp:
        for i in range(12):
            t=min(duration-.04,(i+.5)*duration/12) if i<11 else duration-.10
            f=Path(tmp)/f"{i}.png"
            checked(["ffmpeg","-v","error","-ss",f"{t:.3f}","-i",video,"-frames:v","1","-vf","scale=216:384","-y",f])
            with Image.open(f) as im:
                frame=im.convert("RGB"); x=(i%4)*216; y=(i//4)*400;sheet.paste(frame,(x,y));draw.text((x+4,y+384),f"{t:.2f}s",fill="white")
                if max(ImageStat.Stat(frame).stddev)<1: blank.append(round(t,2))
    sheet.save(out)
    if blank: raise RuntimeError(f"blank sampled frames at {blank}; inspect and repair")

def append_original(body,out,master,scale):
    # Reuse the exact Master renderer and original logo. Adapt only the fixed
    # raster dimensions for the 4K master; preserve the timing and sting formula.
    src=master/"sources/circuitscope-outro/outro.py"
    logo=src.with_name("logo.png")
    if not src.is_file() or not logo.is_file(): raise FileNotFoundError("original CircuitScope outro or logo missing")
    if scale==1:
        checked([sys.executable,src,body,out,"--logo",logo])
    else:
        text=src.read_text(encoding="utf-8")
        if "scale=1080:-2,pad=1080:1920" not in text: raise RuntimeError("Master outro changed; review 4K adapter")
        with tempfile.TemporaryDirectory() as tmp:
            adapted=Path(tmp)/"outro.py"
            adapted.write_text(text.replace("scale=1080:-2,pad=1080:1920","scale=2160:-2,pad=2160:3840"),encoding="utf-8")
            checked([sys.executable,adapted,body,out,"--logo",logo])

def validate_cms(path, account, topic, lang):
    if not path:
        raise ValueError("final export requires CMS evidence from the live workbook")
    evidence = json.loads(path.read_text(encoding="utf-8"))
    prefix = {"circuitscope": "CS", "personal": "PER"}[account]
    tabs = {"Topic Register", "Personal Reels", "Publishing Log", "Production Tracker",
            "Idea Bank", "Duplicate Review", "Upcoming Calendar"}
    if (
        evidence.get("workbook_id") != "1cznA0HcM_T5KrgXXK5zEuHOlsCKgGrGzTg29CjBMxX8"
        or evidence.get("account") != account
        or evidence.get("topic") != topic
        or evidence.get("language") != lang
        or not re.fullmatch(prefix + r"-?[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*", str(evidence.get("content_id", "")))
        or evidence.get("disposition") not in {"EXISTING", "ADAPTATION", "NEW"}
        or not tabs.issubset(evidence.get("tabs_read", []))
        or evidence.get("coverage_gaps") != []
        or not evidence.get("reviewer")
    ):
        raise ValueError("CMS evidence is incomplete, blocked or for a different project")
    checked_at = datetime.fromisoformat(evidence["checked_at"])
    if checked_at.utcoffset() != timedelta(hours=5, minutes=30) or checked_at > datetime.now(timezone.utc):
        raise ValueError("CMS evidence requires a completed check timestamp in IST")
    return evidence["content_id"]


def render(project,preview=False):
    project=Path(project).resolve(); cfg=json.loads(project.read_text(encoding="utf-8")); folder=project.parent
    def resolve(p): return (folder/p).resolve() if p else None
    lang=language(cfg["language"]); narration=resolve(cfg.get("narration")); html=resolve(cfg["html"])
    account = cfg.get("account")
    if account is not None and account not in {"circuitscope", "personal"}:
        raise ValueError("account must be circuitscope or personal")
    if not preview and (narration is None or not narration.is_file()):
        raise ValueError("final export requires a narration file")
    visual_end = float(cfg["visual_end"])
    if not math.isfinite(visual_end) or visual_end <= 0:
        raise ValueError("visual_end must be positive and finite")
    plan = ({"body_seconds": visual_end} if preview else
            timeline(lang, duration_of(narration), cfg.get("maximum_seconds"), account))
    if visual_end + 1e-6 < plan["body_seconds"]:
        raise ValueError("extend meaningful scene plan to body duration")
    theme=theme_for(lang,cfg["topic"],cfg.get("theme","auto"))
    assets={}
    for a in cfg.get("assets",[]):
        if not str(a.get("source","")).strip() or str(a.get("license","")).strip().lower() in ("","unknown","unverified","public"):
            raise ValueError("asset source and verified license required")
        f=resolve(a["path"])
        if not f.is_file(): raise FileNotFoundError(f)
        assets[f]=a
    def licensed(p):
        f=resolve(p)
        if f and f not in assets: raise ValueError(f"undeclared asset: {f}")
        return f
    bgm=licensed(cfg.get("bgm"))
    cues=[(c["start"],str(licensed(c["path"])),c["volume"],c["duration"]) for c in cfg.get("sfx",[])]
    hero=licensed(cfg.get("cover_hero"))
    master=resolve(cfg["master_root"]) if cfg.get("master_root") else ROOT.parent/"circuitscope-master-video"
    output=folder/"output"; output.mkdir(exist_ok=True)
    if preview:
        render_frames(html,None,output/"preview.mp4",plan["body_seconds"],.5,workers=cfg.get("workers",0),assets=assets,preview=True,theme=theme)
        return {"preview":"silent unbranded scene preview","plan":plan,"theme":theme}
    if account is None:
        raise ValueError("final export requires a destination account")
    content_id = validate_cms(resolve(cfg.get("cms_evidence")), account, cfg["topic"], lang)
    personal_ml = lang == "ml" and account == "personal"
    master_name = "unbranded-4k" if personal_ml else "master-4k"
    if personal_ml:
        cinematic = resolve(cfg.get("cinematic_root")) or ROOT.parent / "cinematic-film"
        helper = cinematic / "scripts/append_signature_outro.py"
        if not helper.is_file() or not (cinematic / "assets/outros/NKM_Signature_Outro_V2.mp4").is_file():
            raise FileNotFoundError("approved Cinematic Film NKM V2 asset or helper missing")
    subtitle_cues = resolve(cfg.get("english_cues"))
    subtitle_translation = resolve(cfg.get("english_translation"))
    subtitles = master / "scripts/make_subtitles.py"
    if lang == "ta" or subtitle_cues or subtitle_translation:
        if not all(path and path.is_file() for path in (subtitle_cues, subtitle_translation, subtitles)):
            raise ValueError("English subtitles require cues, translation and the Master Video subtitle helper")
    required=("headline_ta","title_en","cover_hero")
    if lang=="ta" and (any(not cfg.get(k) for k in required) or not (master/"scripts/make_subtitles.py").is_file() or not (master/"sources/circuitscope-outro/logo.png").is_file()):
        raise ValueError("Tamil final requires Master Video, original logo, translation, cues and bilingual cover")
    final_paths=[output/name for name in ("master-4k.mp4", "unbranded-4k.mp4", "social-1080.mp4", "cover.png", "verification.json")]
    if any(f.exists() for f in final_paths): raise FileExistsError("existing final outputs: use a new project or remove them explicitly")
    work=output/".work"; work.mkdir(exist_ok=True)
    audio=work/"mixed.m4a"
    mix_master_audio(narration,audio,plan["body_seconds"],cues,bgm,vo_speed=1.0)
    raw=render_frames(html,audio,work/"body-4k.mp4",plan["body_seconds"],2,workers=cfg.get("workers",0),assets=assets,theme=theme)
    # Render subtitles with Master on logical 1080 body. For 4K use the same
    # validated ASS layout at PlayRes scaled by libass via the Master script.
    social_body=work/"body-1080.mp4"
    checked(["ffmpeg","-v","error","-y","-i",raw,"-vf","scale=1080:1920:flags=lanczos","-c:v","libx264","-crf","17","-threads","4","-c:a","copy",social_body])
    if subtitle_cues:
        subtitle_end = min(plan["body_seconds"] - plan["tail"],
                           duration_of(narration) + plan["lead"])
        args = ["--cues", subtitle_cues, "--script", subtitle_translation, "--auto-split",
                "--duration", str(subtitle_end)]
        checked([sys.executable, subtitles, social_body, work/"sub-1080.mp4", *args])
        checked([sys.executable, subtitles, raw, work/"sub-4k.mp4", *args])
        social_body, raw = work/"sub-1080.mp4", work/"sub-4k.mp4"
    if lang=="ta":
        append_original(social_body,work/"social-1080.mp4",master,1)
        append_original(raw,work/"master-4k.mp4",master,2)
        checked([sys.executable,master/"scripts/make_cover.py","--headline-ta",cfg["headline_ta"],"--title-en",cfg["title_en"],"--hero",hero,"--out",work/"cover.png"])
    else:
        shutil.copy2(raw, work / f"{master_name}.mp4")
        social = work / "social-1080.mp4"
        if personal_ml:
            with tempfile.TemporaryDirectory(dir=work) as temp:
                branded = Path(temp) / social.name
                checked([sys.executable, helper, social_body, branded,
                         "--profile", "personal-ml", "--confirm-unbranded"])
                shutil.copy2(branded, social)
        else:
            shutil.copy2(social_body, social)
        if hero:
            from PIL import Image, ImageOps
            with Image.open(hero) as im: ImageOps.fit(im.convert("RGB"),(1080,1920)).save(work/"cover.png")
        else: checked(["ffmpeg","-v","error","-ss","2","-i",social_body,"-frames:v","1","-y",work/"cover.png"])
    results={}
    for name,w,h in [(master_name,2160,3840),("social-1080",1080,1920)]:
        f=work/(name+".mp4")
        intermediate = name == "unbranded-4k"
        expected = plan["body_seconds"] if intermediate else plan["final_seconds"]
        results[name] = verify(f, w, h, expected, minimum=expected if intermediate else MIN_DURATION)
        if not intermediate and cfg.get("maximum_seconds") is not None:
            if results[name]["duration"] > cfg["maximum_seconds"] + 0.001:
                raise RuntimeError("encoded duration exceeds the requested maximum")
        contact_sheet(f,work/(name+"-qa.png"),results[name]["duration"])
    report={"plan":plan,"theme":theme,"language":lang,"checks":results,"manual_visual_audio_review":"required before publication","account":account,"content_id":content_id,"outro":"original Master renderer" if lang=="ta" else "NKM V2" if personal_ml else "not required"}
    (work/"verification.json").write_text(json.dumps(report,indent=2),encoding="utf-8")
    for name in [f"{master_name}.mp4","social-1080.mp4","cover.png","verification.json",f"{master_name}-qa.png","social-1080-qa.png"]:
        shutil.move(work/name,output/name)
    return report

def main():
    p=argparse.ArgumentParser();sub=p.add_subparsers(dest="cmd",required=True)
    sub.add_parser("doctor")
    a=sub.add_parser("plan");a.add_argument("--language",required=True);a.add_argument("--narration",required=True);a.add_argument("--maximum",type=float);a.add_argument("--account", choices=("circuitscope", "personal"))
    a=sub.add_parser("render");a.add_argument("project");a.add_argument("--preview",action="store_true")
    a=p.parse_args()
    if a.cmd=="doctor":
        import importlib.util
        info={k:shutil.which(k) for k in ("ffmpeg","ffprobe","node")}

        info["playwright"]=bool(importlib.util.find_spec("playwright"));info["Pillow"]=bool(importlib.util.find_spec("PIL"))
        info["browser"] = None
        if info["playwright"]:
            from playwright.sync_api import sync_playwright
            try:
                with sync_playwright() as pw:
                    browser = launch_browser(pw.chromium)
                    info["browser"] = browser.version
                    browser.close()
            except (OSError, RuntimeError) as exc:
                info["browser_error"] = str(exc)
        print(json.dumps(info,indent=2))
        if not all(info[k] for k in ("ffmpeg","ffprobe","playwright","Pillow","browser")): raise SystemExit(1)
    elif a.cmd=="plan": print(json.dumps(timeline(a.language,duration_of(a.narration),a.maximum,a.account),indent=2))
    else:
        try:
            print(json.dumps(render(a.project,a.preview),indent=2))
        except subprocess.CalledProcessError as exc:
            p.exit(1, (exc.stderr or str(exc)) + "\n")
if __name__=="__main__": main()

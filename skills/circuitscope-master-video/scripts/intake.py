#!/usr/bin/env python3
"""Extract scripts from the single production prompt; lock the source recording."""
import argparse, hashlib, json, re, shutil
from pathlib import Path
from cs_design import plan_timeline, probe_audio_seconds

def extract(prompt):
    sections = {}
    current = None
    for line in prompt.splitlines():
        if re.match(r"^\s*#{1,6}\s+", line):
            h = re.sub(r"^\s*#{1,6}\s+(?:\d+\.\s*)?", "", line).strip().lower()
            current = ("ta" if re.search(r"\btamil narration script\b|\boriginal tamil narration\b", h)
                       else "en" if re.search(r"\benglish subtitle translation\b|\bcomplete english translation\b", h)
                       else None)
            if current:
                if current in sections:
                    raise ValueError("Duplicate script heading: " + current)
                sections[current] = []
        elif current:
            # Exclude prompt instructions appended after a blank line to the English list.
            if current == "en" and re.match(r"^\s*(?:Use the complete translation|Use all sentences|Split long sentences)", line, re.I):
                current = None
                continue
            sections[current].append(re.sub(r"^\s*\d+[.)]\s+", "", line) if current == "en" else line)
    result = {k: "\n".join(v).strip() for k,v in sections.items()}
    if not result.get("ta") or not re.search(r"[\u0B80-\u0BFF]", result["ta"]):
        raise ValueError("Tamil script missing; extract the exact script from the supplied prompt, do not invent it")
    if not result.get("en"):
        raise ValueError("English translation missing; extract it from the supplied prompt")
    return result

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--prompt", type=Path, required=True)
    p.add_argument("--narration", type=Path, required=True)
    p.add_argument("--out", type=Path, required=True)
    p.add_argument("--max-duration", type=float)
    a = p.parse_args()
    prompt = a.prompt.read_text(encoding="utf-8")
    scripts = extract(prompt)
    if a.narration.suffix.lower() not in (".mp3", ".wav"):
        p.error("Use supplied MP3/WAV")
    digest = hashlib.sha256(a.narration.read_bytes()).hexdigest()
    timeline = plan_timeline(probe_audio_seconds(a.narration), max_duration_s=a.max_duration)
    if not timeline["fits"]:
        p.error("Explicit duration conflict: " + json.dumps(timeline))
    a.out.mkdir(parents=True, exist_ok=False)
    shutil.copy2(a.narration, a.out / ("narration" + a.narration.suffix.lower()))
    (a.out / "prompt.txt").write_text(prompt, encoding="utf-8")
    (a.out / "narration-ta.txt").write_text(scripts["ta"] + "\n", encoding="utf-8")
    (a.out / "translation.txt").write_text(scripts["en"] + "\n", encoding="utf-8")
    (a.out / "intake.json").write_text(json.dumps({"narration_sha256": digest, "timeline": timeline,
        "independent_transcript": "pending", "renderer_approvals": "read exact prompt; never infer approval"}, indent=2) + "\n")
    print(json.dumps(timeline, indent=2))

if __name__ == "__main__":
    main()

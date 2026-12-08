#!/usr/bin/env python3
"""Compare independent verbatim Tamil transcript with the approved script.

This is text coverage only, not listening or pronunciation certification.
"""
import argparse, difflib, json, re, unicodedata
from pathlib import Path
from cs_design import strip_expression_tags

def words(s):
    s = re.sub(r"(?m)^\s*\[\d+(?:\.\d+)?\s*-\s*\d+(?:\.\d+)?\]\s*", "", s)
    s = unicodedata.normalize("NFC", strip_expression_tags(s)[0]).casefold()
    return "".join(c if unicodedata.category(c)[0] in ("L","M","N") else " " for c in s).split()

def compare(script, transcript):
    expected, heard = words(script), words(transcript)
    differences = []
    for tag,a,b,c,d in difflib.SequenceMatcher(None,expected,heard,autojunk=False).get_opcodes():
        if tag!="equal":
            differences.append({"kind":tag,"expected":expected[a:b],"heard":heard[c:d]})
    return {"matches":bool(expected and heard and expected==heard),"differences":differences,
            "pronunciation_review":"must be independently listened to; text match alone is insufficient"}

if __name__=="__main__":
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("script",type=Path)
    p.add_argument("transcript",type=Path)
    a=p.parse_args()
    result=compare(a.script.read_text(encoding="utf-8"),a.transcript.read_text(encoding="utf-8"))
    print(json.dumps(result,ensure_ascii=False,indent=2))
    raise SystemExit(0 if result["matches"] else 2)

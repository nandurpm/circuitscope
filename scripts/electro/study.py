from pathlib import Path
import re,json,sys
src=Path(sys.argv[1])/'app/src/main/java/com/electrokit/app/data'
en=(src/'ComponentLibrary.kt').read_text().split('val learningPages =',1)[1]
ta=(src/'TamilLearning.kt').read_text().split('private val tamilBodies = mapOf(',1)[1].split('/** Selects',1)[0]
Q=r'"(?:[^"\\]|\\.)*"'
literal=lambda s:json.loads(s.replace(r'\$', '$'))
le={}
for segment in en.split('LearningPage(')[1:]:
 strs=re.findall(Q,segment)
 ident,title=map(literal,strs[:2])
 pairs=[tuple(map(literal,x)) for x in re.findall(r'('+Q+r')\s+to\s+('+Q+r')',segment)]
 urls=[literal(s) for s in strs[2:] if s.startswith('"https://')]
 le[ident]={'id':ident,'title':title,'sections':[list(s) for s in pairs],'sources':urls}
for m in re.finditer(r'('+Q+r')\s+to listOf\((.*?)\n\s*\)',ta,re.S):
 key=literal(m[1]); tr=list(map(literal,re.findall(Q,m[2])))
 assert len(tr)==len(le[key]['sections']),(key,len(tr),len(le[key]['sections']))
 for row,t in zip(le[key]['sections'],tr): row.append(t)
assert len(le)==7 and all(all(len(r)==3 for r in a['sections']) for a in le.values())
Path('site/electro/lessons.json').write_text(json.dumps(list(le.values()),ensure_ascii=False,separators=(',',':'))+'\n')

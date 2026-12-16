// Shared by the browser and Pages Function. No network or AI is needed to rank the checked-in index.
const LABELS = Object.freeze({
  component:'Component guide', simulation:'Simulation', lesson:'Lesson', calculator:'Calculator', 'field-note':'Field note'
});
const STOP = new Set('a about an and are as at be between by can could did difference do does explain find for from give have help how i in is it know life list meaning me my no of on or please show tell that the their these they this those to use using versus virtual vs was ways were what when where which while why will with work works would you your எது ஏன் எங்கே எங்கு என்ன எப்படி எவ்வாறு வேறுபாடு இடையிலான என்னுடைய மற்றும் அது இது ஒரு கூறு பற்றி சொல்லுங்கள் வேலை செய்கிறது செயல்படுகிறது'.split(' '));
export const SEARCH_INDEX_PATH = '/assets/ask-index.json';
const QUERY_LIMIT = 500;
const RESULT_LIMIT = 8;
const TAMIL = /\p{Script=Tamil}/u;

export function isCircuitScopeUrl(value) {
  return typeof value === 'string' && (
    /^\/(?:components|notes)\/[a-z0-9]+(?:-[a-z0-9]+)*\/$/u.test(value) ||
    /^\/electro\/(?:contactor\/|pcb\/(?:#(?:solder-inspection|decoupling-layout|part-identification|ferrite-bead-impedance))?|#(?:tools\/(?:simulations\/[a-z0-9]+(?:-[a-z0-9]+)*|calculators\/c[1-9][0-9]*)|learn\/lessons\/[a-z0-9]+(?:-[a-z0-9]+)*))$/u.test(value)
  );
}

function normalize(value) {
  return (typeof value === 'string' ? value : '').normalize('NFKC').toLowerCase()
    .replace(/[’']/gu, '')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').replace(/ +/gu, ' ').trim();
}
function words(value) {
  return normalize(value).split(' ').filter(x => x.length > 1 && !STOP.has(x));
}
function variants(word) {
  if (/^[a-z]{5,}$/u.test(word) && word.endsWith('ies')) return [word.slice(0,-3)+'y'];
  if (/^[a-z]{4,}$/u.test(word) && word.endsWith('s') && !word.endsWith('ss')) {
    const singular=word.slice(0,-1);
    return /(?:ches|shes|sses|xes|zes)$/u.test(word) ? [singular,word.slice(0,-2)] : [singular];
  }
  return [];
}
function fieldMatch(field, term) {
  if (field.has(term) || variants(term).some(t => field.has(t))) return 1;
  if (TAMIL.test(term) && term.length >= 4) {
    for (const word of field) {
      if (word.length >= 4 && Math.abs(term.length-word.length)<=5 &&
        (word.startsWith(term) || term.startsWith(word))) return .7;
    }
  }
  return 0;
}
const prepared = new WeakMap();
function prepare(index) {
  if (!index || index.version!==1 || !Array.isArray(index.entries) || index.entries.length>500) return [];
  if (prepared.has(index)) return prepared.get(index);
  const items=[];
  const seen=new Set();
  for(const row of index.entries) {
    if(!row || typeof row.type!=='string' || !Object.hasOwn(LABELS,row.type) || !isCircuitScopeUrl(row.url) || seen.has(row.url) ||
        typeof row.title!=='string' || !row.title || row.title.length>180 || !Array.isArray(row.passages)) continue;
    const passages=row.passages.slice(0,8).filter(p=>p && (p.en || p.ta)).map(p=>{
      const en=typeof p.en==='string'?p.en.slice(0,380):'';
      const ta=typeof p.ta==='string'?p.ta.slice(0,380):'';
      return {en,ta,tokens:new Set(words(en+' '+ta))};
    });
    if(!passages.length)continue;
    seen.add(row.url);
    const title=normalize(row.title);
    const titleWords=words(row.title+' '+row.url.split(/[\/#]/u).filter(Boolean).at(-1));
    const keywords=typeof row.keywords==='string'?row.keywords.slice(0,1200):'';
    const combined=new Set(passages.flatMap(p=>[...p.tokens]));
    items.push({row,title,titleWords:new Set(titleWords),keyWords:new Set(words(keywords)),combined,passages});
  }
  prepared.set(index,items);
  return items;
}

/** Return bounded same-origin links and verbatim search excerpts, never generated text. */
export function searchCircuitScope(index, question, options={}) {
  if (typeof question!=='string' || !question.trim() || question.length>QUERY_LIMIT) return [];
  if (typeof options==='number') options={limit:options};
  const limit=Number.isSafeInteger(options?.limit)?Math.max(1,Math.min(RESULT_LIMIT,options.limit)):5;
  const preferTamil=options?.lang==='ta' || (options?.lang!=='en' && TAMIL.test(question));
  const terms=[...new Set(words(question))].slice(0,15);
  if(!terms.length)return [];
  const items=prepare(index);
  const matches=new Map(terms.map(t=>[t,items.filter(i=>fieldMatch(i.titleWords,t) || fieldMatch(i.keyWords,t)||fieldMatch(i.combined,t)).length]));
  const ranked=[];
  for(const item of items) {
    const {row,title,titleWords,keyWords,combined,passages}=item;
    let score=0, hits=0, namedHits=0;
    const queryPhrase=terms.join(' ');
    for(const term of terms) {
      const named=Math.max(8*fieldMatch(titleWords,term),5*fieldMatch(keyWords,term));
      const strength=Math.max(named,2*fieldMatch(combined,term));
      if(strength>0) {
        ++hits;
        if(named>0) ++namedHits;
        score += strength*(1+Math.log((1+items.length)/(1+matches.get(term))));
      }
    }
    if(!hits || (terms.length>=4 && hits<2) || (terms.length>1 && hits===1 && namedHits===0))continue;
    const coverage=hits/terms.length;
    score*=.45+.55*coverage;
    if(terms.length>1 && (' '+title+' ').includes(' '+queryPhrase+' '))score+=12;
    if(/\b(?:simulation|simulate|virtual)\b/u.test(normalize(question)) && row.type==='simulation')score+=5;
    let best=passages[0], priority=-Infinity;
    for(const [i,passage] of passages.entries()){
      const points=terms.reduce((n,t)=>n+fieldMatch(passage.tokens,t)*(1+Math.log((1+items.length)/(1+matches.get(t)))),0)-i*.035;
      if(points>priority){priority=points;best=passage}
    }
    if(row.type==='component' && /\b(?:vs|versus|compare|difference)\b/u.test(normalize(question)) && namedHits) best=passages[0];
    const excerpt=(preferTamil?(best.ta || best.en):(best.en || best.ta));
    ranked.push({score,row:{url:row.url,title:row.title,excerpt,type:row.type,label:LABELS[row.type]}});
  }
  ranked.sort((a,b)=>b.score-a.score || (a.row.url<b.row.url?-1:a.row.url>b.row.url?1:0));
  if(!ranked.length)return [];
  const floor=ranked[0].score*.32;
  return ranked.filter(x=>x.score>=floor).slice(0,limit).map(x=>x.row);
}

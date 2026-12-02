const units = new Map();
function unit(dimension, factor, aliases) {
 for (const name of aliases) units.set(name, {dimension, factor});
}
unit('voltage', 1, ['V', 'v', 'volt', 'volts']);
unit('voltage', 1e-3, ['mV', 'mv', 'millivolt', 'millivolts']);
unit('voltage', 1e-6, ['µV', 'µv', 'uV', 'uv']);
unit('current', 1, ['A', 'a', 'amp', 'amps', 'ampere', 'amperes']);
unit('current', 1e-3, ['mA', 'ma', 'milliamp', 'milliamps']);
unit('current', 1e-6, ['µA', 'µa', 'uA', 'ua']);
unit('resistance', 1, ['Ω', 'ω', 'ohm', 'ohms', 'Ohm', 'Ohms']);
unit('resistance', 1e3, ['kΩ', 'kω', 'KΩ', 'k', 'K', 'kohm', 'kohms', 'kOhm', 'kiloohm', 'kiloohms']);
unit('resistance', 1e6, ['MΩ', 'Mω', 'M', 'Mohm', 'Mohms', 'MOhm', 'megohm', 'megohms']);
unit('power', 1, ['W', 'w', 'watt', 'watts']);
unit('power', 1e-3, ['mW', 'mw', 'milliwatt', 'milliwatts']);
unit('power', 1e3, ['kW', 'kw']);
unit('capacitance', 1, ['F', 'f', 'farad', 'farads']);
unit('capacitance', 1e-6, ['µF', 'µf', 'uF', 'uf', 'microfarad', 'microfarads']);
unit('capacitance', 1e-9, ['nF', 'nf', 'nanofarad', 'nanofarads']);
unit('capacitance', 1e-12, ['pF', 'pf', 'picofarad', 'picofarads']);
unit('frequency', 1, ['Hz', 'hz', 'hertz']);
unit('frequency', 1e3, ['kHz', 'khz', 'KHz', 'kilohertz']);
unit('frequency', 1e6, ['MHz', 'megahertz']);
unit('capacity', 1, ['Ah', 'ah', 'A·h', 'amp-hour', 'amp-hours']);
unit('capacity', 1e-3, ['mAh', 'mah', 'mA·h']);
unit('time', 1, ['s', 'sec', 'secs', 'second', 'seconds']);
unit('time', 1e-3, ['ms', 'millisecond', 'milliseconds']);
unit('time', 1e-6, ['µs', 'us', 'microsecond', 'microseconds']);
unit('time', 60, ['min', 'mins', 'minute', 'minutes']);
unit('time', 3600, ['h', 'hr', 'hrs', 'hour', 'hours']);
unit('apparent power', 1, ['VA', 'va']);
unit('apparent power', 1e3, ['kVA', 'kva']);
unit('reactive power', 1, ['var', 'VAR', 'VAr']);
unit('reactive power', 1e3, ['kvar', 'kVAR', 'kVAr']);
unit('angular frequency', 1, ['rad/s', 'rad s⁻¹', 'rad/sec']);
unit('energy', 1, ['Wh', 'wh', 'W·h']);
unit('energy', 1e3, ['kWh', 'kwh']);
unit('ratio', 1, ['×', 'x', 'V/V', 'v/v', 'ratio', '']);
unit('ratio', 1e-2, ['%', 'percent', 'percentage']);
unit('decibel', 1, ['dB', 'db']);

function standardUnit(s) {
 return String(s).trim().replace(/μ/g, 'µ').replace(/\s*\/\s*/g, '/').replace(/\s+/g, ' ');
}

export function parsePracticeAnswer(input, expectedUnit) {
 const s = String(input).trim().replace(/−/g, '-');
 const match = s.match(/^([+-]?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(.*)$/u);
 if (!match) return {error:'Enter a number, optionally followed by a unit.'};
 const value = Number(match[1].replaceAll(',', ''));
 if (!Number.isFinite(value)) return {error:'Enter a finite number.'};
 const suffix = standardUnit(match[2]);
 const target = units.get(standardUnit(expectedUnit));
 if (!suffix || suffix === standardUnit(expectedUnit)) return {value};
 const given = units.get(suffix);
 if (!target || !given || target.dimension !== given.dimension) {
  return {error:expectedUnit ? 'Enter a compatible unit, such as '+expectedUnit+'.' : 'Enter a unitless number.'};
 }
 const converted = value * (given.factor / target.factor);
 return Number.isFinite(converted) ? {value:converted} : {error:'Enter a finite number.'};
}

export function gradePracticeAnswer(question, input) {
 if (!String(input ?? '').trim()) return {kind:'invalid',message:question.choices ? 'Choose an answer first.' : 'Enter your answer first.'};
 if (question.choices) {
  if (!question.choices.includes(input)) return {kind:'invalid',message:'Choose one of the available answers.'};
  return {kind: input === question.answer ? 'correct' : 'incorrect'};
 }
 const parsed = parsePracticeAnswer(input, question.unit);
 if (parsed.error) return {kind:'invalid',message:parsed.error};
 const answer = question.answer;
 const roundoff = Number.EPSILON * 16 * Math.max(Math.abs(answer), Math.abs(parsed.value), 1e-12);
 const error = Math.abs(parsed.value - answer);
 const tolerance = Math.max(Math.abs(answer) * (question.acceptedTolerance ?? 0.03), question.absoluteTolerance ?? 0, roundoff);
 return {kind: error <= tolerance + roundoff ? 'correct'
  : error <= Math.max(2 * tolerance,0.06 * Math.abs(answer)) + roundoff ? 'almost' : 'incorrect'};
}

export function shuffle(items, random=Math.random) {
 const result = [...items];
 for (let i=result.length-1;i>0;i--) {
  const other = Math.floor(random() * (i+1));
  [result[i],result[other]] = [result[other],result[i]];
 }
 return result;
}

export function makePracticeDeck(questions, previousId, random=Math.random) {
 const groups = new Map();
 for (const q of questions) {
  if (!groups.has(q.category)) groups.set(q.category, []);
  groups.get(q.category).push(q);
 }
 for (const [category, group] of groups) groups.set(category, shuffle(group, random));
 const deck = [];
 while (groups.size) {
  for (const category of shuffle([...groups.keys()], random)) {
   const group = groups.get(category);
   deck.push(group.pop());
   if (group.length===0) groups.delete(category);
  }
 }
 if (deck.length>1 && deck[0].id===previousId) [deck[0],deck[1]]=[deck[1],deck[0]];
 return deck;
}

export function createPracticeSession(questions, random=Math.random) {
 if (!questions.length) throw Error('The question bank is empty.');
 let deck=[], index=-1, attempted=0, correct=0, result=null, hint=false, draft='', choices=[];
 function redraw(previous) {
  deck=makePracticeDeck(questions,previous,random);
  index=-1;
 }
 function next() {
  if (index+1>=deck.length) redraw(deck[index]?.id);
  index++;
  result=null;
  hint=false;
  draft='';
  choices=shuffle(deck[index].choices ?? [],random);
 }
 function reset() {
  const previous=deck[index]?.id;
  correct=attempted=0;
  redraw(previous);
  next();
 }
 function submit(input) {
  if (result) return result;
  const graded=gradePracticeAnswer(deck[index],input);
  if (graded.kind==='invalid') return graded;
  attempted++;
  if (graded.kind==='correct') correct++;
  result=graded;
  return result;
 }
 function read() {
  return {question:deck[index], position:index+1, total:deck.length, attempted, correct,
   percent:attempted ? Math.round(correct / attempted * 100) : 0, result,hint,draft,choices};
 }
 reset();
 return {next,reset,submit,read,showHint(){hint=true},setDraft(value){draft=value}};
}

let bankPromise, session;
const loadBank = () => bankPromise ??= import('./practice-questions.mjs').then(module=>module.PRACTICE_QUESTIONS);
const labels = {correct:'Correct',almost:'Almost correct',incorrect:'Incorrect'};
const numberFormat = new Intl.NumberFormat('en-US',{maximumSignificantDigits:7,useGrouping:true});

function printAnswer({answer,unit}) {
 if (typeof answer !== 'number') return answer;
 return numberFormat.format(answer)+(unit?' '+unit:'');
}

function element(tag, parent, attributes={}, value='') {
 const node=document.createElement(tag);
 for (const [key,val] of Object.entries(attributes)) node.setAttribute(key,val);
 if (value) node.textContent=value;
 parent.append(node);
 return node;
}

export async function mountPractice(panel) {
 const head=element('div',panel,{class:'practice-head'});
 element('h3',head,{id:'practice-title',tabindex:'-1'},'Practice mode');
 const progress=element('p',head,{id:'practice-progress',class:'practice-meta','aria-live':'polite'},'Loading questions…');
 element('p',panel,{},'Try a short calculation or a circuit question. Your score stays in this session; no account needed.');
 const content=element('div',panel,{class:'practice-content'});
 try {
  const questions=await loadBank();
  if (!panel.isConnected) return;
  session ??= createPracticeSession(questions);
 } catch {
  progress.textContent='Practice questions could not load.';
  element('p',content,{},'Refresh the page to try again.');
  return;
 }
 const topic=element('p',content,{class:'practice-meta',id:'practice-topic'});
 const question=element('p',content,{class:'lab-practice-question',id:'practice-question'});
 const form=element('form',content,{id:'practice-form','aria-labelledby':'practice-question'});
 const field=element('div',form,{class:'practice-answer'});
 const controls=element('div',form,{class:'lab-actions practice-controls'});
 const check=element('button',controls,{class:'run',type:'submit'},'Check answer');
 const hintButton=element('button',controls,{type:'button','aria-controls':'practice-hint','aria-expanded':'false'},'Hint');
 const nextButton=element('button',controls,{type:'button'},'New question');
 const resetButton=element('button',controls,{type:'button'},'Reset practice');
 const feedback=element('p',content,{id:'practice-feedback',class:'lab-practice-feedback practice-feedback',role:'status'});
 const hint=element('p',content,{id:'practice-hint',class:'practice-hint','aria-live':'polite'});
 const explanation=element('p',content,{id:'practice-explanation',class:'practice-explanation'});
 const score=element('p',content,{id:'practice-score',class:'practice-score'});
 let numeric;

 function updateStatus(grade=session.read().result) {
  const state=session.read(), q=state.question;
  feedback.dataset.result=grade?.kind ?? '';
  feedback.textContent=grade ? grade.kind==='invalid' ? grade.message : labels[grade.kind]+': '+printAnswer(q) : '';
  explanation.textContent=grade && grade.kind!=='invalid' ? q.explanation : '';
  explanation.hidden=!explanation.textContent;
  hint.textContent=state.hint ? q.hint : '';
  hint.hidden=!state.hint;
  hintButton.setAttribute('aria-expanded',String(state.hint));
  score.textContent=state.correct+' correct · '+state.attempted+' attempted · '+state.percent+'%';
  check.disabled=!!state.result;
  if (numeric) numeric.readOnly=!!state.result;
  for(const radio of field.querySelectorAll('input[type="radio"]')) radio.disabled=!!state.result;
 }
 function draw() {
  const state=session.read(), q=state.question;
  progress.textContent='Question '+state.position+' of '+state.total;
  topic.textContent=q.category+' · '+q.difficulty.charAt(0).toUpperCase()+q.difficulty.slice(1);
  question.textContent=q.question;
  question.dataset.questionId=q.id;
  field.replaceChildren();
  numeric=null;
  if(q.choices) {
   const group=element('fieldset',field,{id:'practice-answer',class:'practice-options','aria-describedby':'practice-question'});
   element('legend',group,{},'Your answer');
   for(const choice of state.choices) {
    const option=element('label',group,{class:'practice-option'});
    const radio=element('input',option,{type:'radio',name:'practice-choice',value:choice});
    radio.checked=state.draft===choice;
    element('span',option,{},choice);
   }
  } else {
   const prompt=element('label',field,{for:'practice-answer'},'Your answer'+(q.unit?' ('+q.unit+')':''));
   numeric=element('input',prompt,{id:'practice-answer',type:'text',inputmode:'text',maxlength:'64',
    autocomplete:'off',spellcheck:'false','aria-describedby':'practice-question'});
   numeric.value=state.draft;
  }
  updateStatus();
 }
 const selection=()=>numeric?.value ?? field.querySelector('input:checked')?.value ?? '';
 form.addEventListener('input',()=>session.setDraft(selection()));
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const grade=session.submit(selection());
  updateStatus(grade);
 });
 hintButton.addEventListener('click',()=>{session.showHint();updateStatus()});
 nextButton.addEventListener('click',()=>{session.next();draw()});
 resetButton.addEventListener('click',()=>{session.reset();draw()});
 draw();
}

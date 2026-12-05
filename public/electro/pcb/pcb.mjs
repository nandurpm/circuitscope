const markers=[...document.querySelectorAll('.pcb-marker')];
for(const marker of markers){
 const part=document.getElementById(marker.hash.slice(1));
 if(!part)continue;
 const summary=part.querySelector('summary');
 marker.setAttribute('aria-controls',part.id);
 marker.setAttribute('aria-expanded',String(part.open));
 part.addEventListener('toggle',()=>marker.setAttribute('aria-expanded',String(part.open)));
 marker.addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  part.open=true;
  summary.focus();
 });
}
for(const form of document.querySelectorAll('#pcb-quiz, #solder-quiz')){
 const score=form.querySelector('[role=status]');
 form.querySelector('.pcb-quiz-actions').hidden=false;
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const answers=form.querySelectorAll('[data-correct]');
  const matched=[...answers].filter(el=>el.checked).length;
  const tamil=document.createElement('span');
  tamil.lang='ta';
  tamil.className='pcb-quiz-ta';
  tamil.textContent=`மதிப்பெண்: ${answers.length}-ல் ${matched}. விடைகளின் விளக்கங்களைப் படியுங்கள்.`;
  score.replaceChildren(`Score: ${matched} of ${answers.length}. Read the answer explanations to review. `,tamil);
 });
 form.addEventListener('change',()=>{score.textContent='';});
 form.addEventListener('reset',()=>{score.textContent='';});
}

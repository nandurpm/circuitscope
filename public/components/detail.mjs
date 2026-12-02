import {load,save} from './storage.mjs';
const id=document.querySelector('[data-component-id]').dataset.componentId;
save('recent',[id,...load('recent').filter(x=>typeof x==='string'&&x!==id)].slice(0,6));
const link=document.getElementById('photo-open');
const dialog=document.getElementById('photo-dialog');
const area=document.getElementById('zoom-area');
const zoom=document.getElementById('photo-zoom');
link.addEventListener('click',event=>{
  if (event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||typeof dialog.showModal!=='function')return;
  event.preventDefault();
  if (!area.children.length)area.append(link.querySelector('img').cloneNode());
  dialog.showModal();
});
zoom.addEventListener('click',()=>{
  const active=area.classList.toggle('zoomed');
  zoom.setAttribute('aria-pressed',String(active));zoom.textContent=active?'Zoom out':'Zoom in';
});
dialog.addEventListener('close',()=>{
  area.classList.remove('zoomed');zoom.setAttribute('aria-pressed','false');zoom.textContent='Zoom in';area.scrollTo(0,0);
});

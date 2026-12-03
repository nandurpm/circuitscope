import {load,save} from './storage.mjs';
const $ = id => document.getElementById(id);
const grid = $('component-grid');
const cards = [...grid.children];
const controls = $('catalog-controls');
const compare = new Set();
const bookmarks = new Set(load('bookmarks').filter(x => typeof x === 'string'));
const record = new Map(JSON.parse($('compare-data').textContent).map(row=>[row.id,row]));
const norm = s => s.toLocaleLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
const create = (tag,text) => Object.assign(document.createElement(tag),text === undefined ? {} : {textContent:text});
const anchor = (row) => Object.assign(create('a',row.name),{href:'/components/'+row.id+'/'});
const inCategory = (card,category) => card.dataset.category===category || (card.dataset.additionalCategories??'').split(' ').includes(category);
function update() {
  const terms = norm($('query').value).split(' ').filter(Boolean);
  const category = $('category').value, sub = $('subcategory').value, level = $('level').value;
  let count = 0;
  for (const card of cards) {
    const {id,terms:words,sub:part,level:difficulty} = card.dataset;
    card.hidden = !terms.every(t=>norm(words).includes(t)) || (category && !inCategory(card,category)) || (sub && part !== sub) || (level && difficulty !== level) || ($('saved-only').checked && !bookmarks.has(id));
    count += Number(!card.hidden);
  }
  grid.classList.toggle('list-view',$('layout').value === 'list');
  $('results').textContent = count ? `${count} of ${cards.length} components` : 'No matching components. Try another term or reset filters.';
}
function updateCompare(message='') {
  $('compare-open').textContent = `Compare (${compare.size}/3)`;
  $('compare-open').disabled = compare.size < 2;
  $('compare-reset').disabled = !compare.size;
  $('compare-status').textContent = message || (compare.size===1 ? 'Choose one or two more components.' : '');
  for (const card of cards) card.querySelector('[data-compare]').checked=compare.has(card.dataset.id);
}
function showCompare() {
  if (compare.size < 2) return;
  const chosen = [...compare].map(id=>record.get(id));
  const table = create('table'); const head = table.createTHead().insertRow();
  const label = create('th','Feature');label.scope='col';head.append(label);
  for (const row of chosen) {
    const cell = create('th');cell.scope='col';cell.append(anchor(row));
    cell.append(Object.assign(create('img'),{src:'/components/photos/'+row.id+'-card.webp',alt:row.photo}));
    head.append(cell);
  }
  const body = table.createTBody();
  for (const [title,key] of [['What it does','detail'],['Typical use','use'],['How to identify','identify'],['Selection checks','choose'],['Limitations','limits']]) {
    const tr=body.insertRow();const th=create('th',title);th.scope='row';tr.append(th);
    for(const row of chosen) tr.insertCell().textContent=row[key];
  }
  $('compare-content').replaceChildren(table);
  $('compare-dialog').showModal();
}
for(const card of cards) {
  const id=card.dataset.id;
  const button=card.querySelector('[data-save]');
  const sync=()=>{button.setAttribute('aria-pressed',String(bookmarks.has(id)));button.textContent=bookmarks.has(id)?'Saved':'Save';};
  sync();
  button.onclick=()=>{
    if(bookmarks.has(id)) bookmarks.delete(id);else bookmarks.add(id);
    const saved=save('bookmarks',[...bookmarks]);sync();update();
    $('bookmark-status').textContent=saved?(bookmarks.has(id)?'Bookmark saved in this browser.':'Bookmark removed.'):'Browser storage unavailable. This change lasts only for this visit.';
  };
  card.querySelector('[data-compare]').onchange=e=>{
    if(!e.target.checked) compare.delete(id);
    else if(compare.size<3) compare.add(id);
    else return updateCompare('Up to three components can be compared.');
    updateCompare();
  };
  card.querySelector('.card-actions').hidden=false;
}
controls.addEventListener('input',e=>{
  if(e.target.id==='sort') grid.append(...(e.target.value==='az'?cards:[...cards].reverse()));
  if(e.target.id==='category'){
    const category=e.target.value;
    $('subcategory').value='';
    for(const opt of $('subcategory').options) opt.hidden=!!(opt.value && category && !cards.some(c=>inCategory(c,category)&&c.dataset.sub===opt.value));
  }
  update();
});
controls.addEventListener('submit',event=>event.preventDefault());
controls.addEventListener('reset',event=>{
  event.preventDefault();
  $('query').value='';
  $('saved-only').checked=false;
  for(const select of controls.querySelectorAll('select')) select.selectedIndex=0;
  for(const opt of $('subcategory').options) opt.hidden=false;
  grid.append(...cards);update();
});
$('compare-open').onclick=showCompare;
for (const button of document.querySelectorAll('[data-compare-preset]')) {
  const ids = [...new Set(button.dataset.comparePreset.trim().split(/\s+/))];
  if (ids.length < 2 || ids.length > 3 || ids.some(id=>!record.has(id))) {
    button.hidden = true;
    continue;
  }
  button.onclick=()=>{
    compare.clear();for(const id of ids) compare.add(id);
    updateCompare();showCompare();
  };
}
$('compare-reset').onclick=()=>{compare.clear();updateCompare();};
for(const id of [...new Set(load('recent'))].slice(0,6)){
  const row=record.get(id); if(!row)continue;
  const li=create('li');li.append(anchor(row));$('recent-list').append(li);
}
$('recent-section').hidden=!$('recent-list').children.length;
controls.hidden=false;$('compare-controls').hidden=false;update();

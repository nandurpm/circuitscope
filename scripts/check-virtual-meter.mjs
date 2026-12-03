import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

class Element {
  children=[];
  listeners={};
  selectedIndex=0;
  hidden=false;
  disabled=false;
  setAttribute(key,value){this[key]=value}
  append(node){this.children.push(node)}
  addEventListener(event,callback){this.listeners[event]=callback}
  get value(){return this.children[this.selectedIndex]?.textContent}
  choose(index){
    assert(!this.disabled);
    this.selectedIndex=index;
    this.listeners.change?.();
  }
}
const el=(tag,text,attrs={},parent)=>{
  const node=Object.assign(new Element(),{tag,textContent:text});
  for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value);
  parent?.append(node);
  return node;
};
const button=(label,parent,callback,attrs)=>{
  const node=el('button',label,attrs,parent);
  node.addEventListener('click',callback);return node;
};
const root=new Element();
const source=readFileSync(new URL('../public/electro/lab.mjs',import.meta.url),'utf8');
const pick=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b));
runInNewContext(pick('const select=','function svg(')+pick('const exercises=','function lesson(')+'\nmeter(root)',{el,button,root});
const find=(node,predicate)=>predicate(node)?node:node.children.map(x=>find(x,predicate)).find(Boolean);
const option=label=>find(root,n=>n.tag==='label'&&n.textContent===label).children[0];
const [ex,mode,jack,location,orientation]=['Exercise','Meter mode','Red jack','Probe placement','Probe orientation on the virtual cell'].map(option);
const readout=find(root,n=>n.role==='status');
const take=find(root,n=>n.tag==='button').listeners.click;
const set=(m,j,l)=>{mode.choose(m);jack.choose(j);location.choose(l)};
const check=expected=>{take();assert.equal(readout.textContent,expected)};
check('Check mode, jack and placement');
set(1,1,1);check('+1.50 V');
orientation.choose(1);assert.equal(readout.textContent,'—');check('−1.50 V');
jack.choose(2);check('Stop: short-circuit risk');
set(1,1,2);check('Check mode, jack and placement');
ex.choose(1);assert(orientation.disabled);assert.equal(readout.textContent,'—');
set(2,1,1);check('6.00 V RMS');
ex.choose(2);set(3,1,2);check('1.00 kΩ');
ex.choose(5);set(6,2,3);check('3.00 mA');
ex.choose(0);assert(!orientation.disabled);assert.equal(orientation.selectedIndex,0);
set(1,1,1);check('+1.50 V');
assert(find(root,n=>n.lang==='ta'&&n.textContent.includes('குறி')));
console.log('Virtual meter probe orientation, both signs, unsafe jack feedback, mode switching, reset and Tamil passed.');

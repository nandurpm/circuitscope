import {initialState, updateHolding} from './model.mjs';

const labels = {
  power: [['Off','அணைப்பு'], ['On','இயக்கம்']],
  start: [['Released','விடப்பட்டது'], ['Pressed','அழுத்தப்பட்டுள்ளது']],
  stop: [['Released','விடப்பட்டது'], ['Pressed','அழுத்தப்பட்டுள்ளது']],
  trip: [['Normal','இயல்பு'], ['Tripped','துண்டிக்கப்பட்டது']],
  coil: [['Off','இயங்கவில்லை'], ['On','இயங்குகிறது']],
  aux: [['Open','திறந்துள்ளது'], ['Closed','மூடியுள்ளது']]
};
const controlNames = {power:'Control power',start:'Start',stop:'Stop',trip:'Overload'};
const buttons = [...document.querySelectorAll('button[data-input]')];
const events = document.getElementById('events');
let state = {...initialState};
function label(target, values) {
  const tamil = document.createElement('span');
  tamil.lang = 'ta';
  tamil.textContent = values[1];
  target.replaceChildren(values[0] + ' · ', tamil);
}
function record(text) {
  const item = document.createElement('li');
  item.textContent = text;
  events.prepend(item);
  if (events.children.length > 6) events.lastElementChild.remove();
}
function render() {
  for (const button of buttons) {
    const name = button.dataset.input;
    button.setAttribute('aria-pressed', String(state[name]));
    label(button.querySelector('b'), labels[name][Number(state[name])]);
  }
  label(document.getElementById('coil'), labels.coil[Number(state.coil)]);
  label(document.getElementById('aux'), labels.aux[Number(state.coil)]);
}
for (const button of buttons) button.addEventListener('click', () => {
  const name = button.dataset.input;
  state = updateHolding(state, name);
  render();
  const action = controlNames[name] + ': ' + labels[name][Number(state[name])][0] + '.';
  record(action + ' Coil ' + (state.coil ? 'on.' : 'off.'));
  document.getElementById('holding-status').textContent = action + (state.coil ? ' Coil on; holding contact closed.' : ' Coil off; holding contact open.');
});
document.getElementById('holding-reset').addEventListener('click', () => {
  state = {...initialState};
  events.replaceChildren();
  render();
  record('Simulation reset. Coil off.');
  document.getElementById('holding-status').textContent = 'Simulation reset. Coil off; holding contact open.';
});
render();
record('Ready. Coil off.');
document.getElementById('experiment').hidden = false;

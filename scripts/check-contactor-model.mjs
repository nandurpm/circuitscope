import assert from 'node:assert/strict';
import {initialState, updateHolding} from '../public/electro/contactor/model.mjs';

function check(actions) {
  let state = initialState;
  for (const [input, coil] of actions) {
    const snapshot = {...state};
    const next = updateHolding(state, input);
    assert.deepEqual(state, snapshot, 'inputs must remain immutable');
    assert.equal(next.coil, coil, 'unexpected coil state after toggling ' + input);
    state = next;
  }
}
check([['start',true],['start',true],['stop',false],['stop',false],['start',true],['start',true],['trip',false],['trip',false]]);
check([['start',true],['start',true],['power',false],['power',false]]);
check([['start',true],['power',false],['power',true],['start',true],['stop',false]]);
check([['stop',false],['start',false],['power',false],['power',false],['stop',true],['start',true]]);
check([['trip',false],['start',false],['power',false],['power',false],['trip',true],['start',true]]);
check([['power',false],['start',false],['start',false],['power',false]]);
assert.throws(() => updateHolding(initialState, 'coil'), RangeError);
console.log('Contactor model: 33 transitions, input immutability, invalid input passed.');

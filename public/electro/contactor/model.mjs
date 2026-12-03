// Ideal holding logic, not a safety or mechanical model.
export const initialState = Object.freeze({power:true, start:false, stop:false, trip:false, coil:false});

export function updateHolding(previous, input) {
  if (!['power', 'start', 'stop', 'trip'].includes(input)) throw new RangeError('Unknown simulation input');
  const next = {...previous, [input]: !previous[input]};
  next.coil = next.power && !next.stop && !next.trip && (next.start || previous.coil);
  return next;
}

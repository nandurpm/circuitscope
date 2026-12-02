export function load(key) {
  try {
    const value = JSON.parse(localStorage.getItem('cs.library.' + key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch { return []; }
}
export function save(key, value) {
  try { localStorage.setItem('cs.library.' + key, JSON.stringify(value)); return true; }
  catch { return false; }
}

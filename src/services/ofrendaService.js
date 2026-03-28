import { getItem, setItem } from './storage';

const KEY = 'ofrendas';

export function getOfrendas() {
  return getItem(KEY, []);
}

export function saveOfrenda(ofrenda) {
  const ofrendas = getOfrendas();
  if (ofrenda.id) {
    const idx = ofrendas.findIndex(o => o.id === ofrenda.id);
    if (idx >= 0) ofrendas[idx] = ofrenda;
    else ofrendas.push(ofrenda);
  } else {
    ofrendas.push({ ...ofrenda, id: crypto.randomUUID() });
  }
  setItem(KEY, ofrendas);
  return getOfrendas();
}

export function deleteOfrenda(id) {
  const ofrendas = getOfrendas().filter(o => o.id !== id);
  setItem(KEY, ofrendas);
  return ofrendas;
}

export function updateOfrenda(updated) {
  const ofrendas = getOfrendas();
  const idx = ofrendas.findIndex(o => o.id === updated.id);
  if (idx >= 0) {
    ofrendas[idx] = updated;
    setItem(KEY, ofrendas);
  }
  return getOfrendas();
}

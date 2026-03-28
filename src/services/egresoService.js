import { getItem, setItem } from './storage';

const KEY = 'egresos';

export function getEgresos() {
  return getItem(KEY, []);
}

export function saveEgreso(egreso) {
  const egresos = getEgresos();
  egresos.push({ ...egreso, id: crypto.randomUUID() });
  setItem(KEY, egresos);
  return getEgresos();
}

export function updateEgreso(updated) {
  const egresos = getEgresos();
  const idx = egresos.findIndex(e => e.id === updated.id);
  if (idx >= 0) {
    egresos[idx] = updated;
    setItem(KEY, egresos);
  }
  return getEgresos();
}

export function deleteEgreso(id) {
  const egresos = getEgresos().filter(e => e.id !== id);
  setItem(KEY, egresos);
  return egresos;
}

import { getItem, setItem } from './storage';

const KEY = 'groups';

export function getGroups() {
  return getItem(KEY, []);
}

export function saveGroup(group) {
  const groups = getGroups();
  const existing = groups.findIndex(g => g.id === group.id);
  if (existing >= 0) {
    groups[existing] = group;
  } else {
    groups.push({ ...group, id: crypto.randomUUID(), teachers: [], startDate: null });
  }
  setItem(KEY, groups);
  return getGroups();
}

export function deleteGroup(id) {
  const groups = getGroups().filter(g => g.id !== id);
  setItem(KEY, groups);
  return groups;
}

export function updateGroup(group) {
  const groups = getGroups();
  const idx = groups.findIndex(g => g.id === group.id);
  if (idx >= 0) {
    groups[idx] = group;
    setItem(KEY, groups);
  }
  return getGroups();
}

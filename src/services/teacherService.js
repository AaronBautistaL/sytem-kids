import { getItem, setItem } from './storage';

const KEY = 'teachers';

export function getTeachers() {
  return getItem(KEY, []);
}

export function saveTeacher(teacher) {
  const teachers = getTeachers();
  const existing = teachers.findIndex(t => t.id === teacher.id);
  if (existing >= 0) {
    teachers[existing] = teacher;
  } else {
    teachers.push({ ...teacher, id: crypto.randomUUID() });
  }
  setItem(KEY, teachers);
  return getTeachers();
}

export function deleteTeacher(id) {
  const teachers = getTeachers().filter(t => t.id !== id);
  setItem(KEY, teachers);
  return teachers;
}

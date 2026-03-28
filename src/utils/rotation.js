import { parseISO, nextSunday, isSunday, addWeeks, addDays, format, differenceInWeeks, startOfDay, previousSunday } from 'date-fns';

function getFirstSunday(dateStr) {
  const d = parseISO(dateStr);
  if (isSunday(d)) return d;
  return nextSunday(d);
}

// Returns the Sunday that anchors the week containing the given date
export function getWeekSunday(date) {
  const d = startOfDay(date);
  if (isSunday(d)) return d;
  return previousSunday(d);
}

// Returns the 3 class days (Sun, Tue, Thu) for a given anchor Sunday
export function getClassDays(sunday) {
  return [
    sunday,
    addDays(sunday, 2), // Tuesday
    addDays(sunday, 4), // Thursday
  ];
}

export function getTeacherForWeek(group, teachers, targetDate) {
  if (!group.startDate || !group.teachers || group.teachers.length === 0) return null;
  const startSunday = getFirstSunday(group.startDate);
  const target = startOfDay(targetDate);
  const elapsed = differenceInWeeks(target, startSunday);
  if (elapsed < 0) return null;
  const idx = elapsed % group.teachers.length;
  const teacherId = group.teachers[idx];
  return teachers.find(t => t.id === teacherId) || null;
}

// Returns upcoming weeks each with { sunday, days: [{date, label}], teacher }
export function getUpcomingSchedule(group, teachers, weeksCount = 8) {
  if (!group.startDate || !group.teachers || group.teachers.length === 0) return [];
  const today = startOfDay(new Date());
  const currentSunday = isSunday(today) ? today : nextSunday(today);
  const schedule = [];
  for (let i = 0; i < weeksCount; i++) {
    const sunday = addWeeks(currentSunday, i);
    const teacher = getTeacherForWeek(group, teachers, sunday);
    const days = [
      { date: sunday,           dateStr: format(sunday,           'yyyy-MM-dd'), label: 'Domingo'  },
      { date: addDays(sunday, 2), dateStr: format(addDays(sunday, 2), 'yyyy-MM-dd'), label: 'Martes'   },
      { date: addDays(sunday, 4), dateStr: format(addDays(sunday, 4), 'yyyy-MM-dd'), label: 'Jueves'   },
    ];
    schedule.push({ sunday, sundayStr: format(sunday, 'yyyy-MM-dd'), days, teacher });
  }
  return schedule;
}

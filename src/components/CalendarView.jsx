import { useState } from 'react';
import {
  startOfMonth, endOfMonth, eachDayOfInterval,
  getDay, format, addMonths, subMonths,
  isSunday, startOfDay, isToday, isBefore
} from 'date-fns';
import { es } from 'date-fns/locale';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getTeacherForWeek } from '../utils/rotation';

const CLASS_DAYS = new Set([0, 2, 4]); // Sunday=0, Tuesday=2, Thursday=4
const DAY_LABELS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export default function CalendarView({ group, teachers }) {
  const [currentMonth, setCurrentMonth] = useState(startOfMonth(new Date()));

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Pad start with empty cells to align first day of month
  const startPadding = getDay(monthStart); // 0=Sun
  const paddedDays = [...Array(startPadding).fill(null), ...days];
  const remainder = paddedDays.length % 7;
  if (remainder !== 0) {
    paddedDays.push(...Array(7 - remainder).fill(null));
  }

  function getTeacherForDay(date) {
    if (!CLASS_DAYS.has(getDay(date))) return null;
    if (!group.startDate) return null;
    return getTeacherForWeek(group, teachers, date);
  }

  const today = startOfDay(new Date());

  return (
    <div className="bg-white rounded-3xl border-2 border-black p-5 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <button
          onClick={() => setCurrentMonth(m => subMonths(m, 1))}
          className="p-2 bg-orange-100 hover:bg-orange-200 text-black border border-black rounded-xl transition-colors"
        >
          <ChevronLeft className="w-5 h-5 stroke-[2.5]" />
        </button>
        <h3 className="text-base font-extrabold text-black capitalize flex items-center gap-2">
          🗓️ {format(currentMonth, 'MMMM yyyy', { locale: es })}
        </h3>
        <button
          onClick={() => setCurrentMonth(m => addMonths(m, 1))}
          className="p-2 bg-orange-100 hover:bg-orange-200 text-black border border-black rounded-xl transition-colors"
        >
          <ChevronRight className="w-5 h-5 stroke-[2.5]" />
        </button>
      </div>

      {/* Day headers */}
      <div className="grid grid-cols-7 mb-2">
        {DAY_LABELS.map(d => (
          <div
            key={d}
            className={`text-center text-xs py-1.5 font-black uppercase tracking-wider ${
              ['Dom', 'Mar', 'Jue'].includes(d)
                ? 'text-orange-600 bg-orange-50 rounded-lg border border-orange-200'
                : 'text-gray-400'
            }`}
          >
            {d}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7 gap-1">
        {paddedDays.map((day, idx) => {
          if (!day) {
            return <div key={`empty-${idx}`} />;
          }

          const isClassDay = CLASS_DAYS.has(getDay(day));
          const teacher = isClassDay ? getTeacherForDay(day) : null;
          const isCurrentDay = isToday(day);
          const isPast = isBefore(day, today) && !isCurrentDay;

          return (
            <div
              key={day.toISOString()}
              className={`relative flex flex-col items-center py-1.5 px-1 rounded-xl min-h-[58px] border ${
                isCurrentDay
                  ? 'border-2 border-black bg-orange-100 shadow-xs'
                  : isClassDay
                  ? 'border-orange-200 bg-orange-50/40'
                  : 'border-transparent bg-gray-50/50'
              }`}
            >
              {/* Day number */}
              <span className={`text-xs mb-1 font-extrabold ${
                isCurrentDay
                  ? 'text-black'
                  : isPast
                  ? 'text-gray-300'
                  : isClassDay
                  ? 'text-orange-900'
                  : 'text-gray-400'
              }`}>
                {format(day, 'd')}
              </span>

              {/* Teacher badge on class days */}
              {isClassDay && (
                teacher ? (
                  <div
                    className={`px-1 py-0.5 rounded-md text-white text-center font-extrabold leading-tight w-full truncate border border-black/20 ${
                      isPast ? 'opacity-40' : 'opacity-100 shadow-2xs'
                    }`}
                    style={{ backgroundColor: teacher.color || '#ff6b00', fontSize: '0.62rem' }}
                    title={teacher.name}
                  >
                    {teacher.name}
                  </div>
                ) : (
                  <div className="w-5 h-5 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center">
                    <span className="text-gray-300 text-[10px]">?</span>
                  </div>
                )
              )}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      {group.teachers && group.teachers.length > 0 && (
        <div className="mt-4 pt-4 border-t border-gray-200 flex flex-wrap gap-2 items-center">
          {group.teachers.map(tid => {
            const t = teachers.find(x => x.id === tid);
            if (!t) return null;
            return (
              <div
                key={tid}
                className="flex items-center gap-1.5 rounded-full px-2.5 py-1 border border-black/10 bg-white"
              >
                <div
                  className="w-3.5 h-3.5 rounded-full flex items-center justify-center text-white text-[9px] font-black border border-black/20"
                  style={{ backgroundColor: t.color || '#ff6b00' }}
                >
                  {t.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-xs font-bold text-black">{t.name}</span>
              </div>
            );
          })}
          <div className="flex items-center gap-1.5 ml-auto">
            <span className="text-xs bg-orange-500 text-white font-black px-2.5 py-0.5 rounded-full border border-black">
              Dom · Mar · Jue
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

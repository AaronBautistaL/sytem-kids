import { useState } from 'react';
import { useTeachers } from '../hooks/useTeachers';
import { useGroups } from '../hooks/useGroups';
import { useTopics } from '../hooks/useTopics';
import { getTeacherForWeek, getClassDays } from '../utils/rotation';
import { format, isSunday, nextSunday, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { Plus, X, Check, BookOpen, Users, Sparkles, Calendar, ChevronRight } from 'lucide-react';
import Portal from '../components/Portal';

const GROUP_CARD_GRADIENTS = [
  'from-orange-500 to-amber-600',
  'from-amber-500 to-orange-600',
  'from-orange-600 to-red-600',
  'from-amber-600 to-yellow-600',
  'from-orange-500 to-yellow-500',
  'from-yellow-500 to-orange-600',
];

function TopicModal({ groups, currentTopic, onSave, onClose }) {
  const [topic, setTopic] = useState(currentTopic?.topic || '');
  const [selectedGroups, setSelectedGroups] = useState(
    new Set(currentTopic?.groupIds || groups.map(g => g.id))
  );

  function toggleGroup(id) {
    setSelectedGroups(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function handleSave() {
    if (!topic.trim()) return;
    onSave({ topic: topic.trim(), groupIds: [...selectedGroups] });
  }

  return (
    <Portal>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div className="bg-white rounded-3xl shadow-2xl border-2 border-black w-full max-w-md overflow-hidden">
          {/* Header */}
          <div className="px-6 pt-6 pb-5 bg-gradient-to-r from-orange-500 to-amber-500 border-b-2 border-black">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-white">
                <span className="text-3xl p-1 bg-black/20 rounded-2xl">📖</span>
                <div>
                  <h3 className="text-lg font-extrabold text-white leading-tight">Tema de la Semana</h3>
                  <p className="text-orange-100 text-xs font-semibold">Lección Bíblica para los Niños</p>
                </div>
              </div>
              <button onClick={onClose} className="p-2 bg-black/30 hover:bg-black/50 rounded-full text-white border border-white/20 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="px-6 py-5 space-y-5 bg-[#fff8f5]">
            <div>
              <label className="block text-sm font-extrabold text-black mb-1.5 flex items-center gap-1.5">
                ✏️ Nombre del Tema *
              </label>
              <input
                autoFocus
                className="w-full border-2 border-gray-300 rounded-2xl px-4 py-3 focus:outline-none focus:border-orange-500 text-sm font-bold text-black placeholder-gray-400 bg-white shadow-sm"
                placeholder="Ej: David y Goliat, El buen samaritano..."
                value={topic}
                onChange={e => setTopic(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSave()}
              />
            </div>

            <div>
              <label className="block text-sm font-extrabold text-black mb-2 flex items-center gap-1.5">
                📚 Asignar a los Grupos
              </label>
              <div className="space-y-2">
                {groups.map(g => (
                  <label
                    key={g.id}
                    onClick={() => toggleGroup(g.id)}
                    className={`flex items-center gap-3 p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                      selectedGroups.has(g.id)
                        ? 'border-orange-500 bg-orange-50/80 text-black font-bold shadow-sm'
                        : 'border-gray-200 bg-white hover:border-orange-300 text-gray-700'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                        selectedGroups.has(g.id) ? 'bg-orange-500 border-black' : 'border-gray-300 bg-white'
                      }`}
                    >
                      {selectedGroups.has(g.id) && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                    </div>
                    <span className="text-sm font-bold text-black">{g.name}</span>
                    {g.ageRange && (
                      <span className="text-xs font-semibold text-orange-700 ml-auto bg-orange-100 border border-orange-200 px-2.5 py-0.5 rounded-full">
                        {g.ageRange}
                      </span>
                    )}
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="px-6 pb-6 pt-2 bg-[#fff8f5] flex gap-3">
            <button
              onClick={handleSave}
              disabled={!topic.trim() || selectedGroups.size === 0}
              className="flex-1 bg-orange-500 hover:bg-orange-600 active:bg-orange-700 text-white font-extrabold py-3.5 rounded-2xl border-2 border-black shadow-md disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm tracking-wide"
            >
              💾 Guardar Tema
            </button>
            <button
              onClick={onClose}
              className="border-2 border-black text-black bg-white hover:bg-gray-100 font-extrabold px-5 py-3.5 rounded-2xl transition-colors text-sm"
            >
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}

export default function Dashboard() {
  const { teachers } = useTeachers();
  const { groups } = useGroups();
  const { saveWeeklyTopic, deleteWeeklyTopic, getTopicForWeek } = useTopics();
  const [showModal, setShowModal] = useState(false);

  const today = startOfDay(new Date());
  const thisSunday = isSunday(today) ? today : nextSunday(today);
  const thisSundayStr = format(thisSunday, 'yyyy-MM-dd');
  const classDays = getClassDays(thisSunday);
  const weekLabel = format(thisSunday, "d 'de' MMMM yyyy", { locale: es });
  const dayLabels = ['🌅 Domingo', '📖 Martes', '🙏 Jueves'];

  const currentTopic = getTopicForWeek(thisSundayStr);

  function handleSaveTopic({ topic, groupIds }) {
    saveWeeklyTopic({ weekDate: thisSundayStr, topic, groupIds });
    setShowModal(false);
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">

      {/* Hero banner */}
      <div className="relative rounded-3xl overflow-hidden border-2 border-black shadow-xl bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 text-white">
        {/* Floating background animals & stars */}
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <span className="absolute text-5xl opacity-20 animate-float"  style={{ top: '10%',  right: '8%',  animationDelay: '0s'   }}>🐑</span>
          <span className="absolute text-4xl opacity-20 animate-float2" style={{ top: '55%',  right: '20%', animationDelay: '1s'   }}>🕊️</span>
          <span className="absolute text-3xl opacity-25 animate-float"  style={{ top: '15%',  right: '32%', animationDelay: '2s'   }}>⭐</span>
          <span className="absolute text-4xl opacity-20 animate-float2" style={{ bottom: '8%', right: '5%',  animationDelay: '0.5s' }}>🐟</span>
          <span className="absolute text-5xl opacity-15 animate-float"  style={{ top: '20%',  right: '55%', animationDelay: '1.5s' }}>🦁</span>
          <span className="absolute text-3xl opacity-25 animate-wiggle" style={{ bottom: '10%',right: '42%', animationDelay: '0.3s' }}>🌟</span>
        </div>

        <div className="relative z-10 px-6 py-8 sm:px-8 sm:py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 bg-black/20 backdrop-blur-md border border-white/20 text-white text-xs font-black px-3 py-1 rounded-full mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" /> ¡Bienvenido a la Escuela Dominical! 🎉
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight drop-shadow-sm">
              Panel Principal
            </h2>
            <p className="text-orange-100 text-sm sm:text-base font-medium mt-1 max-w-xl">
              Coordinación y lecciones para la semana del{' '}
              <span className="bg-black/90 text-amber-300 px-3 py-0.5 rounded-full font-black border border-amber-300/30 inline-block mt-1 sm:mt-0">
                {weekLabel}
              </span>
            </p>
          </div>

          <div className="bg-black/80 backdrop-blur-md rounded-2xl p-4 border-2 border-orange-300/40 text-center min-w-[200px] shadow-lg">
            <span className="text-3xl block mb-1">🎈</span>
            <span className="text-xs font-extrabold text-orange-200 uppercase tracking-widest block">Edición Especial</span>
            <span className="text-sm font-bold text-white block">Niños de Dios ✨</span>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-3xl p-6 border-2 border-black shadow-md flex items-center justify-between hover:scale-[1.01] transition-transform">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-orange-100 border-2 border-black flex items-center justify-center text-3xl shadow-sm animate-wiggle">
              👩‍🏫
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-gray-500">Total Maestros</p>
              <p className="text-4xl font-black text-black">{teachers.length}</p>
            </div>
          </div>
          <span className="text-xs font-bold text-orange-700 bg-orange-100 border border-orange-300 px-3 py-1 rounded-full">
            Activos 🌟
          </span>
        </div>

        <div className="bg-white rounded-3xl p-6 border-2 border-black shadow-md flex items-center justify-between hover:scale-[1.01] transition-transform">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-100 border-2 border-black flex items-center justify-center text-3xl shadow-sm animate-float">
              📚
            </div>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-gray-500">Grupos de Niños</p>
              <p className="text-4xl font-black text-black">{groups.length}</p>
            </div>
          </div>
          <span className="text-xs font-bold text-amber-800 bg-amber-100 border border-amber-300 px-3 py-1 rounded-full">
            Clases 🎒
          </span>
        </div>
      </div>

      {/* Tema de la semana card */}
      <div className={`rounded-3xl border-2 border-black p-6 shadow-md transition-all ${
        currentTopic
          ? 'bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 text-white'
          : 'bg-white border-dashed border-gray-400'
      }`}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <div className={`w-14 h-14 rounded-2xl border-2 border-black flex items-center justify-center text-3xl flex-shrink-0 ${
              currentTopic ? 'bg-black/90 text-white' : 'bg-orange-100 text-orange-600'
            }`}>
              📖
            </div>
            <div className="min-w-0">
              <span className={`text-xs font-extrabold uppercase tracking-widest block mb-0.5 ${
                currentTopic ? 'text-orange-100' : 'text-gray-400'
              }`}>
                Lección de la Semana
              </span>
              {currentTopic ? (
                <p className="text-2xl font-black text-white truncate drop-shadow">{currentTopic.topic}</p>
              ) : (
                <p className="text-base font-bold text-gray-500 italic">No se ha asignado tema para esta semana aún</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            {currentTopic && (
              <button
                onClick={() => deleteWeeklyTopic(thisSundayStr)}
                className="p-3 bg-black/30 hover:bg-black/50 text-white border border-white/30 rounded-2xl transition-colors font-bold text-sm"
                title="Eliminar tema"
              >
                <X className="w-5 h-5" />
              </button>
            )}
            <button
              onClick={() => setShowModal(true)}
              className={`flex items-center justify-center gap-2 px-5 py-3.5 rounded-2xl font-black text-sm border-2 border-black shadow-md transition-transform hover:scale-105 active:scale-95 ${
                currentTopic
                  ? 'bg-black text-white hover:bg-gray-900'
                  : 'bg-orange-500 text-white hover:bg-orange-600'
              }`}
            >
              <Plus className="w-5 h-5 stroke-[3]" />
              {currentTopic ? 'Cambiar Tema' : 'Asignar Tema'}
            </button>
          </div>
        </div>
      </div>

      {/* Esta semana sección */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-black text-black flex items-center gap-2">
            🗓️ Clases esta Semana
          </h3>
          <span className="text-xs font-bold text-black bg-orange-200 border border-black px-3 py-1 rounded-full">
            Domingo, Martes y Jueves
          </span>
        </div>

        {groups.length === 0 ? (
          <div className="bg-white rounded-3xl border-2 border-dashed border-gray-300 p-12 text-center shadow-sm">
            <div className="text-6xl mb-3 animate-float">📚</div>
            <p className="text-gray-700 font-extrabold text-lg">No hay grupos configurados aún</p>
            <p className="text-gray-500 text-sm mt-1">Dirígete a la sección "Grupos" para añadir salones de clase.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {groups.map((group, gIdx) => {
              const teacher = getTeacherForWeek(group, teachers, thisSunday);
              const topicApplies = currentTopic?.groupIds?.includes(group.id);
              const gradient = GROUP_CARD_GRADIENTS[gIdx % GROUP_CARD_GRADIENTS.length];
              return (
                <div
                  key={group.id}
                  className="bg-white rounded-3xl border-2 border-black shadow-md overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all"
                >
                  {/* Card Header */}
                  <div className={`bg-gradient-to-r ${gradient} p-4 border-b-2 border-black text-white flex items-center justify-between`}>
                    <div>
                      <h4 className="font-black text-base text-white drop-shadow-sm">{group.name}</h4>
                      {group.ageRange && (
                        <span className="bg-black/30 border border-white/20 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full inline-block mt-0.5">
                          👶 {group.ageRange}
                        </span>
                      )}
                    </div>
                    <span className="text-3xl p-1 bg-black/20 rounded-2xl">🏫</span>
                  </div>

                  <div className="p-5 space-y-4">
                    {/* Topic badge */}
                    {topicApplies && (
                      <div className="bg-orange-50 border-2 border-orange-300 rounded-2xl p-3 flex items-center gap-2.5 text-orange-900">
                        <span className="text-xl">📖</span>
                        <div className="min-w-0">
                          <span className="text-[10px] font-black uppercase text-orange-600 block">Tema asignado</span>
                          <span className="font-extrabold text-xs text-black block truncate">{currentTopic.topic}</span>
                        </div>
                      </div>
                    )}

                    {/* Teacher info */}
                    {teacher ? (
                      <div className="space-y-3">
                        <div className="flex items-center gap-3 bg-gray-50 p-3 rounded-2xl border border-gray-200">
                          <div
                            className="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-xl flex-shrink-0 border-2 border-black shadow-sm"
                            style={{ backgroundColor: teacher.color || '#ff6b00' }}
                          >
                            {teacher.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <span className="text-[10px] font-black uppercase text-gray-400 block">Maestro de turno</span>
                            <p className="font-extrabold text-black text-sm truncate">{teacher.name}</p>
                            {teacher.phone && <p className="text-xs font-semibold text-gray-500">{teacher.phone}</p>}
                          </div>
                        </div>

                        {/* Class Days */}
                        <div className="space-y-1.5 pt-1">
                          {classDays.map((day, i) => (
                            <div key={i} className="flex items-center justify-between text-xs bg-orange-50/50 px-3 py-1.5 rounded-xl border border-orange-100">
                              <span className="font-black text-black">{dayLabels[i]}</span>
                              <span className="font-bold text-orange-800 bg-white border border-orange-200 px-2.5 py-0.5 rounded-lg shadow-2xs">
                                {format(day, "d 'de' MMM", { locale: es })}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-5 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                        <span className="text-3xl block mb-1">🤔</span>
                        <p className="text-xs font-extrabold text-gray-500">Sin maestro asignado</p>
                        <p className="text-[11px] font-semibold text-gray-400 mt-0.5">Asigna el rol en Grupos</p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {showModal && (
        <TopicModal
          groups={groups}
          currentTopic={currentTopic}
          onSave={handleSaveTopic}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}

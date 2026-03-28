import { useState } from 'react';
import { useTeachers } from '../hooks/useTeachers';
import { useGroups } from '../hooks/useGroups';
import { useTopics } from '../hooks/useTopics';
import { getTeacherForWeek, getClassDays } from '../utils/rotation';
import { format, isSunday, nextSunday, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { BookMarked, Plus, X, Check } from 'lucide-react';
import Portal from '../components/Portal';

const GROUP_CARD_GRADIENTS = [
  'from-violet-500 to-purple-600',
  'from-pink-500 to-rose-500',
  'from-amber-400 to-orange-500',
  'from-teal-500 to-cyan-600',
  'from-blue-500 to-indigo-600',
  'from-green-500 to-emerald-600',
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="px-6 pt-6 pb-4" style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-white">
              <span className="text-2xl">📖</span>
              <h3 className="text-lg font-bold">Tema de la semana</h3>
            </div>
            <button onClick={onClose} className="p-1.5 bg-white/20 hover:bg-white/30 rounded-full text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-violet-200 text-xs mt-1">Escribe el tema y asígnalo a los grupos</p>
        </div>

        <div className="px-6 py-5 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">✏️ Tema *</label>
            <input
              autoFocus
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-400 text-sm"
              placeholder="Ej: El buen pastor, La oración, La creación..."
              value={topic}
              onChange={e => setTopic(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSave()}
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">📚 Asignar a grupos</label>
            <div className="space-y-2">
              {groups.map(g => (
                <label key={g.id} className="flex items-center gap-3 p-3 rounded-xl border-2 border-gray-100 hover:border-violet-200 hover:bg-violet-50 cursor-pointer transition-colors">
                  <div
                    onClick={() => toggleGroup(g.id)}
                    className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                      selectedGroups.has(g.id) ? 'bg-violet-600 border-violet-600' : 'border-gray-300'
                    }`}
                  >
                    {selectedGroups.has(g.id) && <Check className="w-3 h-3 text-white" />}
                  </div>
                  <span className="text-sm font-medium text-gray-700">{g.name}</span>
                  {g.ageRange && <span className="text-xs text-gray-400 ml-auto bg-gray-100 px-2 py-0.5 rounded-full">{g.ageRange}</span>}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="px-6 pb-6 flex gap-3">
          <button
            onClick={handleSave}
            disabled={!topic.trim() || selectedGroups.size === 0}
            className="flex-1 text-white py-3 rounded-xl font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-violet-200"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
          >
            💾 Guardar tema
          </button>
          <button onClick={onClose} className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-medium hover:bg-gray-50">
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
    <div className="space-y-6">

      {/* Hero banner */}
      <div className="relative rounded-3xl overflow-hidden shadow-xl"
        style={{ background: 'linear-gradient(135deg, #4c1d95 0%, #5b21b6 50%, #1d4ed8 100%)' }}>
        {/* Floating animals */}
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <span className="absolute text-5xl opacity-20 animate-float"  style={{ top: '10%',  right: '8%',  animationDelay: '0s'   }}>🐑</span>
          <span className="absolute text-4xl opacity-20 animate-float2" style={{ top: '55%',  right: '20%', animationDelay: '1s'   }}>🕊️</span>
          <span className="absolute text-3xl opacity-20 animate-float"  style={{ top: '15%',  right: '30%', animationDelay: '2s'   }}>⭐</span>
          <span className="absolute text-4xl opacity-15 animate-float2" style={{ bottom: '8%', right: '5%',  animationDelay: '0.5s' }}>🐟</span>
          <span className="absolute text-5xl opacity-10 animate-float"  style={{ top: '20%',  right: '55%', animationDelay: '1.5s' }}>🦁</span>
          <span className="absolute text-3xl opacity-20 animate-wiggle" style={{ bottom: '10%',right: '40%', animationDelay: '0.3s' }}>🌟</span>
        </div>
        <div className="relative z-10 px-6 py-7">
          <p className="text-violet-300 text-sm font-medium mb-1">¡Bienvenido! 👋</p>
          <h2 className="text-3xl font-extrabold text-white leading-tight">Panel Principal</h2>
          <p className="text-violet-200 text-sm mt-1">
            Semana del <span className="text-amber-300 font-semibold">{weekLabel}</span>
          </p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl shadow-sm p-5 flex items-center gap-4 border border-purple-100">
          <div className="text-4xl animate-float" style={{ animationDelay: '0.2s' }}>👩‍🏫</div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Maestros</p>
            <p className="text-4xl font-extrabold text-violet-700">{teachers.length}</p>
          </div>
        </div>
        <div className="bg-white rounded-2xl shadow-sm p-5 flex items-center gap-4 border border-amber-100">
          <div className="text-4xl animate-float2" style={{ animationDelay: '0.5s' }}>📚</div>
          <div>
            <p className="text-xs text-gray-500 font-medium">Grupos</p>
            <p className="text-4xl font-extrabold text-amber-600">{groups.length}</p>
          </div>
        </div>
      </div>

      {/* Tema de la semana */}
      <div className={`rounded-2xl border-2 p-5 flex items-center justify-between gap-4 transition-all ${
        currentTopic
          ? 'bg-gradient-to-r from-violet-50 to-indigo-50 border-violet-300'
          : 'bg-white border-dashed border-gray-300'
      }`}>
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-3xl flex-shrink-0">📖</span>
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-0.5">Tema de esta semana</p>
            {currentTopic
              ? <p className="text-lg font-extrabold text-violet-800 truncate">{currentTopic.topic}</p>
              : <p className="text-sm text-gray-400 italic">Sin tema asignado aún</p>
            }
          </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          {currentTopic && (
            <button onClick={() => deleteWeeklyTopic(thisSundayStr)}
              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors">
              <X className="w-4 h-4" />
            </button>
          )}
          <button onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-violet-200 transition-transform hover:scale-105"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>
            <Plus className="w-4 h-4" />
            {currentTopic ? 'Cambiar' : 'Agregar'}
          </button>
        </div>
      </div>

      {/* Esta semana */}
      <div>
        <h3 className="text-lg font-extrabold text-gray-700 mb-3 flex items-center gap-2">
          🗓️ Esta semana
        </h3>

        {groups.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-14 text-center">
            <div className="text-6xl mb-3 animate-float">📚</div>
            <p className="text-gray-400 font-medium">No hay grupos configurados aún</p>
            <p className="text-gray-300 text-sm mt-1">Ve a "Grupos" para comenzar</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {groups.map((group, gIdx) => {
              const teacher = getTeacherForWeek(group, teachers, thisSunday);
              const topicApplies = currentTopic?.groupIds?.includes(group.id);
              const gradient = GROUP_CARD_GRADIENTS[gIdx % GROUP_CARD_GRADIENTS.length];
              return (
                <div key={group.id} className="bg-white rounded-2xl shadow-sm overflow-hidden border border-gray-100 hover:shadow-md transition-shadow">
                  {/* Card header gradient */}
                  <div className={`bg-gradient-to-r ${gradient} px-4 py-3 flex items-center justify-between`}>
                    <div>
                      <h4 className="font-extrabold text-white text-sm">{group.name}</h4>
                      {group.ageRange && <p className="text-white/70 text-xs">{group.ageRange}</p>}
                    </div>
                    <span className="text-2xl">🏫</span>
                  </div>

                  <div className="p-4 space-y-3">
                    {/* Topic */}
                    {topicApplies && (
                      <div className="flex items-center gap-2 bg-violet-50 text-violet-700 text-xs px-3 py-2 rounded-xl border border-violet-200">
                        <span>📖</span>
                        <span className="font-semibold truncate">{currentTopic.topic}</span>
                      </div>
                    )}

                    {/* Teacher */}
                    {teacher ? (
                      <>
                        <div className="flex items-center gap-3">
                          <div
                            className="w-11 h-11 rounded-full flex items-center justify-center text-white font-extrabold text-lg flex-shrink-0 shadow-md"
                            style={{ backgroundColor: teacher.color || '#6366f1' }}
                          >
                            {teacher.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-gray-800 text-sm">{teacher.name}</p>
                            {teacher.phone && <p className="text-xs text-gray-400">{teacher.phone}</p>}
                          </div>
                        </div>
                        {/* Days */}
                        <div className="space-y-1 pt-1 border-t border-gray-100">
                          {classDays.map((day, i) => (
                            <div key={i} className="flex items-center justify-between text-xs">
                              <span className="font-semibold text-gray-600">{dayLabels[i]}</span>
                              <span className="text-gray-400 bg-gray-50 px-2 py-0.5 rounded-lg">
                                {format(day, "d 'de' MMM", { locale: es })}
                              </span>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-3">
                        <span className="text-3xl">🤔</span>
                        <p className="text-xs text-gray-400 mt-1">Sin maestro asignado</p>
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


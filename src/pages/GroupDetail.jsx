import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useGroups } from '../hooks/useGroups';
import { useTeachers } from '../hooks/useTeachers';
import { format, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { ArrowUp, ArrowDown, X, ArrowLeft, Save, Plus, Calendar as CalendarIcon, Users, Sparkles } from 'lucide-react';
import CalendarView from '../components/CalendarView';

export default function GroupDetail() {
  const { id } = useParams();
  const { groups, updateGroup } = useGroups();
  const { teachers } = useTeachers();
  const [alert, setAlert] = useState('');

  const group = groups.find(g => g.id === id);

  const [form, setForm] = useState(group ? {
    name: group.name,
    description: group.description || '',
    ageRange: group.ageRange || '',
  } : {});

  const [selectedTeacherId, setSelectedTeacherId] = useState('');

  function showAlert(msg) {
    setAlert(msg);
    setTimeout(() => setAlert(''), 3000);
  }

  if (!group) {
    return (
      <div className="text-center py-20 max-w-xl mx-auto">
        <div className="text-6xl mb-4 animate-float">🔍</div>
        <h3 className="text-2xl font-black text-black">Grupo no encontrado</h3>
        <p className="text-gray-500 font-semibold mt-1">Es posible que este grupo haya sido eliminado.</p>
        <Link
          to="/grupos"
          className="inline-flex items-center gap-2 bg-orange-500 text-white font-extrabold px-6 py-3 rounded-2xl border-2 border-black shadow-md mt-6 hover:bg-orange-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Volver a Lista de Grupos
        </Link>
      </div>
    );
  }

  const assignedTeachers = (group.teachers || []).map(tid => teachers.find(t => t.id === tid)).filter(Boolean);

  // Exclude teachers already assigned to ANY group
  const allAssignedTeacherIds = groups.flatMap(g => g.teachers || []);
  const unassignedTeachers = teachers.filter(t => !allAssignedTeacherIds.includes(t.id));

  function saveInfo() {
    if (!form.name.trim()) return;
    updateGroup({ ...group, ...form });
    showAlert('Información actualizada');
  }

  function setStartDate(date) {
    updateGroup({ ...group, startDate: date });
    showAlert('Fecha de inicio del rol guardada');
  }

  function addTeacherToGroup() {
    if (!selectedTeacherId) return;
    const newTeachers = [...(group.teachers || []), selectedTeacherId];
    updateGroup({ ...group, teachers: newTeachers });
    setSelectedTeacherId('');
    showAlert('Maestro agregado al grupo');
  }

  function removeTeacherFromGroup(tid) {
    const newTeachers = (group.teachers || []).filter(t => t !== tid);
    updateGroup({ ...group, teachers: newTeachers });
    showAlert('Maestro removido del grupo');
  }

  function moveTeacher(index, direction) {
    const arr = [...(group.teachers || [])];
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= arr.length) return;
    [arr[index], arr[newIndex]] = [arr[newIndex], arr[index]];
    updateGroup({ ...group, teachers: arr });
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Back button + Banner */}
      <div>
        <Link
          to="/grupos"
          className="inline-flex items-center gap-2 text-black font-extrabold text-sm hover:text-orange-600 bg-white border-2 border-black px-4 py-2 rounded-2xl transition-colors shadow-xs mb-4"
        >
          <ArrowLeft className="w-4 h-4" /> Volver a Grupos
        </Link>

        <div className="rounded-3xl border-2 border-black p-6 bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 text-white shadow-xl flex items-center justify-between gap-4">
          <div>
            <span className="bg-black/20 text-white text-xs font-black px-3 py-1 rounded-full border border-white/20 inline-block mb-2">
              Detalle del Salón 🎒
            </span>
            <h2 className="text-3xl font-extrabold text-white">{group.name}</h2>
            {group.ageRange && <p className="text-orange-100 text-sm font-semibold mt-0.5">Edades: {group.ageRange}</p>}
          </div>
          <span className="text-5xl p-2 bg-black/20 rounded-3xl">🏫</span>
        </div>
      </div>

      {alert && (
        <div className="px-5 py-3 rounded-2xl text-sm font-black text-green-900 bg-green-200 border-2 border-black shadow-sm flex items-center gap-2">
          ✅ {alert}
        </div>
      )}

      {/* Group Info Form */}
      <div className="bg-white rounded-3xl border-2 border-black shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-4 border-b-2 border-black text-white flex items-center gap-2">
          <span className="text-xl p-1 bg-black/20 rounded-xl">📋</span>
          <h3 className="font-extrabold text-white text-base">Información del Grupo</h3>
        </div>
        <div className="p-6 space-y-4 bg-[#fff8f5]">
          <div>
            <label className="block text-sm font-extrabold text-black mb-1.5">✏️ Nombre del Grupo</label>
            <input
              className="w-full border-2 border-gray-300 rounded-2xl px-4 py-2.5 focus:border-orange-500 focus:outline-none text-sm font-bold text-black bg-white"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm font-extrabold text-black mb-1.5">📝 Descripción</label>
            <input
              className="w-full border-2 border-gray-300 rounded-2xl px-4 py-2.5 focus:border-orange-500 focus:outline-none text-sm font-bold text-black bg-white"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm font-extrabold text-black mb-1.5">🎂 Rango de Edad</label>
            <input
              className="w-full border-2 border-gray-300 rounded-2xl px-4 py-2.5 focus:border-orange-500 focus:outline-none text-sm font-bold text-black bg-white"
              value={form.ageRange}
              onChange={e => setForm(f => ({ ...f, ageRange: e.target.value }))}
              placeholder="Ej: 6 a 10 años"
            />
          </div>
          <button
            onClick={saveInfo}
            className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white font-extrabold px-6 py-3 rounded-2xl border-2 border-black shadow-md hover:scale-105 active:scale-95 transition-all text-sm"
          >
            <Save className="w-4 h-4" /> Guardar Cambios
          </button>
        </div>
      </div>

      {/* Assigned Teachers */}
      <div className="bg-white rounded-3xl border-2 border-black shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-orange-600 to-red-500 px-6 py-4 border-b-2 border-black text-white flex items-center gap-2">
          <span className="text-xl p-1 bg-black/20 rounded-xl">👩‍🏫</span>
          <h3 className="font-extrabold text-white text-base">Maestros Asignados (Orden de Rotación)</h3>
        </div>
        <div className="p-6 bg-[#fff8f5] space-y-4">
          {assignedTeachers.length === 0 ? (
            <p className="text-gray-500 font-bold text-sm italic bg-white p-4 rounded-2xl border-2 border-dashed border-gray-300">
              No hay maestros asignados a este grupo aún. Selecciona uno abajo.
            </p>
          ) : (
            <div className="space-y-2">
              {assignedTeachers.map((teacher, index) => (
                <div key={teacher.id} className="flex items-center gap-3 bg-white border-2 border-black rounded-2xl p-3 shadow-xs">
                  <span className="text-xs font-black text-black bg-orange-200 border border-black w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0">
                    {index + 1}
                  </span>
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-sm font-black flex-shrink-0 border border-black shadow-2xs"
                    style={{ backgroundColor: teacher.color || '#ff6b00' }}
                  >
                    {teacher.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="flex-1 font-extrabold text-black text-sm">{teacher.name}</span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => moveTeacher(index, -1)}
                      disabled={index === 0}
                      className="p-1.5 text-gray-700 hover:bg-orange-100 disabled:opacity-30 disabled:hover:bg-transparent rounded-xl border border-gray-200"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => moveTeacher(index, 1)}
                      disabled={index === assignedTeachers.length - 1}
                      className="p-1.5 text-gray-700 hover:bg-orange-100 disabled:opacity-30 disabled:hover:bg-transparent rounded-xl border border-gray-200"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => removeTeacherFromGroup(teacher.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-xl border border-gray-200"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {unassignedTeachers.length > 0 && (
            <div className="flex flex-col sm:flex-row gap-2 pt-2">
              <select
                className="flex-1 border-2 border-gray-300 rounded-2xl px-4 py-2.5 focus:border-orange-500 focus:outline-none text-sm font-bold text-black bg-white"
                value={selectedTeacherId}
                onChange={e => setSelectedTeacherId(e.target.value)}
              >
                <option value="">Seleccionar un maestro para agregar...</option>
                {unassignedTeachers.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
              <button
                onClick={addTeacherToGroup}
                disabled={!selectedTeacherId}
                className="flex items-center justify-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white font-extrabold px-5 py-2.5 rounded-2xl border-2 border-black shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm"
              >
                <Plus className="w-4 h-4 stroke-[3]" /> Agregar Maestro
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Start Date */}
      <div className="bg-white rounded-3xl border-2 border-black shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-amber-500 to-yellow-600 px-6 py-4 border-b-2 border-black text-white flex items-center gap-2">
          <span className="text-xl p-1 bg-black/20 rounded-xl">📅</span>
          <h3 className="font-extrabold text-white text-base">Fecha de Inicio de la Rotación</h3>
        </div>
        <div className="p-6 bg-[#fff8f5]">
          <p className="text-xs font-bold text-gray-600 mb-3">
            El primer maestro de la lista tomará el turno en esta fecha (o el domingo siguiente a ella).
          </p>
          <input
            type="date"
            className="border-2 border-gray-300 rounded-2xl px-4 py-2.5 focus:border-orange-500 focus:outline-none text-sm font-bold text-black bg-white"
            value={group.startDate || ''}
            onChange={e => setStartDate(e.target.value)}
          />
        </div>
      </div>

      {/* Rotation Calendar */}
      <div className="bg-white rounded-3xl border-2 border-black shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 px-6 py-4 border-b-2 border-black text-white flex items-center gap-2">
          <span className="text-xl p-1 bg-black/20 rounded-xl">🗓️</span>
          <h3 className="font-extrabold text-white text-base">Calendario de Rotación de Turnos</h3>
        </div>
        <div className="p-6 bg-[#fff8f5]">
          {(!group.teachers || group.teachers.length === 0 || !group.startDate) ? (
            <div className="rounded-2xl border-2 border-dashed border-gray-300 p-8 text-center bg-white">
              <div className="text-4xl mb-2 animate-float">🗓️</div>
              <p className="text-sm font-bold text-gray-500">
                Asigna al menos un maestro y establece una fecha de inicio para visualizar el calendario.
              </p>
            </div>
          ) : (
            <CalendarView group={group} teachers={teachers} />
          )}
        </div>
      </div>
    </div>
  );
}

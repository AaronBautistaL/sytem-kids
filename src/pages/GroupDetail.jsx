import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useGroups } from '../hooks/useGroups';
import { useTeachers } from '../hooks/useTeachers';
import { format, startOfDay } from 'date-fns';
import { es } from 'date-fns/locale';
import { ArrowUp, ArrowDown, X } from 'lucide-react';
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
      <div className="text-center py-20">
        <div className="text-5xl mb-3 animate-float">🔍</div>
        <p className="text-gray-500 font-medium">Grupo no encontrado.</p>
        <Link to="/grupos" className="text-violet-600 font-semibold hover:underline mt-2 inline-block">← Volver a grupos</Link>
      </div>
    );
  }

  const assignedTeachers = (group.teachers || []).map(tid => teachers.find(t => t.id === tid)).filter(Boolean);

  // Exclude teachers already assigned to ANY group
  const allAssignedTeacherIds = groups.flatMap(g => g.teachers || []);
  const unassignedTeachers = teachers.filter(t => !allAssignedTeacherIds.includes(t.id));

  const today = startOfDay(new Date());

  function saveInfo() {
    if (!form.name.trim()) return;
    updateGroup({ ...group, ...form });
    showAlert('Información actualizada');
  }

  function setStartDate(date) {
    updateGroup({ ...group, startDate: date });
    showAlert('Fecha de inicio guardada');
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
    <div className="space-y-6 max-w-3xl">
      {/* Back link + header banner */}
      <div>
        <Link
          to="/grupos"
          className="inline-flex items-center gap-2 text-violet-600 font-semibold text-sm hover:text-violet-800 mb-4 hover:bg-violet-50 px-3 py-1.5 rounded-xl transition-colors"
        >
          ← Volver a grupos
        </Link>
        <div className="rounded-3xl px-6 py-5 flex items-center gap-4"
          style={{ background: 'linear-gradient(135deg, #4c1d95 0%, #5b21b6 50%, #1d4ed8 100%)' }}>
          <div className="text-4xl">🏫</div>
          <div>
            <h2 className="text-2xl font-extrabold text-white">{group.name}</h2>
            <p className="text-violet-200 text-sm">Detalle del grupo</p>
          </div>
        </div>
      </div>

      {alert && (
        <div className="px-4 py-3 rounded-2xl text-sm font-semibold text-green-800"
          style={{ background: 'linear-gradient(135deg, #d1fae5, #a7f3d0)' }}>
          ✅ {alert}
        </div>
      )}

      {/* Group info */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-violet-500 to-purple-600 px-5 py-3 flex items-center gap-2">
          <span className="text-xl">📋</span>
          <h3 className="font-extrabold text-white">Información del Grupo</h3>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">✏️ Nombre</label>
            <input
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:border-violet-400 focus:outline-none"
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">📝 Descripción</label>
            <input
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:border-violet-400 focus:outline-none"
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">🎂 Rango de edad</label>
            <input
              className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:border-violet-400 focus:outline-none"
              value={form.ageRange}
              onChange={e => setForm(f => ({ ...f, ageRange: e.target.value }))}
              placeholder="Ej: 6-10 años"
            />
          </div>
          <button
            onClick={saveInfo}
            className="flex items-center gap-2 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-violet-200 hover:scale-105 transition-transform"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
          >
            💾 Guardar cambios
          </button>
        </div>
      </div>

      {/* Assigned teachers */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-pink-500 to-rose-500 px-5 py-3 flex items-center gap-2">
          <span className="text-xl">👩‍🏫</span>
          <h3 className="font-extrabold text-white">Maestros Asignados</h3>
        </div>
        <div className="p-6">
          {assignedTeachers.length === 0 ? (
            <p className="text-gray-400 text-sm italic mb-4">No hay maestros asignados. Agrega maestros abajo.</p>
          ) : (
            <div className="space-y-2 mb-4">
              {assignedTeachers.map((teacher, index) => (
                <div key={teacher.id} className="flex items-center gap-3 bg-gray-50 rounded-2xl px-4 py-3">
                  <span className="text-xs font-bold text-gray-400 w-5 text-right">{index + 1}</span>
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 shadow-sm"
                    style={{ backgroundColor: teacher.color || '#6366f1' }}
                  >
                    {teacher.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="flex-1 font-semibold text-gray-700">{teacher.name}</span>
                  <div className="flex gap-1">
                    <button
                      onClick={() => moveTeacher(index, -1)}
                      disabled={index === 0}
                      className="p-1.5 text-gray-400 hover:text-violet-600 disabled:opacity-30 disabled:cursor-not-allowed rounded-xl hover:bg-violet-50"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => moveTeacher(index, 1)}
                      disabled={index === assignedTeachers.length - 1}
                      className="p-1.5 text-gray-400 hover:text-violet-600 disabled:opacity-30 disabled:cursor-not-allowed rounded-xl hover:bg-violet-50"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => removeTeacherFromGroup(teacher.id)}
                      className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {unassignedTeachers.length > 0 && (
            <div className="flex gap-2">
              <select
                className="flex-1 border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:border-violet-400 focus:outline-none text-sm"
                value={selectedTeacherId}
                onChange={e => setSelectedTeacherId(e.target.value)}
              >
                <option value="">Seleccionar maestro...</option>
                {unassignedTeachers.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
              <button
                onClick={addTeacherToGroup}
                disabled={!selectedTeacherId}
                className="flex items-center gap-1.5 text-white px-4 py-2.5 rounded-xl font-bold shadow-lg shadow-violet-200 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-105 transition-transform text-sm"
                style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
              >
                ➕ Agregar
              </button>
            </div>
          )}
          {teachers.length === 0 && (
            <p className="text-sm text-gray-400">
              No hay maestros en el sistema.{' '}
              <Link to="/maestros" className="text-violet-600 font-semibold hover:underline">Agregar maestros</Link>
            </p>
          )}
        </div>
      </div>

      {/* Start date */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-amber-400 to-orange-500 px-5 py-3 flex items-center gap-2">
          <span className="text-xl">📅</span>
          <h3 className="font-extrabold text-white">Fecha de inicio del rol</h3>
        </div>
        <div className="p-6">
          <p className="text-sm text-gray-500 mb-4">
            El primer maestro en la lista comenzará a enseñar a partir de esta fecha (o el domingo siguiente a ella).
          </p>
          <input
            type="date"
            className="border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:border-violet-400 focus:outline-none"
            value={group.startDate || ''}
            onChange={e => setStartDate(e.target.value)}
          />
        </div>
      </div>

      {/* Calendar */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-teal-500 to-cyan-600 px-5 py-3 flex items-center gap-2">
          <span className="text-xl">🗓️</span>
          <h3 className="font-extrabold text-white">Calendario de Rotación</h3>
        </div>
        <div className="p-4">
          {(!group.teachers || group.teachers.length === 0 || !group.startDate) ? (
            <div className="rounded-2xl border border-dashed border-gray-200 p-8 text-center">
              <div className="text-4xl mb-2 animate-float">🗓️</div>
              <p className="text-sm text-gray-400 italic">
                Asigna maestros y una fecha de inicio para ver el calendario.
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

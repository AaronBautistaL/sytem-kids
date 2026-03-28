import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGroups } from '../hooks/useGroups';
import { useTeachers } from '../hooks/useTeachers';
import { Pencil, X } from 'lucide-react';
import Portal from '../components/Portal';

const GROUP_CARD_GRADIENTS = [
  'from-violet-500 to-purple-600',
  'from-pink-500 to-rose-500',
  'from-amber-400 to-orange-500',
  'from-teal-500 to-cyan-600',
  'from-blue-500 to-indigo-600',
  'from-green-500 to-emerald-600',
];

function GroupForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial || { name: '', description: '', ageRange: '' });
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) { setError('El nombre es requerido'); return; }
    onSave(form);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">📚 Nombre *</label>
        <input
          className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:border-violet-400 focus:outline-none"
          value={form.name}
          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          placeholder="Nombre del grupo"
        />
      </div>
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">📝 Descripción</label>
        <input
          className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:border-violet-400 focus:outline-none"
          value={form.description}
          onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
          placeholder="Descripción opcional"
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
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          className="flex-1 text-white py-3 rounded-xl font-bold shadow-lg shadow-violet-200 hover:scale-105 transition-transform"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
        >
          💾 Guardar
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-medium hover:bg-gray-50"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}

function Modal({ title, emoji, children, onClose }) {
  return (
    <Portal>
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="px-6 pt-6 pb-4" style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-white">
              <span className="text-2xl">{emoji || '📚'}</span>
              <h3 className="text-lg font-bold">{title}</h3>
            </div>
            <button onClick={onClose} className="p-1.5 bg-white/20 hover:bg-white/30 rounded-full text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
        <div className="px-6 py-5">
          {children}
        </div>
      </div>
    </div>
    </Portal>
  );
}

export default function Groups() {
  const { groups, addGroup, updateGroup, removeGroup } = useGroups();
  const { teachers } = useTeachers();
  const [modal, setModal] = useState(null);
  const [alert, setAlert] = useState('');

  function showAlert(msg) {
    setAlert(msg);
    setTimeout(() => setAlert(''), 3000);
  }

  function handleSave(form) {
    if (modal === 'add') {
      addGroup(form);
      showAlert('Grupo creado exitosamente');
    } else {
      updateGroup({ ...modal.edit, ...form });
      showAlert('Grupo actualizado');
    }
    setModal(null);
  }

  function handleDelete(group) {
    if (window.confirm(`¿Eliminar el grupo "${group.name}"?`)) {
      removeGroup(group.id);
      showAlert('Grupo eliminado');
    }
  }

  return (
    <div className="space-y-6">
      {/* Hero banner */}
      <div className="relative rounded-3xl overflow-hidden shadow-xl"
        style={{ background: 'linear-gradient(135deg, #4c1d95 0%, #5b21b6 50%, #1d4ed8 100%)' }}>
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <span className="absolute text-5xl opacity-20 animate-float"  style={{ top: '10%',  right: '8%',  animationDelay: '0s'   }}>📚</span>
          <span className="absolute text-4xl opacity-20 animate-float2" style={{ top: '55%',  right: '20%', animationDelay: '1s'   }}>🐑</span>
          <span className="absolute text-3xl opacity-20 animate-float"  style={{ top: '15%',  right: '30%', animationDelay: '2s'   }}>🕊️</span>
          <span className="absolute text-4xl opacity-15 animate-float2" style={{ bottom: '8%', right: '5%',  animationDelay: '0.5s' }}>⭐</span>
          <span className="absolute text-3xl opacity-20 animate-wiggle" style={{ bottom: '10%',right: '40%', animationDelay: '0.3s' }}>🌟</span>
        </div>
        <div className="relative z-10 px-6 py-7 flex items-center justify-between gap-4">
          <div>
            <p className="text-violet-300 text-sm font-medium mb-1">Escuela Dominical</p>
            <h2 className="text-3xl font-extrabold text-white leading-tight">📚 Grupos</h2>
            <p className="text-violet-200 text-sm mt-1">Administra los grupos de la Escuela Dominical</p>
          </div>
          <button
            onClick={() => setModal('add')}
            className="flex items-center gap-2 text-white px-5 py-3 rounded-2xl font-bold shadow-lg shadow-violet-900/40 hover:scale-105 transition-transform flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
          >
            ➕ Agregar Grupo
          </button>
        </div>
      </div>

      {alert && (
        <div className="px-4 py-3 rounded-2xl text-sm font-semibold text-green-800"
          style={{ background: 'linear-gradient(135deg, #d1fae5, #a7f3d0)' }}>
          ✅ {alert}
        </div>
      )}

      {groups.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-16 text-center">
          <div className="text-6xl mb-3 animate-float">📚</div>
          <p className="text-gray-500 font-semibold">No hay grupos registrados</p>
          <p className="text-gray-400 text-sm mt-1">Haz clic en "Agregar Grupo" para comenzar</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {groups.map((group, gIdx) => {
            const assignedCount = (group.teachers || []).length;
            const gradient = GROUP_CARD_GRADIENTS[gIdx % GROUP_CARD_GRADIENTS.length];
            return (
              <div key={group.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                {/* Card gradient header strip */}
                <div className={`bg-gradient-to-r ${gradient} px-4 py-3 flex items-center justify-between`}>
                  <div>
                    <h4 className="font-extrabold text-white text-sm">{group.name}</h4>
                    {group.ageRange && (
                      <span className="text-white/70 text-xs">{group.ageRange}</span>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setModal({ edit: group })}
                      className="p-1.5 bg-white/20 hover:bg-white/30 rounded-xl transition-colors text-white"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(group)}
                      className="p-1.5 bg-white/20 hover:bg-red-400/60 rounded-xl transition-colors text-white text-sm leading-none"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                <div className="p-4">
                  {group.description && (
                    <p className="text-sm text-gray-500 mb-3 line-clamp-2">{group.description}</p>
                  )}

                  {/* Teacher list */}
                  {(group.teachers || []).length > 0 ? (
                    <div className="space-y-1.5 mb-3">
                      {(group.teachers || []).map((tid, i) => {
                        const t = teachers.find(x => x.id === tid);
                        if (!t) return null;
                        return (
                          <div key={tid} className="flex items-center gap-2">
                            <div
                              className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                              style={{ backgroundColor: t.color || '#6366f1' }}
                            >
                              {i + 1}
                            </div>
                            <span className="text-sm text-gray-700 font-medium">{t.name}</span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-gray-400 italic mb-3">Sin maestros asignados</p>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                    <span className="text-xs text-gray-400">
                      👩‍🏫 {(group.teachers || []).length} maestro{(group.teachers || []).length !== 1 ? 's' : ''}
                    </span>
                    <Link
                      to={`/grupos/${group.id}`}
                      className="text-sm font-bold text-violet-600 hover:text-violet-800"
                    >
                      Ver detalle →
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modal === 'add' && (
        <Modal title="Agregar Grupo" emoji="📚" onClose={() => setModal(null)}>
          <GroupForm onSave={handleSave} onCancel={() => setModal(null)} />
        </Modal>
      )}
      {modal?.edit && (
        <Modal title="Editar Grupo" emoji="✏️" onClose={() => setModal(null)}>
          <GroupForm initial={modal.edit} onSave={handleSave} onCancel={() => setModal(null)} />
        </Modal>
      )}
    </div>
  );
}

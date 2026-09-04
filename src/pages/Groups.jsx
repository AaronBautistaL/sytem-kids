import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGroups } from '../hooks/useGroups';
import { useTeachers } from '../hooks/useTeachers';
import { Pencil, X, Plus, Sparkles, BookOpen, Users, ChevronRight } from 'lucide-react';
import Portal from '../components/Portal';

const GROUP_CARD_GRADIENTS = [
  'from-orange-500 to-amber-600',
  'from-amber-500 to-orange-600',
  'from-orange-600 to-red-600',
  'from-amber-600 to-yellow-600',
  'from-orange-500 to-yellow-500',
  'from-yellow-500 to-orange-600',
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
      {error && <p className="text-red-600 font-bold text-xs bg-red-100 border border-red-300 px-3 py-2 rounded-xl">{error}</p>}
      <div>
        <label className="block text-sm font-extrabold text-black mb-1.5">📚 Nombre del Grupo *</label>
        <input
          className="w-full border-2 border-gray-300 rounded-2xl px-4 py-2.5 focus:border-orange-500 focus:outline-none text-sm font-bold text-black bg-white"
          value={form.name}
          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          placeholder="Ej: Corderitos, Danielitos..."
        />
      </div>
      <div>
        <label className="block text-sm font-extrabold text-black mb-1.5">📝 Descripción</label>
        <input
          className="w-full border-2 border-gray-300 rounded-2xl px-4 py-2.5 focus:border-orange-500 focus:outline-none text-sm font-bold text-black bg-white"
          value={form.description}
          onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
          placeholder="Ej: Niños de preescolar y primaria baja"
        />
      </div>
      <div>
        <label className="block text-sm font-extrabold text-black mb-1.5">🎂 Rango de Edad</label>
        <input
          className="w-full border-2 border-gray-300 rounded-2xl px-4 py-2.5 focus:border-orange-500 focus:outline-none text-sm font-bold text-black bg-white"
          value={form.ageRange}
          onChange={e => setForm(f => ({ ...f, ageRange: e.target.value }))}
          placeholder="Ej: 4 a 7 años"
        />
      </div>
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-extrabold py-3 rounded-2xl border-2 border-black shadow-md transition-all hover:scale-105 active:scale-95 text-sm"
        >
          💾 Guardar
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="border-2 border-black text-black bg-white hover:bg-gray-100 font-extrabold px-5 py-3 rounded-2xl transition-colors text-sm"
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
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div className="bg-white rounded-3xl shadow-2xl border-2 border-black w-full max-w-md overflow-hidden">
          <div className="px-6 pt-6 pb-4 bg-gradient-to-r from-orange-500 to-amber-500 border-b-2 border-black">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white">
                <span className="text-2xl p-1 bg-black/20 rounded-xl">{emoji || '📚'}</span>
                <h3 className="text-lg font-extrabold text-white">{title}</h3>
              </div>
              <button onClick={onClose} className="p-1.5 bg-black/30 hover:bg-black/50 rounded-full text-white border border-white/20 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="px-6 py-5 bg-[#fff8f5]">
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
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Hero banner */}
      <div className="relative rounded-3xl overflow-hidden border-2 border-black shadow-xl bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 text-white">
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <span className="absolute text-5xl opacity-20 animate-float"  style={{ top: '10%',  right: '8%',  animationDelay: '0s'   }}>📚</span>
          <span className="absolute text-4xl opacity-20 animate-float2" style={{ top: '55%',  right: '20%', animationDelay: '1s'   }}>🐑</span>
          <span className="absolute text-3xl opacity-25 animate-float"  style={{ top: '15%',  right: '30%', animationDelay: '2s'   }}>🕊️</span>
          <span className="absolute text-4xl opacity-20 animate-float2" style={{ bottom: '8%', right: '5%',  animationDelay: '0.5s' }}>⭐</span>
          <span className="absolute text-3xl opacity-25 animate-wiggle" style={{ bottom: '10%',right: '40%', animationDelay: '0.3s' }}>🌟</span>
        </div>
        <div className="relative z-10 px-6 py-8 sm:px-8 sm:py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-black/20 backdrop-blur-md border border-white/20 text-white text-xs font-black px-3 py-1 rounded-full mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Salones de Clase 🏫
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight drop-shadow-sm">
              📚 Grupos de Niños
            </h2>
            <p className="text-orange-100 text-sm font-medium mt-1">
              Administra los salones y profesores por rotación
            </p>
          </div>
          <button
            onClick={() => setModal('add')}
            className="flex items-center gap-2 bg-black hover:bg-gray-900 text-white px-6 py-3.5 rounded-2xl font-black border-2 border-orange-300/40 shadow-lg hover:scale-105 active:scale-95 transition-all text-sm"
          >
            <Plus className="w-5 h-5 stroke-[3]" /> Agregar Grupo
          </button>
        </div>
      </div>

      {alert && (
        <div className="px-5 py-3 rounded-2xl text-sm font-black text-green-900 bg-green-200 border-2 border-black shadow-sm flex items-center gap-2">
          ✅ {alert}
        </div>
      )}

      {groups.length === 0 ? (
        <div className="bg-white rounded-3xl border-2 border-dashed border-gray-300 p-16 text-center shadow-sm">
          <div className="text-6xl mb-3 animate-float">📚</div>
          <p className="text-gray-800 font-extrabold text-lg">No hay grupos registrados aún</p>
          <p className="text-gray-500 text-sm mt-1">Haz clic en "Agregar Grupo" para comenzar a organizar.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {groups.map((group, gIdx) => {
            const gradient = GROUP_CARD_GRADIENTS[gIdx % GROUP_CARD_GRADIENTS.length];
            return (
              <div
                key={group.id}
                className="bg-white rounded-3xl border-2 border-black shadow-md overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col"
              >
                {/* Header */}
                <div className={`bg-gradient-to-r ${gradient} p-4 border-b-2 border-black text-white flex items-center justify-between`}>
                  <div>
                    <h4 className="font-extrabold text-white text-base leading-tight drop-shadow-sm">{group.name}</h4>
                    {group.ageRange && (
                      <span className="bg-black/30 border border-white/20 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full inline-block mt-0.5">
                        👶 {group.ageRange}
                      </span>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => setModal({ edit: group })}
                      className="p-1.5 bg-black/30 hover:bg-black/50 border border-white/20 rounded-xl transition-colors text-white"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(group)}
                      className="p-1.5 bg-black/30 hover:bg-red-600/80 border border-white/20 rounded-xl transition-colors text-white text-sm"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  {group.description && (
                    <p className="text-xs font-semibold text-gray-600 line-clamp-2">{group.description}</p>
                  )}

                  {/* Teacher list */}
                  <div className="space-y-2">
                    <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 block">
                      Maestros asignados
                    </span>
                    {(group.teachers || []).length > 0 ? (
                      <div className="space-y-1.5">
                        {(group.teachers || []).map((tid, i) => {
                          const t = teachers.find(x => x.id === tid);
                          if (!t) return null;
                          return (
                            <div key={tid} className="flex items-center gap-2 bg-orange-50/60 p-2 rounded-xl border border-orange-200">
                              <div
                                className="w-6 h-6 rounded-lg flex items-center justify-center text-white text-xs font-black flex-shrink-0 border border-black shadow-2xs"
                                style={{ backgroundColor: t.color || '#ff6b00' }}
                              >
                                {i + 1}
                              </div>
                              <span className="text-xs font-bold text-black">{t.name}</span>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs font-semibold text-gray-400 italic bg-gray-50 p-2.5 rounded-xl border border-dashed border-gray-200">
                        Sin maestros asignados
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                    <span className="text-xs font-bold text-black bg-orange-100 border border-black px-2.5 py-1 rounded-full">
                      👩‍🏫 {(group.teachers || []).length} docente{(group.teachers || []).length !== 1 ? 's' : ''}
                    </span>
                    <Link
                      to={`/grupos/${group.id}`}
                      className="flex items-center gap-1 text-xs font-black text-black bg-white hover:bg-orange-500 hover:text-white border-2 border-black px-3 py-1.5 rounded-xl transition-all shadow-xs"
                    >
                      Ver Detalle <ChevronRight className="w-3.5 h-3.5" />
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

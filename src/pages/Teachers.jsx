import { useState } from 'react';
import { useTeachers } from '../hooks/useTeachers';
import { Pencil, X, Phone, Cake, Download, Share2 } from 'lucide-react';
import Portal from '../components/Portal';
import { format, parseISO, differenceInDays, setYear } from 'date-fns';
import { es } from 'date-fns/locale';

const COLORS = [
  '#6366f1', '#8b5cf6', '#ec4899', '#ef4444', '#f97316',
  '#eab308', '#22c55e', '#14b8a6', '#3b82f6', '#06b6d4',
];

function getDaysUntilBirthday(birthdayStr) {
  if (!birthdayStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const bday = parseISO(birthdayStr);
  let next = setYear(bday, today.getFullYear());
  next.setHours(0, 0, 0, 0);
  if (next < today) next = setYear(bday, today.getFullYear() + 1);
  return differenceInDays(next, today);
}

async function buildBirthdayCard(teacher) {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 800;
  const ctx = canvas.getContext('2d');
  const color = teacher.color || '#6366f1';

  const bg = ctx.createLinearGradient(0, 0, 800, 800);
  bg.addColorStop(0, '#1e1b4b');
  bg.addColorStop(0.5, color + 'cc');
  bg.addColorStop(1, '#1d4ed8');
  ctx.fillStyle = bg;
  ctx.roundRect(0, 0, 800, 800, 40);
  ctx.fill();

  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(680, 120, 160, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(120, 680, 120, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(750, 650, 80, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = 0.5;
  ctx.font = '40px serif';
  ['⭐','🌟','✨','⭐','🌟'].forEach((s, i) => ctx.fillText(s, 60 + i * 160, 100));
  ctx.restore();

  ctx.save();
  ctx.fillStyle = '#ffffff22';
  ctx.beginPath(); ctx.arc(400, 270, 120, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(400, 270, 100, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 100px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(teacher.name.charAt(0).toUpperCase(), 400, 275);
  ctx.restore();

  ctx.font = '72px serif';
  ctx.textAlign = 'center';
  ctx.fillText('🎂', 400, 440);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px system-ui, sans-serif';
  ctx.fillText('¡Feliz Cumpleaños!', 400, 520);
  ctx.font = 'bold 36px system-ui, sans-serif';
  ctx.fillStyle = '#fde68a';
  ctx.fillText(teacher.name, 400, 572);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillStyle = '#c4b5fd';
  ctx.fillText('Con amor de la Escuela Dominical 💜', 400, 630);
  ctx.font = '38px serif';
  ctx.fillText('🕊️  🐑  ✝️  🐑  🕊️', 400, 710);

  const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
  const dataUrl = canvas.toDataURL('image/png');
  return { dataUrl, blob };
}

const BIRTHDAY_MESSAGE = (name) =>
  `🎂🎉 ¡Feliz cumpleaños, ${name}! 🎉🎂\n\n` +
  `Todo el equipo de la Escuela Dominical te desea un día muy bendecido. ` +
  `¡Que Dios te llene de salud, amor y alegría! 🙏✨\n\n` +
  `¡Gracias por tu dedicación y amor hacia los niños! 💜`;

function BirthdayCardModal({ teacher, dataUrl, blob, onClose }) {
  const fileName = `feliz-cumpleanos-${teacher.name.replace(/\s+/g, '-')}.png`;
  const message = BIRTHDAY_MESSAGE(teacher.name);
  const [sharing, setSharing] = useState(false);

  async function handleShare() {
    setSharing(true);
    try {
      const file = new File([blob], fileName, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], text: message });
      } else {
        // Desktop fallback: download + open WhatsApp
        const link = document.createElement('a');
        link.download = fileName;
        link.href = dataUrl;
        link.click();
        if (teacher.phone) {
          const clean = teacher.phone.replace(/\D/g, '');
          setTimeout(() => window.open(`https://wa.me/${clean}?text=${encodeURIComponent(message)}`, '_blank'), 800);
        }
      }
    } catch (err) {
      if (err.name !== 'AbortError') console.warn(err);
    } finally {
      setSharing(false);
    }
  }

  function handleDownload() {
    const link = document.createElement('a');
    link.download = fileName;
    link.href = dataUrl;
    link.click();
  }

  return (
    <Portal>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden">
          {/* Header */}
          <div className="px-5 pt-5 pb-4 flex items-center justify-between"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>
            <div className="flex items-center gap-2 text-white">
              <span className="text-2xl">🎂</span>
              <div>
                <p className="font-bold text-sm leading-tight">Tarjeta de cumpleaños</p>
                <p className="text-violet-200 text-xs">{teacher.name}</p>
              </div>
            </div>
            <button onClick={onClose}
              className="p-1.5 bg-white/20 hover:bg-white/30 rounded-full text-white transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Card preview */}
          <div className="p-4">
            <img
              src={dataUrl}
              alt="Tarjeta de cumpleaños"
              className="w-full rounded-2xl shadow-lg border border-gray-100"
            />
          </div>

          {/* Actions */}
          <div className="px-4 pb-5 flex gap-3">
            <button
              onClick={handleShare}
              disabled={sharing}
              className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white font-bold py-3 rounded-2xl transition-colors shadow-lg shadow-green-200"
            >
              <Share2 className="w-4 h-4" />
              {sharing ? 'Enviando...' : 'Enviar por WhatsApp'}
            </button>
            <button
              onClick={handleDownload}
              className="p-3 border-2 border-gray-200 text-gray-500 hover:text-violet-600 hover:border-violet-300 rounded-2xl transition-colors"
              title="Descargar imagen"
            >
              <Download className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}

function TeacherForm({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial || { name: '', phone: '', birthday: '', color: COLORS[0] });
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim()) { setError('El nombre es requerido'); return; }
    onSave(form);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-xl">{error}</p>}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">👤 Nombre completo *</label>
        <input
          className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:border-violet-400 focus:outline-none"
          value={form.name}
          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          placeholder="Nombre y apellido"
        />
      </div>
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">📞 Teléfono</label>
        <input
          className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:border-violet-400 focus:outline-none"
          value={form.phone}
          onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
          placeholder="Número de teléfono"
        />
      </div>
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">🎂 Cumpleaños</label>
        <input
          type="date"
          className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:border-violet-400 focus:outline-none"
          value={form.birthday || ''}
          onChange={e => setForm(f => ({ ...f, birthday: e.target.value }))}
        />
      </div>
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-1.5">🎨 Color de avatar</label>
        <div className="flex gap-2 flex-wrap">
          {COLORS.map(c => (
            <button
              key={c}
              type="button"
              className={`w-8 h-8 rounded-full border-2 transition-transform ${form.color === c ? 'border-gray-800 scale-125' : 'border-transparent hover:scale-110'}`}
              style={{ backgroundColor: c }}
              onClick={() => setForm(f => ({ ...f, color: c }))}
            />
          ))}
        </div>
      </div>
      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          className="flex-1 text-white py-3 rounded-xl font-bold shadow-lg shadow-violet-200 hover:scale-105 transition-transform"
          style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
        >
          💾 Guardar
        </button>
        <button type="button" onClick={onCancel}
          className="flex-1 border-2 border-gray-200 text-gray-600 py-3 rounded-xl font-medium hover:bg-gray-50">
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
              <span className="text-2xl">{emoji || '👩‍🏫'}</span>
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

export default function Teachers() {
  const { teachers, addTeacher, updateTeacher, removeTeacher } = useTeachers();
  const [modal, setModal] = useState(null);
  const [alert, setAlert] = useState('');
  const [birthdayCard, setBirthdayCard] = useState(null); // { teacher, dataUrl, blob }

  async function openBirthdayCard(teacher) {
    const { dataUrl, blob } = await buildBirthdayCard(teacher);
    setBirthdayCard({ teacher, dataUrl, blob });
  }

  function showAlert(msg) {
    setAlert(msg);
    setTimeout(() => setAlert(''), 3000);
  }

  function handleSave(form) {
    if (modal === 'add') {
      addTeacher(form);
      showAlert('Maestro agregado exitosamente');
    } else {
      updateTeacher({ ...modal.edit, ...form });
      showAlert('Maestro actualizado');
    }
    setModal(null);
  }

  function handleDelete(teacher) {
    if (window.confirm(`¿Eliminar a ${teacher.name}?`)) {
      removeTeacher(teacher.id);
      showAlert('Maestro eliminado');
    }
  }

  return (
    <div className="space-y-6">
      {/* Hero banner */}
      <div className="relative rounded-3xl overflow-hidden shadow-xl"
        style={{ background: 'linear-gradient(135deg, #4c1d95 0%, #5b21b6 50%, #1d4ed8 100%)' }}>
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <span className="absolute text-5xl opacity-20 animate-float"  style={{ top: '10%',  right: '8%',  animationDelay: '0s'   }}>👩‍🏫</span>
          <span className="absolute text-4xl opacity-20 animate-float2" style={{ top: '55%',  right: '20%', animationDelay: '1s'   }}>🐑</span>
          <span className="absolute text-3xl opacity-20 animate-float"  style={{ top: '15%',  right: '30%', animationDelay: '2s'   }}>🕊️</span>
          <span className="absolute text-4xl opacity-15 animate-float2" style={{ bottom: '8%', right: '5%',  animationDelay: '0.5s' }}>⭐</span>
          <span className="absolute text-3xl opacity-20 animate-wiggle" style={{ bottom: '10%',right: '40%', animationDelay: '0.3s' }}>🌟</span>
        </div>
        <div className="relative z-10 px-6 py-7 flex items-center justify-between gap-4">
          <div>
            <p className="text-violet-300 text-sm font-medium mb-1">Equipo docente</p>
            <h2 className="text-3xl font-extrabold text-white leading-tight">👩‍🏫 Maestros</h2>
            <p className="text-violet-200 text-sm mt-1">{teachers.length} maestro{teachers.length !== 1 ? 's' : ''} registrado{teachers.length !== 1 ? 's' : ''}</p>
          </div>
          <button
            onClick={() => setModal('add')}
            className="flex items-center gap-2 text-white px-5 py-3 rounded-2xl font-bold shadow-lg shadow-violet-900/40 hover:scale-105 transition-transform flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}
          >
            ➕ Agregar Maestro
          </button>
        </div>
      </div>

      {alert && (
        <div className="px-4 py-3 rounded-2xl text-sm font-semibold text-green-800"
          style={{ background: 'linear-gradient(135deg, #d1fae5, #a7f3d0)' }}>
          ✅ {alert}
        </div>
      )}

      {teachers.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-gray-300 p-16 text-center">
          <div className="text-6xl mb-3 animate-float">👩‍🏫</div>
          <p className="text-gray-500 font-semibold">No hay maestros registrados</p>
          <p className="text-gray-400 text-sm mt-1">Haz clic en "Agregar Maestro" para comenzar</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {teachers.map(teacher => {
            const daysUntil = getDaysUntilBirthday(teacher.birthday);
            const birthdaySoon = daysUntil !== null && daysUntil <= 7;
            const birthdayToday = daysUntil === 0;
            return (
              <div key={teacher.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-shadow group">
                {/* Colored top banner with avatar */}
                <div className="relative h-20 flex items-end px-5 pb-0"
                  style={{ background: `linear-gradient(135deg, ${teacher.color || '#6366f1'}cc, ${teacher.color || '#6366f1'}88)` }}>
                  {/* Decorative circles */}
                  <div className="absolute top-2 right-4 w-12 h-12 rounded-full opacity-20"
                    style={{ backgroundColor: teacher.color || '#6366f1', filter: 'blur(8px)' }} />
                  <div className="absolute top-4 right-10 w-6 h-6 rounded-full opacity-30"
                    style={{ backgroundColor: '#fff' }} />
                  {/* Birthday badge */}
                  {birthdayToday && (
                    <span className="absolute top-2 left-3 bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded-full animate-wiggle">
                      🎂 ¡Hoy cumple años!
                    </span>
                  )}
                  {birthdaySoon && !birthdayToday && (
                    <span className="absolute top-2 left-3 bg-pink-100 text-pink-700 text-xs font-bold px-2 py-1 rounded-full">
                      🎂 Cumple en {daysUntil}d
                    </span>
                  )}
                  {/* Avatar */}
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center text-white font-extrabold text-2xl shadow-lg border-4 border-white relative z-10 translate-y-8"
                    style={{ backgroundColor: teacher.color || '#6366f1' }}
                  >
                    {teacher.name.charAt(0).toUpperCase()}
                  </div>
                </div>

                {/* Content */}
                <div className="pt-10 px-5 pb-4">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0">
                      <p className="font-extrabold text-gray-800 text-base leading-tight">{teacher.name}</p>
                      {teacher.phone && (
                        <p className="text-gray-400 text-sm mt-1 flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5" /> {teacher.phone}
                        </p>
                      )}
                      {teacher.birthday && (
                        <p className="text-gray-400 text-sm mt-1 flex items-center gap-1">
                          <Cake className="w-3.5 h-3.5" />
                          {format(parseISO(teacher.birthday), "d 'de' MMMM", { locale: es })}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-1 flex-shrink-0 ml-2">
                      <button onClick={() => setModal({ edit: teacher })}
                        className="p-2 text-gray-300 hover:text-violet-600 hover:bg-violet-50 rounded-xl transition-colors">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(teacher)}
                        className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors text-sm">
                        🗑️
                      </button>
                    </div>
                  </div>

                  {/* Birthday action buttons */}
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    {birthdaySoon ? (
                      <button
                        onClick={() => openBirthdayCard(teacher)}
                        className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white text-sm font-bold py-2.5 rounded-xl transition-colors shadow-md shadow-green-200"
                      >
                        🎂 Enviar felicitación por WhatsApp
                      </button>
                    ) : (
                      <button
                        onClick={() => openBirthdayCard(teacher)}
                        className="w-full flex items-center justify-center gap-1.5 border-2 border-gray-200 text-gray-500 hover:text-pink-500 hover:border-pink-300 text-xs font-semibold py-2 rounded-xl transition-colors"
                      >
                        🎨 Ver tarjeta de cumpleaños
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {modal === 'add' && (
        <Modal title="Agregar Maestro" emoji="👩‍🏫" onClose={() => setModal(null)}>
          <TeacherForm onSave={handleSave} onCancel={() => setModal(null)} />
        </Modal>
      )}
      {modal?.edit && (
        <Modal title="Editar Maestro" emoji="✏️" onClose={() => setModal(null)}>
          <TeacherForm initial={modal.edit} onSave={handleSave} onCancel={() => setModal(null)} />
        </Modal>
      )}
      {birthdayCard && (
        <BirthdayCardModal
          teacher={birthdayCard.teacher}
          dataUrl={birthdayCard.dataUrl}
          blob={birthdayCard.blob}
          onClose={() => setBirthdayCard(null)}
        />
      )}
    </div>
  );
}


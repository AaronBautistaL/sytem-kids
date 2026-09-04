import { useState } from 'react';
import { useTeachers } from '../hooks/useTeachers';
import { Pencil, X, Phone, Cake, Download, Share2, Plus, Gift, Sparkles } from 'lucide-react';
import Portal from '../components/Portal';
import { format, parseISO, differenceInDays, setYear } from 'date-fns';
import { es } from 'date-fns/locale';

const COLORS = [
  '#ff6b00', '#e65100', '#f97316', '#ea580c', '#d97706',
  '#ca8a04', '#16a34a', '#0d9488', '#0284c7', '#2563eb',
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
  const color = teacher.color || '#ff6b00';

  // Warm orange background
  const bg = ctx.createLinearGradient(0, 0, 800, 800);
  bg.addColorStop(0, '#ff6b00');
  bg.addColorStop(0.5, color);
  bg.addColorStop(1, '#e65100');
  ctx.fillStyle = bg;
  ctx.roundRect(0, 0, 800, 800, 40);
  ctx.fill();

  // Decorative shapes
  ctx.save();
  ctx.globalAlpha = 0.15;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(680, 120, 180, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(120, 680, 140, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(750, 650, 100, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Floating stars
  ctx.save();
  ctx.globalAlpha = 0.6;
  ctx.font = '40px serif';
  ['⭐','🌟','✨','⭐','🌟'].forEach((s, i) => ctx.fillText(s, 60 + i * 160, 100));
  ctx.restore();

  // Avatar bubble
  ctx.save();
  ctx.fillStyle = '#ffffff33';
  ctx.beginPath(); ctx.arc(400, 270, 120, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(400, 270, 100, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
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
  ctx.font = 'bold 50px system-ui, sans-serif';
  ctx.fillText('¡Feliz Cumpleaños!', 400, 520);
  ctx.font = 'bold 38px system-ui, sans-serif';
  ctx.fillStyle = '#ffedd8';
  ctx.fillText(teacher.name, 400, 575);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Con amor de la Escuela Dominical 🧡', 400, 635);
  ctx.font = '38px serif';
  ctx.fillText('🕊️  🐑  ✝️  🐑  🕊️', 400, 715);

  const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
  const dataUrl = canvas.toDataURL('image/png');
  return { dataUrl, blob };
}

const BIRTHDAY_MESSAGE = (name) =>
  `🎂🎉 ¡Feliz cumpleaños, ${name}! 🎉🎂\n\n` +
  `Todo el equipo de la Escuela Dominical te desea un día súper especial y bendecido. ` +
  `¡Que Dios te cuide y te llene de alegría! 🙏✨\n\n` +
  `¡Gracias por enseñar con tanto amor a nuestros niños! 🧡🎈`;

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
        <div className="bg-white rounded-3xl shadow-2xl border-2 border-black w-full max-w-sm overflow-hidden">
          {/* Header */}
          <div className="px-5 pt-5 pb-4 flex items-center justify-between bg-gradient-to-r from-orange-500 to-amber-500 border-b-2 border-black">
            <div className="flex items-center gap-2.5 text-white">
              <span className="text-2xl">🎂</span>
              <div>
                <p className="font-extrabold text-sm leading-tight text-white">Tarjeta de Cumpleaños</p>
                <p className="text-orange-100 text-xs font-semibold">{teacher.name}</p>
              </div>
            </div>
            <button onClick={onClose}
              className="p-1.5 bg-black/30 hover:bg-black/50 rounded-full text-white border border-white/20 transition-colors">
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Card preview */}
          <div className="p-4 bg-[#fff8f5]">
            <img
              src={dataUrl}
              alt="Tarjeta de cumpleaños"
              className="w-full rounded-2xl shadow-md border-2 border-black"
            />
          </div>

          {/* Actions */}
          <div className="px-4 pb-5 pt-2 bg-[#fff8f5] flex gap-3">
            <button
              onClick={handleShare}
              disabled={sharing}
              className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white font-extrabold py-3 rounded-2xl border-2 border-black transition-transform hover:scale-105 active:scale-95 shadow-md text-xs sm:text-sm"
            >
              <Share2 className="w-4 h-4" />
              {sharing ? 'Enviando...' : 'Enviar WhatsApp'}
            </button>
            <button
              onClick={handleDownload}
              className="p-3 bg-white border-2 border-black text-black hover:bg-gray-100 rounded-2xl transition-colors shadow-sm"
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
      {error && <p className="text-red-600 font-bold text-xs bg-red-100 border border-red-300 px-3 py-2 rounded-xl">{error}</p>}
      <div>
        <label className="block text-sm font-extrabold text-black mb-1.5">👤 Nombre Completo *</label>
        <input
          className="w-full border-2 border-gray-300 rounded-2xl px-4 py-2.5 focus:border-orange-500 focus:outline-none text-sm font-bold text-black bg-white"
          value={form.name}
          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
          placeholder="Ej: Laura Martínez"
        />
      </div>
      <div>
        <label className="block text-sm font-extrabold text-black mb-1.5">📞 Teléfono de Contacto</label>
        <input
          className="w-full border-2 border-gray-300 rounded-2xl px-4 py-2.5 focus:border-orange-500 focus:outline-none text-sm font-bold text-black bg-white"
          value={form.phone}
          onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
          placeholder="Ej: +52 55 1234 5678"
        />
      </div>
      <div>
        <label className="block text-sm font-extrabold text-black mb-1.5">🎂 Fecha de Cumpleaños</label>
        <input
          type="date"
          className="w-full border-2 border-gray-300 rounded-2xl px-4 py-2.5 focus:border-orange-500 focus:outline-none text-sm font-bold text-black bg-white"
          value={form.birthday || ''}
          onChange={e => setForm(f => ({ ...f, birthday: e.target.value }))}
        />
      </div>
      <div>
        <label className="block text-sm font-extrabold text-black mb-1.5">🎨 Color de Distintivo</label>
        <div className="flex gap-2 flex-wrap bg-gray-50 p-3 rounded-2xl border border-gray-200">
          {COLORS.map(c => (
            <button
              key={c}
              type="button"
              className={`w-8 h-8 rounded-full border-2 transition-transform ${form.color === c ? 'border-black scale-125 shadow-md' : 'border-transparent hover:scale-110'}`}
              style={{ backgroundColor: c }}
              onClick={() => setForm(f => ({ ...f, color: c }))}
            />
          ))}
        </div>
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
                <span className="text-2xl p-1 bg-black/20 rounded-xl">{emoji || '👩‍🏫'}</span>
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

export default function Teachers() {
  const { teachers, addTeacher, updateTeacher, removeTeacher } = useTeachers();
  const [modal, setModal] = useState(null);
  const [alert, setAlert] = useState('');
  const [birthdayCard, setBirthdayCard] = useState(null);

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
      showAlert('Maestro registrado exitosamente');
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
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Hero banner */}
      <div className="relative rounded-3xl overflow-hidden border-2 border-black shadow-xl bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 text-white">
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <span className="absolute text-5xl opacity-20 animate-float"  style={{ top: '10%',  right: '8%',  animationDelay: '0s'   }}>👩‍🏫</span>
          <span className="absolute text-4xl opacity-20 animate-float2" style={{ top: '55%',  right: '20%', animationDelay: '1s'   }}>🐑</span>
          <span className="absolute text-3xl opacity-25 animate-float"  style={{ top: '15%',  right: '30%', animationDelay: '2s'   }}>🕊️</span>
          <span className="absolute text-4xl opacity-20 animate-float2" style={{ bottom: '8%', right: '5%',  animationDelay: '0.5s' }}>⭐</span>
          <span className="absolute text-3xl opacity-25 animate-wiggle" style={{ bottom: '10%',right: '40%', animationDelay: '0.3s' }}>🌟</span>
        </div>
        <div className="relative z-10 px-6 py-8 sm:px-8 sm:py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 bg-black/20 backdrop-blur-md border border-white/20 text-white text-xs font-black px-3 py-1 rounded-full mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Equipo Docente 🎒
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight drop-shadow-sm">
              👩‍🏫 Maestros
            </h2>
            <p className="text-orange-100 text-sm font-medium mt-1">
              {teachers.length} maestro{teachers.length !== 1 ? 's' : ''} dedicado{teachers.length !== 1 ? 's' : ''} a los niños
            </p>
          </div>
          <button
            onClick={() => setModal('add')}
            className="flex items-center gap-2 bg-black hover:bg-gray-900 text-white px-6 py-3.5 rounded-2xl font-black border-2 border-orange-300/40 shadow-lg hover:scale-105 active:scale-95 transition-all text-sm"
          >
            <Plus className="w-5 h-5 stroke-[3]" /> Agregar Maestro
          </button>
        </div>
      </div>

      {alert && (
        <div className="px-5 py-3 rounded-2xl text-sm font-black text-green-900 bg-green-200 border-2 border-black shadow-sm flex items-center gap-2">
          ✅ {alert}
        </div>
      )}

      {teachers.length === 0 ? (
        <div className="bg-white rounded-3xl border-2 border-dashed border-gray-300 p-16 text-center shadow-sm">
          <div className="text-6xl mb-3 animate-float">👩‍🏫</div>
          <p className="text-gray-800 font-extrabold text-lg">No hay maestros registrados aún</p>
          <p className="text-gray-500 text-sm mt-1">Haz clic en "Agregar Maestro" para dar de alta al equipo.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {teachers.map(teacher => {
            const daysUntil = getDaysUntilBirthday(teacher.birthday);
            const birthdaySoon = daysUntil !== null && daysUntil <= 7;
            const birthdayToday = daysUntil === 0;

            return (
              <div
                key={teacher.id}
                className="bg-white rounded-3xl border-2 border-black shadow-md overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all flex flex-col"
              >
                {/* Colored Header Banner */}
                <div
                  className="relative h-24 p-4 flex items-start justify-between border-b-2 border-black"
                  style={{ backgroundColor: teacher.color || '#ff6b00' }}
                >
                  {/* Birthday badge */}
                  {birthdayToday && (
                    <span className="bg-amber-300 border-2 border-black text-black text-xs font-black px-2.5 py-1 rounded-full shadow-sm animate-wiggle inline-flex items-center gap-1">
                      🎂 ¡Hoy es su cumpleaños! 🎉
                    </span>
                  )}
                  {birthdaySoon && !birthdayToday && (
                    <span className="bg-white border-2 border-black text-orange-800 text-xs font-black px-2.5 py-1 rounded-full shadow-sm inline-flex items-center gap-1">
                      🎂 Cumple en {daysUntil} días
                    </span>
                  )}

                  {/* Avatar */}
                  <div
                    className="absolute -bottom-7 left-5 w-16 h-16 rounded-2xl flex items-center justify-center text-white font-black text-2xl border-2 border-black shadow-md"
                    style={{ backgroundColor: teacher.color || '#ff6b00' }}
                  >
                    {teacher.name.charAt(0).toUpperCase()}
                  </div>
                </div>

                {/* Content */}
                <div className="pt-9 px-5 pb-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-extrabold text-black text-base leading-tight">{teacher.name}</h3>
                      {teacher.phone && (
                        <p className="text-gray-600 text-xs font-semibold mt-1 flex items-center gap-1.5">
                          <Phone className="w-3.5 h-3.5 text-orange-600" /> {teacher.phone}
                        </p>
                      )}
                      {teacher.birthday && (
                        <p className="text-gray-600 text-xs font-semibold mt-1 flex items-center gap-1.5">
                          <Cake className="w-3.5 h-3.5 text-orange-600" />
                          {format(parseISO(teacher.birthday), "d 'de' MMMM", { locale: es })}
                        </p>
                      )}
                    </div>

                    <div className="flex gap-1">
                      <button
                        onClick={() => setModal({ edit: teacher })}
                        className="p-2 text-gray-600 hover:text-black hover:bg-orange-100 rounded-xl transition-colors border border-transparent hover:border-black"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(teacher)}
                        className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors border border-transparent hover:border-black"
                      >
                        🗑️
                      </button>
                    </div>
                  </div>

                  {/* Action button */}
                  <div className="pt-2 border-t border-gray-100">
                    {birthdaySoon ? (
                      <button
                        onClick={() => openBirthdayCard(teacher)}
                        className="w-full flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-extrabold text-xs py-2.5 rounded-xl border-2 border-black shadow-sm transition-transform active:scale-95"
                      >
                        🎂 Enviar felicitación WhatsApp
                      </button>
                    ) : (
                      <button
                        onClick={() => openBirthdayCard(teacher)}
                        className="w-full flex items-center justify-center gap-1.5 border-2 border-black text-black bg-orange-50 hover:bg-orange-100 font-extrabold text-xs py-2 rounded-xl transition-colors"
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

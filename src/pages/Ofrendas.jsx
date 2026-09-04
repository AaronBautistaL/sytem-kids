import { useState } from 'react';
import { useOfrendas } from '../hooks/useOfrendas';
import { useEgresos } from '../hooks/useEgresos';
import { useTeachers } from '../hooks/useTeachers';
import { useGroups } from '../hooks/useGroups';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { X, Plus, Pencil, Check, Minus, FileText, Download, Share2, Sparkles, Wallet, TrendingUp, TrendingDown, CircleDollarSign } from 'lucide-react';
import Portal from '../components/Portal';

function fmt(amount) {
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN', minimumFractionDigits: 2 }).format(amount);
}

function AddOfrendaModal({ teachers, groups, onSave, onClose }) {
  const today = format(new Date(), 'yyyy-MM-dd');
  const [form, setForm] = useState({ teacherId: '', date: today, amount: '', groupId: '', notes: '' });
  const [error, setError] = useState('');

  function handleTeacherChange(teacherId) {
    const assignedGroup = groups.find(g => (g.teachers || []).includes(teacherId));
    setForm(f => ({ ...f, teacherId, groupId: assignedGroup ? assignedGroup.id : '' }));
    setError('');
  }

  function handleSave() {
    if (!form.teacherId) { setError('Selecciona un maestro'); return; }
    if (!form.date) { setError('La fecha es requerida'); return; }
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0) {
      setError('Ingresa un monto válido'); return;
    }
    onSave({ ...form, amount: Number(form.amount) });
  }

  return (
    <Portal>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div className="bg-white rounded-3xl shadow-2xl border-2 border-black w-full max-w-md overflow-hidden">
          <div className="px-6 pt-6 pb-4 bg-gradient-to-r from-orange-500 to-amber-500 border-b-2 border-black">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-white">
                <span className="text-2xl p-1 bg-black/20 rounded-xl">💰</span>
                <div>
                  <h3 className="text-lg font-extrabold text-white leading-tight">Registrar Ofrenda</h3>
                  <p className="text-orange-100 text-xs font-semibold">Ingreso recibido en la clase</p>
                </div>
              </div>
              <button onClick={onClose} className="p-1.5 bg-black/30 hover:bg-black/50 rounded-full text-white border border-white/20 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="px-6 py-5 space-y-4 bg-[#fff8f5]">
            {error && <p className="text-red-600 font-bold text-xs bg-red-100 border border-red-300 px-3 py-2 rounded-xl">{error}</p>}
            <div>
              <label className="block text-sm font-extrabold text-black mb-1.5">👩‍🏫 Maestro Responsable *</label>
              <select
                className="w-full border-2 border-gray-300 rounded-2xl px-4 py-2.5 focus:outline-none focus:border-orange-500 text-sm font-bold text-black bg-white"
                value={form.teacherId}
                onChange={e => handleTeacherChange(e.target.value)}
              >
                <option value="">Seleccionar maestro...</option>
                {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-extrabold text-black mb-1.5">📚 Grupo de Clase (opcional)</label>
              <select
                className="w-full border-2 border-gray-300 rounded-2xl px-4 py-2.5 focus:outline-none focus:border-orange-500 text-sm font-bold text-black bg-white"
                value={form.groupId}
                onChange={e => setForm(f => ({ ...f, groupId: e.target.value }))}
              >
                <option value="">Sin grupo específico</option>
                {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-extrabold text-black mb-1.5">📅 Fecha *</label>
                <input type="date"
                  className="w-full border-2 border-gray-300 rounded-2xl px-4 py-2.5 focus:outline-none focus:border-orange-500 text-sm font-bold text-black bg-white"
                  value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm font-extrabold text-black mb-1.5">💵 Monto ($ MXN) *</label>
                <input type="number" min="0" step="0.01" placeholder="0.00"
                  className="w-full border-2 border-gray-300 rounded-2xl px-4 py-2.5 focus:outline-none focus:border-orange-500 text-sm font-bold text-black bg-white"
                  value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-extrabold text-black mb-1.5">📝 Notas (opcional)</label>
              <input type="text" placeholder="Ej: Clase dominical..."
                className="w-full border-2 border-gray-300 rounded-2xl px-4 py-2.5 focus:outline-none focus:border-orange-500 text-sm font-bold text-black bg-white"
                value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
            </div>
          </div>

          <div className="px-6 pb-6 pt-2 bg-[#fff8f5] flex gap-3">
            <button onClick={handleSave}
              className="flex-1 bg-orange-500 hover:bg-orange-600 text-white font-extrabold py-3.5 rounded-2xl border-2 border-black shadow-md transition-all hover:scale-105 active:scale-95 text-sm">
              💾 Guardar Ofrenda
            </button>
            <button onClick={onClose}
              className="border-2 border-black text-black bg-white hover:bg-gray-100 font-extrabold px-5 py-3.5 rounded-2xl transition-colors text-sm">
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}

function AddEgresoModal({ onSave, onClose }) {
  const today = format(new Date(), 'yyyy-MM-dd');
  const [form, setForm] = useState({ concept: '', date: today, amount: '', notes: '' });
  const [error, setError] = useState('');

  function handleSave() {
    if (!form.concept.trim()) { setError('El concepto es requerido'); return; }
    if (!form.date) { setError('La fecha es requerida'); return; }
    if (!form.amount || isNaN(Number(form.amount)) || Number(form.amount) <= 0) {
      setError('Ingresa un monto válido'); return;
    }
    onSave({ ...form, amount: Number(form.amount) });
  }

  return (
    <Portal>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div className="bg-white rounded-3xl shadow-2xl border-2 border-black w-full max-w-md overflow-hidden">
          <div className="px-6 pt-6 pb-4 bg-gradient-to-r from-red-500 to-rose-600 border-b-2 border-black">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-white">
                <span className="text-2xl p-1 bg-black/20 rounded-xl">💸</span>
                <div>
                  <h3 className="text-lg font-extrabold text-white leading-tight">Registrar Egreso</h3>
                  <p className="text-red-100 text-xs font-semibold">Gasto o salida de material</p>
                </div>
              </div>
              <button onClick={onClose} className="p-1.5 bg-black/30 hover:bg-black/50 rounded-full text-white border border-white/20 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="px-6 py-5 space-y-4 bg-[#fff8f5]">
            {error && <p className="text-red-600 font-bold text-xs bg-red-100 border border-red-300 px-3 py-2 rounded-xl">{error}</p>}
            <div>
              <label className="block text-sm font-extrabold text-black mb-1.5">📌 Concepto del Gasto *</label>
              <input type="text" placeholder="Ej: Hojas de colores, plumones, galletas..."
                autoFocus
                className="w-full border-2 border-gray-300 rounded-2xl px-4 py-2.5 focus:outline-none focus:border-red-500 text-sm font-bold text-black bg-white"
                value={form.concept} onChange={e => setForm(f => ({ ...f, concept: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-extrabold text-black mb-1.5">📅 Fecha *</label>
                <input type="date"
                  className="w-full border-2 border-gray-300 rounded-2xl px-4 py-2.5 focus:outline-none focus:border-red-500 text-sm font-bold text-black bg-white"
                  value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm font-extrabold text-black mb-1.5">💵 Monto ($ MXN) *</label>
                <input type="number" min="0" step="0.01" placeholder="0.00"
                  className="w-full border-2 border-gray-300 rounded-2xl px-4 py-2.5 focus:outline-none focus:border-red-500 text-sm font-bold text-black bg-white"
                  value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-extrabold text-black mb-1.5">📝 Notas (opcional)</label>
              <input type="text" placeholder="Detalles o ticket..."
                className="w-full border-2 border-gray-300 rounded-2xl px-4 py-2.5 focus:outline-none focus:border-red-500 text-sm font-bold text-black bg-white"
                value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
            </div>
          </div>

          <div className="px-6 pb-6 pt-2 bg-[#fff8f5] flex gap-3">
            <button onClick={handleSave}
              className="flex-1 bg-red-500 hover:bg-red-600 text-white font-extrabold py-3.5 rounded-2xl border-2 border-black shadow-md transition-all hover:scale-105 active:scale-95 text-sm">
              💾 Guardar Egreso
            </button>
            <button onClick={onClose}
              className="border-2 border-black text-black bg-white hover:bg-gray-100 font-extrabold px-5 py-3.5 rounded-2xl transition-colors text-sm">
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </Portal>
  );
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

async function generarReporte({ ofrendas, egresos, teachers, groups, desde, hasta }) {
  const W = 900;
  const PAD = 48;
  const COL = W - PAD * 2;

  const inRange = (dateStr) => dateStr >= desde && dateStr <= hasta;
  const ofrendasFiltradas = ofrendas.filter(o => inRange(o.date));
  const egresosFiltrados  = egresos.filter(e => inRange(e.date));

  const porMaestro = teachers.map(t => {
    const regs = ofrendasFiltradas.filter(o => o.teacherId === t.id);
    return { teacher: t, regs, total: regs.reduce((s, o) => s + Number(o.amount), 0) };
  }).filter(r => r.regs.length > 0);

  const totalOfrendas = porMaestro.reduce((s, r) => s + r.total, 0);
  const totalEgresos  = egresosFiltrados.reduce((s, e) => s + Number(e.amount), 0);
  const balance = totalOfrendas - totalEgresos;

  const ROW_H = 52;
  const EGRESO_H = 46;
  let estimatedH = 260;
  estimatedH += 60 + porMaestro.length * ROW_H + 20;
  estimatedH += 60 + (egresosFiltrados.length || 1) * EGRESO_H + 20;
  estimatedH += 180;
  estimatedH += 60;
  const H = Math.max(estimatedH, 600);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // Background
  ctx.fillStyle = '#fff8f5';
  ctx.fillRect(0, 0, W, H);

  // Header gradient orange
  const hdrH = 200;
  const hdrGrad = ctx.createLinearGradient(0, 0, W, hdrH);
  hdrGrad.addColorStop(0, '#ff6b00');
  hdrGrad.addColorStop(0.6, '#e65100');
  hdrGrad.addColorStop(1, '#121212');
  ctx.fillStyle = hdrGrad;
  roundRect(ctx, 0, 0, W, hdrH, 0);
  ctx.fill();

  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(W - 80, 40, 100, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(W - 40, 160, 60, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(60, 160, 50, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#ffedd8';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ESCUELA DOMINICAL · REPORTE FINANCIERO DE NIÑOS', PAD, 46);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 36px system-ui, sans-serif';
  ctx.fillText('💰 Balance de Ofrendas y Egresos', PAD, 92);

  const desdeLabel = format(parseISO(desde), "d 'de' MMMM yyyy", { locale: es });
  const hastaLabel = format(parseISO(hasta), "d 'de' MMMM yyyy", { locale: es });
  ctx.fillStyle = '#ffe0cc';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(`📅 Período: ${desdeLabel}  →  ${hastaLabel}`, PAD, 124);

  ctx.fillStyle = '#ffd6aa';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(`Generado el ${format(new Date(), "d 'de' MMMM yyyy, HH:mm", { locale: es })}`, PAD, 152);

  let y = hdrH + 36;

  // Section Ofrendas
  ctx.fillStyle = '#e65100';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('👩‍🏫  Ofrendas Recolectadas por Maestro', PAD, y);
  y += 28;

  ctx.fillStyle = '#ffedd8';
  roundRect(ctx, PAD, y, COL, 36, 8);
  ctx.fill();
  ctx.fillStyle = '#e65100';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Maestro', PAD + 16, y + 24);
  ctx.textAlign = 'center';
  ctx.fillText('Registros', PAD + COL * 0.65, y + 24);
  ctx.textAlign = 'right';
  ctx.fillText('Total', PAD + COL - 16, y + 24);
  y += 36;

  if (porMaestro.length === 0) {
    ctx.fillStyle = '#9ca3af';
    ctx.font = 'italic 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Sin ofrendas registradas en este período', W / 2, y + 28);
    y += 52;
  } else {
    porMaestro.forEach((r, i) => {
      const rowY = y + i * ROW_H;
      if (i % 2 === 0) {
        ctx.fillStyle = '#fff0e6';
        ctx.fillRect(PAD, rowY, COL, ROW_H);
      }
      ctx.fillStyle = r.teacher.color || '#ff6b00';
      ctx.beginPath();
      ctx.arc(PAD + 24, rowY + ROW_H / 2, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(r.teacher.name.charAt(0).toUpperCase(), PAD + 24, rowY + ROW_H / 2 + 5);

      ctx.fillStyle = '#1f2937';
      ctx.font = '15px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(r.teacher.name, PAD + 50, rowY + ROW_H / 2 + 5);

      ctx.fillStyle = '#6b7280';
      ctx.font = '13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${r.regs.length} clase${r.regs.length !== 1 ? 's' : ''}`, PAD + COL * 0.65, rowY + ROW_H / 2 + 5);

      ctx.fillStyle = '#e65100';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(fmt(r.total), PAD + COL - 16, rowY + ROW_H / 2 + 5);
    });
    y += porMaestro.length * ROW_H;

    ctx.fillStyle = '#ff6b00';
    roundRect(ctx, PAD, y, COL, 40, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Total Ofrendas', PAD + 16, y + 26);
    ctx.textAlign = 'right';
    ctx.fillText(fmt(totalOfrendas), PAD + COL - 16, y + 26);
    y += 40;
  }

  y += 36;

  // Section Egresos
  ctx.fillStyle = '#dc2626';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('💸  Egresos y Compras', PAD, y);
  y += 28;

  ctx.fillStyle = '#fee2e2';
  roundRect(ctx, PAD, y, COL, 36, 8);
  ctx.fill();
  ctx.fillStyle = '#dc2626';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Concepto', PAD + 16, y + 24);
  ctx.textAlign = 'center';
  ctx.fillText('Fecha', PAD + COL * 0.6, y + 24);
  ctx.textAlign = 'right';
  ctx.fillText('Monto', PAD + COL - 16, y + 24);
  y += 36;

  if (egresosFiltrados.length === 0) {
    ctx.fillStyle = '#9ca3af';
    ctx.font = 'italic 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Sin egresos en este período', W / 2, y + 28);
    y += 52;
  } else {
    egresosFiltrados.forEach((e, i) => {
      const rowY = y + i * EGRESO_H;
      if (i % 2 === 0) {
        ctx.fillStyle = '#fff5f5';
        ctx.fillRect(PAD, rowY, COL, EGRESO_H);
      }
      ctx.fillStyle = '#374151';
      ctx.font = '14px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(e.concept, PAD + 16, rowY + EGRESO_H / 2 + 5);

      ctx.fillStyle = '#6b7280';
      ctx.font = '13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(format(parseISO(e.date), "d MMM yyyy", { locale: es }), PAD + COL * 0.6, rowY + EGRESO_H / 2 + 5);

      ctx.fillStyle = '#dc2626';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(`-${fmt(Number(e.amount))}`, PAD + COL - 16, rowY + EGRESO_H / 2 + 5);
    });
    y += egresosFiltrados.length * EGRESO_H;

    ctx.fillStyle = '#dc2626';
    roundRect(ctx, PAD, y, COL, 40, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Total Egresos', PAD + 16, y + 26);
    ctx.textAlign = 'right';
    ctx.fillText(`-${fmt(totalEgresos)}`, PAD + COL - 16, y + 26);
    y += 40;
  }

  y += 36;

  // Resumen
  const resumenColor = balance >= 0 ? '#16a34a' : '#dc2626';
  const resumenBg    = balance >= 0 ? '#f0fdf4' : '#fef2f2';
  const resumenBorder= balance >= 0 ? '#16a34a' : '#fca5a5';

  ctx.fillStyle = resumenBg;
  roundRect(ctx, PAD, y, COL, 120, 14);
  ctx.fill();
  ctx.strokeStyle = resumenBorder;
  ctx.lineWidth = 2;
  roundRect(ctx, PAD, y, COL, 120, 14);
  ctx.stroke();

  ctx.fillStyle = resumenColor;
  ctx.font = 'bold 18px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(balance >= 0 ? '✅  Resumen de Caja — Superávit' : '⚠️  Resumen de Caja — Déficit', PAD + 20, y + 36);

  ctx.fillStyle = '#374151';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText(`Ingresos Totales (Ofrendas):`, PAD + 20, y + 66);
  ctx.fillStyle = '#e65100';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(fmt(totalOfrendas), PAD + COL - 20, y + 66);

  ctx.fillStyle = '#374151';
  ctx.font = '14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Egresos Totales:', PAD + 20, y + 88);
  ctx.fillStyle = '#dc2626';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`-${fmt(totalEgresos)}`, PAD + COL - 20, y + 88);

  ctx.fillStyle = resumenColor;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Balance Disponible:', PAD + 20, y + 115);
  ctx.textAlign = 'right';
  ctx.fillText(fmt(Math.abs(balance)), PAD + COL - 20, y + 115);
  y += 120;

  y += 28;
  ctx.fillStyle = '#e65100';
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Escuela Dominical · Sistema de Niños  🕊️  🐑  ✝️  🐑  🕊️', W / 2, y);

  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
  return { dataUrl, blob };
}

function ReporteModal({ ofrendas, egresos, teachers, groups, onClose }) {
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const firstOfMonth = format(new Date(new Date().getFullYear(), new Date().getMonth(), 1), 'yyyy-MM-dd');
  const [desde, setDesde] = useState(firstOfMonth);
  const [hasta, setHasta] = useState(todayStr);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sharing, setSharing] = useState(false);

  async function handleGenerar() {
    if (!desde || !hasta) { setError('Selecciona ambas fechas'); return; }
    if (desde > hasta) { setError('La fecha inicial no puede ser mayor a la final'); return; }
    setError('');
    setLoading(true);
    try {
      const result = await generarReporte({ ofrendas, egresos, teachers, groups, desde, hasta });
      setPreview(result);
    } catch (e) {
      setError('Error generando el reporte: ' + e.message);
    } finally {
      setLoading(false);
    }
  }

  function handleDescargar() {
    const link = document.createElement('a');
    const desdeLabel = desde.replace(/-/g, '');
    const hastaLabel = hasta.replace(/-/g, '');
    link.download = `reporte-ofrendas-${desdeLabel}-${hastaLabel}.png`;
    link.href = preview.dataUrl;
    link.click();
  }

  async function handleCompartir() {
    setSharing(true);
    try {
      const file = new File([preview.blob], 'reporte-ofrendas.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: 'Reporte de Ofrendas' });
      } else {
        handleDescargar();
      }
    } catch (e) {
      if (e.name !== 'AbortError') handleDescargar();
    } finally {
      setSharing(false);
    }
  }

  return (
    <Portal>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div className="bg-white rounded-3xl shadow-2xl border-2 border-black w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="px-6 pt-6 pb-4 bg-gradient-to-r from-orange-500 to-amber-500 border-b-2 border-black flex-shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5 text-white">
                <span className="text-2xl p-1 bg-black/20 rounded-xl">📊</span>
                <div>
                  <h3 className="text-lg font-extrabold text-white">Generar Reporte Financiero</h3>
                  <p className="text-orange-100 text-xs font-semibold">Resumen gráfico de caja</p>
                </div>
              </div>
              <button onClick={onClose} className="p-1.5 bg-black/30 hover:bg-black/50 rounded-full text-white border border-white/20 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="overflow-y-auto flex-1 px-6 py-5 space-y-4 bg-[#fff8f5]">
            {error && <p className="text-red-600 font-bold text-xs bg-red-100 border border-red-300 px-3 py-2 rounded-xl">{error}</p>}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-extrabold text-black mb-1.5">📅 Desde</label>
                <input type="date"
                  className="w-full border-2 border-gray-300 rounded-2xl px-4 py-2.5 focus:outline-none focus:border-orange-500 text-sm font-bold text-black bg-white"
                  value={desde} onChange={e => { setDesde(e.target.value); setPreview(null); }} />
              </div>
              <div>
                <label className="block text-sm font-extrabold text-black mb-1.5">📅 Hasta</label>
                <input type="date"
                  className="w-full border-2 border-gray-300 rounded-2xl px-4 py-2.5 focus:outline-none focus:border-orange-500 text-sm font-bold text-black bg-white"
                  value={hasta} onChange={e => { setHasta(e.target.value); setPreview(null); }} />
              </div>
            </div>

            <button onClick={handleGenerar} disabled={loading}
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-extrabold py-3.5 rounded-2xl border-2 border-black shadow-md disabled:opacity-60 transition-transform hover:scale-[1.01] active:scale-95 text-sm">
              {loading ? '⏳ Generando imagen...' : '✨ Generar Reporte de Caja'}
            </button>

            {preview && (
              <div className="space-y-3 pt-2">
                <img src={preview.dataUrl} alt="Reporte" className="w-full rounded-2xl border-2 border-black shadow-md" />
                <div className="flex gap-2">
                  <button onClick={handleDescargar}
                    className="flex-1 flex items-center justify-center gap-2 bg-black hover:bg-gray-900 text-white font-extrabold py-3 rounded-2xl border-2 border-orange-300/40 shadow-md text-xs sm:text-sm">
                    <Download className="w-4 h-4" /> Descargar Imagen
                  </button>
                  <button onClick={handleCompartir} disabled={sharing}
                    className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white font-extrabold py-3 rounded-2xl border-2 border-black shadow-md text-xs sm:text-sm">
                    <Share2 className="w-4 h-4" /> {sharing ? 'Compartiendo...' : 'Compartir'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Portal>
  );
}

export default function Ofrendas() {
  const { ofrendas, addOfrenda, removeOfrenda, editOfrenda } = useOfrendas();
  const { egresos, addEgreso, editEgreso, removeEgreso } = useEgresos();
  const { teachers } = useTeachers();
  const { groups } = useGroups();

  const [modal, setModal] = useState(null);
  const [alert, setAlert] = useState('');
  const [filterTeacher, setFilterTeacher] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editAmount, setEditAmount] = useState('');

  function showAlertMsg(msg) {
    setAlert(msg);
    setTimeout(() => setAlert(''), 3000);
  }

  function handleSaveOfrenda(form) {
    addOfrenda(form);
    setModal(null);
    showAlertMsg('Ofrenda registrada exitosamente');
  }

  function handleSaveEgreso(form) {
    addEgreso(form);
    setModal(null);
    showAlertMsg('Egreso registrado exitosamente');
  }

  function handleDelete(id, type) {
    if (window.confirm('¿Eliminar este registro?')) {
      type === 'ofrenda' ? removeOfrenda(id) : removeEgreso(id);
      showAlertMsg('Registro eliminado');
    }
  }

  function startEdit(item) {
    setEditingId(item.id);
    setEditAmount(String(item.amount));
  }

  function cancelEdit() {
    setEditingId(null);
    setEditAmount('');
  }

  function saveEdit(item) {
    const amount = Number(editAmount);
    if (isNaN(amount) || amount <= 0) return;
    item._type === 'ofrenda' ? editOfrenda({ ...item, amount }) : editEgreso({ ...item, amount });
    showAlertMsg('Monto actualizado');
    setEditingId(null);
    setEditAmount('');
  }

  function getTeacher(id) { return teachers.find(t => t.id === id); }
  function getGroup(id) { return groups.find(g => g.id === id); }

  const ofrendasTagged = ofrendas
    .filter(o => !filterTeacher || o.teacherId === filterTeacher)
    .map(o => ({ ...o, _type: 'ofrenda' }));

  const egresosTagged = (!filterTeacher ? egresos : [])
    .map(e => ({ ...e, _type: 'egreso' }));

  const history = [...ofrendasTagged, ...egresosTagged]
    .sort((a, b) => b.date.localeCompare(a.date));

  const totalOfrendas = ofrendas.reduce((s, o) => s + (Number(o.amount) || 0), 0);
  const totalEgresos  = egresos.reduce((s, e)  => s + (Number(e.amount) || 0), 0);
  const balance = totalOfrendas - totalEgresos;

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Hero */}
      <div className="relative rounded-3xl overflow-hidden border-2 border-black shadow-xl bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 text-white">
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <span className="absolute text-5xl opacity-20 animate-float"  style={{ top: '10%',  right: '8%',  animationDelay: '0s'   }}>💰</span>
          <span className="absolute text-4xl opacity-20 animate-float2" style={{ top: '55%',  right: '20%', animationDelay: '1s'   }}>🙏</span>
          <span className="absolute text-3xl opacity-25 animate-float"  style={{ top: '15%',  right: '30%', animationDelay: '2s'   }}>✨</span>
          <span className="absolute text-4xl opacity-20 animate-float2" style={{ bottom: '8%', right: '5%',  animationDelay: '0.5s' }}>🕊️</span>
          <span className="absolute text-3xl opacity-25 animate-wiggle" style={{ bottom: '10%',right: '40%', animationDelay: '0.3s' }}>🌟</span>
        </div>
        <div className="relative z-10 px-6 py-8 sm:px-8 sm:py-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 bg-black/20 backdrop-blur-md border border-white/20 text-white text-xs font-black px-3 py-1 rounded-full mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Control Financiero 🪙
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight drop-shadow-sm">
              💰 Ofrendas y Egresos
            </h2>
            <p className="text-orange-100 text-sm font-medium mt-1">
              Administración de la caja de la Escuela Dominical
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 w-full md:w-auto">
            <button onClick={() => setModal('ofrenda')}
              className="flex-1 md:flex-none flex items-center justify-center gap-1.5 bg-black hover:bg-gray-900 text-white px-4 py-3 rounded-2xl font-black border-2 border-orange-300/40 shadow-md hover:scale-105 active:scale-95 transition-all text-xs sm:text-sm">
              <Plus className="w-4 h-4 stroke-[3]" /> Ofrenda
            </button>
            <button onClick={() => setModal('egreso')}
              className="flex-1 md:flex-none flex items-center justify-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-2xl font-black border-2 border-black shadow-md hover:scale-105 active:scale-95 transition-all text-xs sm:text-sm">
              <Minus className="w-4 h-4 stroke-[3]" /> Egreso
            </button>
            <button onClick={() => setModal('reporte')}
              className="w-full sm:w-auto flex items-center justify-center gap-1.5 bg-amber-400 hover:bg-amber-500 text-black px-4 py-3 rounded-2xl font-black border-2 border-black shadow-md hover:scale-105 active:scale-95 transition-all text-xs sm:text-sm">
              <FileText className="w-4 h-4" /> Reporte Imagen
            </button>
          </div>
        </div>
      </div>

      {/* Balance Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl p-5 border-2 border-black shadow-md flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-orange-100 border-2 border-black flex items-center justify-center text-xl shadow-xs text-orange-600">
            <TrendingUp className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <p className="text-[11px] font-black uppercase text-gray-500 tracking-wider">Ingresos (Ofrendas)</p>
            <p className="text-2xl font-black text-black">{fmt(totalOfrendas)}</p>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 border-2 border-black shadow-md flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-red-100 border-2 border-black flex items-center justify-center text-xl shadow-xs text-red-600">
            <TrendingDown className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <p className="text-[11px] font-black uppercase text-gray-500 tracking-wider">Egresos Totales</p>
            <p className="text-2xl font-black text-red-600">-{fmt(totalEgresos)}</p>
          </div>
        </div>

        <div className={`rounded-3xl p-5 border-2 border-black shadow-md flex items-center gap-4 ${
          balance >= 0 ? 'bg-amber-100' : 'bg-red-100'
        }`}>
          <div className="w-12 h-12 rounded-2xl bg-white border-2 border-black flex items-center justify-center text-xl shadow-xs text-black">
            <CircleDollarSign className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <p className="text-[11px] font-black uppercase text-black tracking-wider">Balance en Caja</p>
            <p className={`text-2xl font-black ${balance >= 0 ? 'text-black' : 'text-red-700'}`}>{fmt(balance)}</p>
          </div>
        </div>
      </div>

      {alert && (
        <div className="px-5 py-3 rounded-2xl text-sm font-black text-green-900 bg-green-200 border-2 border-black shadow-sm flex items-center gap-2">
          ✅ {alert}
        </div>
      )}

      {/* History */}
      <div className="bg-white rounded-3xl border-2 border-black shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-4 border-b-2 border-black flex items-center justify-between gap-3 text-white">
          <h3 className="font-extrabold text-white text-base flex items-center gap-2">
            📋 Historial de Movimientos
          </h3>
          <select
            className="text-xs font-bold rounded-xl px-3 py-1.5 border-2 border-black bg-white text-black focus:outline-none shadow-xs"
            value={filterTeacher}
            onChange={e => setFilterTeacher(e.target.value)}
          >
            <option value="">Filtrar por Maestro: Todos</option>
            {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>

        <div className="divide-y-2 divide-gray-100 bg-[#fff8f5]">
          {history.length === 0 ? (
            <div className="text-center py-12 px-4">
              <div className="text-6xl mb-3 animate-float">📋</div>
              <p className="text-gray-800 font-extrabold text-base">Sin registros aún</p>
              <p className="text-gray-500 text-xs mt-1">Usa los botones superiores para agregar ofrendas o gastos.</p>
            </div>
          ) : (
            history.map(item => {
              const isOfrenda = item._type === 'ofrenda';
              const isEditing = editingId === item.id;
              const teacher = isOfrenda ? getTeacher(item.teacherId) : null;
              const group = isOfrenda && item.groupId ? getGroup(item.groupId) : null;

              return (
                <div key={`${item._type}-${item.id}`} className="flex items-center gap-3 px-6 py-4 hover:bg-orange-50/50 transition-colors">
                  {/* Avatar / Icon */}
                  {isOfrenda && teacher ? (
                    <div className="w-11 h-11 rounded-2xl flex items-center justify-center text-white font-black text-sm flex-shrink-0 border-2 border-black shadow-2xs"
                      style={{ backgroundColor: teacher.color || '#ff6b00' }}>
                      {teacher.name.charAt(0).toUpperCase()}
                    </div>
                  ) : (
                    <div className="w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 bg-red-100 border-2 border-black text-lg shadow-2xs">
                      💸
                    </div>
                  )}

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {isOfrenda ? (
                        <>
                          <span className="font-extrabold text-black text-sm">{teacher?.name || '—'}</span>
                          {group && (
                            <span className="text-[10px] bg-orange-100 border border-orange-300 text-orange-900 px-2 py-0.5 rounded-full font-extrabold">
                              {group.name}
                            </span>
                          )}
                          <span className="text-[10px] bg-orange-500 border border-black text-white px-2 py-0.5 rounded-full font-black">
                            Ofrenda
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="font-extrabold text-black text-sm">{item.concept}</span>
                          <span className="text-[10px] bg-red-600 border border-black text-white px-2 py-0.5 rounded-full font-black">
                            Egreso
                          </span>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-semibold text-gray-500">
                        {format(parseISO(item.date), "EEEE d 'de' MMMM yyyy", { locale: es })}
                      </span>
                      {item.notes && <span className="text-xs text-gray-500 italic truncate">· {item.notes}</span>}
                    </div>
                  </div>

                  {/* Amount / edit */}
                  {isEditing ? (
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <input autoFocus type="number" min="0" step="0.01"
                        className={`w-28 border-2 rounded-xl px-3 py-1.5 text-sm font-black focus:outline-none text-right bg-white ${
                          isOfrenda ? 'border-orange-500 text-black' : 'border-red-500 text-red-600'
                        }`}
                        value={editAmount}
                        onChange={e => setEditAmount(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') saveEdit(item); if (e.key === 'Escape') cancelEdit(); }}
                      />
                      <button onClick={() => saveEdit(item)} className="p-1.5 text-white bg-black rounded-xl border border-black">
                        <Check className="w-4 h-4 stroke-[3]" />
                      </button>
                      <button onClick={cancelEdit} className="p-1.5 text-black bg-white hover:bg-gray-100 rounded-xl border border-black">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`font-black text-base ${isOfrenda ? 'text-black' : 'text-red-600'}`}>
                        {isOfrenda ? '+' : '-'}{fmt(Number(item.amount))}
                      </span>
                      <button onClick={() => startEdit(item)} className="p-1.5 text-gray-600 hover:text-black hover:bg-orange-100 rounded-xl border border-transparent hover:border-black transition-colors">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDelete(item.id, item._type)} className="p-1.5 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-xl border border-transparent hover:border-black transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {history.length > 0 && (
          <div className="px-6 py-3.5 bg-orange-100/60 border-t-2 border-black flex items-center justify-between">
            <span className="text-xs font-black text-black">{history.length} registro{history.length !== 1 ? 's' : ''} en total</span>
          </div>
        )}
      </div>

      {modal === 'ofrenda' && (
        <AddOfrendaModal teachers={teachers} groups={groups} onSave={handleSaveOfrenda} onClose={() => setModal(null)} />
      )}
      {modal === 'egreso' && (
        <AddEgresoModal onSave={handleSaveEgreso} onClose={() => setModal(null)} />
      )}
      {modal === 'reporte' && (
        <ReporteModal
          ofrendas={ofrendas} egresos={egresos}
          teachers={teachers} groups={groups}
          onClose={() => setModal(null)}
        />
      )}
    </div>
  );
}

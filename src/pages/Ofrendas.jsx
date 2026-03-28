import { useState } from 'react';
import { useOfrendas } from '../hooks/useOfrendas';
import { useEgresos } from '../hooks/useEgresos';
import { useTeachers } from '../hooks/useTeachers';
import { useGroups } from '../hooks/useGroups';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import { X, Plus, Pencil, Check, Minus, FileText, Download, Share2 } from 'lucide-react';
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
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
          <div className="px-6 pt-6 pb-4" style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white">
                <span className="text-2xl">💰</span>
                <h3 className="text-lg font-bold">Registrar Ofrenda</h3>
              </div>
              <button onClick={onClose} className="p-1.5 bg-white/20 hover:bg-white/30 rounded-full text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-violet-200 text-xs mt-1">Registra la ofrenda recolectada por reunión</p>
          </div>

          <div className="px-6 py-5 space-y-4">
            {error && <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-xl">{error}</p>}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">👩‍🏫 Maestro *</label>
              <select
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-400 text-sm"
                value={form.teacherId}
                onChange={e => handleTeacherChange(e.target.value)}
              >
                <option value="">Seleccionar maestro...</option>
                {teachers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">📚 Grupo (opcional)</label>
              <select
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-400 text-sm"
                value={form.groupId}
                onChange={e => setForm(f => ({ ...f, groupId: e.target.value }))}
              >
                <option value="">Sin grupo específico</option>
                {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">📅 Fecha *</label>
                <input type="date"
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-400 text-sm"
                  value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">💵 Monto *</label>
                <input type="number" min="0" step="0.01" placeholder="0.00"
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-400 text-sm"
                  value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">📝 Notas (opcional)</label>
              <input type="text" placeholder="Ej: Reunión especial..."
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-400 text-sm"
                value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
            </div>
          </div>

          <div className="px-6 pb-6 flex gap-3">
            <button onClick={handleSave}
              className="flex-1 text-white py-3 rounded-xl font-bold shadow-lg shadow-violet-200 hover:scale-105 transition-transform"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>
              💾 Guardar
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
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden">
          <div className="px-6 pt-6 pb-4" style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white">
                <span className="text-2xl">💸</span>
                <h3 className="text-lg font-bold">Registrar Egreso</h3>
              </div>
              <button onClick={onClose} className="p-1.5 bg-white/20 hover:bg-white/30 rounded-full text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-red-200 text-xs mt-1">Registra un gasto o salida de dinero</p>
          </div>

          <div className="px-6 py-5 space-y-4">
            {error && <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-xl">{error}</p>}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">📌 Concepto *</label>
              <input type="text" placeholder="Ej: Material didáctico, impresiones..."
                autoFocus
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-red-400 text-sm"
                value={form.concept} onChange={e => setForm(f => ({ ...f, concept: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">📅 Fecha *</label>
                <input type="date"
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-red-400 text-sm"
                  value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">💵 Monto *</label>
                <input type="number" min="0" step="0.01" placeholder="0.00"
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-red-400 text-sm"
                  value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">📝 Notas (opcional)</label>
              <input type="text" placeholder="Detalles adicionales..."
                className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-red-400 text-sm"
                value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
            </div>
          </div>

          <div className="px-6 pb-6 flex gap-3">
            <button onClick={handleSave}
              className="flex-1 text-white py-3 rounded-xl font-bold shadow-lg shadow-red-200 hover:scale-105 transition-transform"
              style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}>
              💾 Guardar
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

// ─── helpers ──────────────────────────────────────────────────────────────────
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
  return cy + lineHeight;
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

  // ── Filter by date range ──
  const inRange = (dateStr) => dateStr >= desde && dateStr <= hasta;
  const ofrendasFiltradas = ofrendas.filter(o => inRange(o.date));
  const egresosFiltrados  = egresos.filter(e => inRange(e.date));

  // ── Group ofrendas by teacher ──
  const porMaestro = teachers.map(t => {
    const regs = ofrendasFiltradas.filter(o => o.teacherId === t.id);
    return { teacher: t, regs, total: regs.reduce((s, o) => s + Number(o.amount), 0) };
  }).filter(r => r.regs.length > 0);

  const totalOfrendas = porMaestro.reduce((s, r) => s + r.total, 0);
  const totalEgresos  = egresosFiltrados.reduce((s, e) => s + Number(e.amount), 0);
  const balance = totalOfrendas - totalEgresos;

  // ── Pre-calculate canvas height ──
  const ROW_H = 52;
  const EGRESO_H = 46;
  let estimatedH = 260; // header
  estimatedH += 60 + porMaestro.length * ROW_H + 20; // ofrendas section
  estimatedH += 60 + (egresosFiltrados.length || 1) * EGRESO_H + 20; // egresos section
  estimatedH += 180; // resumen
  estimatedH += 60;  // footer
  const H = Math.max(estimatedH, 600);

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // ── Background ──
  ctx.fillStyle = '#f8f7ff';
  ctx.fillRect(0, 0, W, H);

  // ── Header gradient ──
  const hdrH = 200;
  const hdrGrad = ctx.createLinearGradient(0, 0, W, hdrH);
  hdrGrad.addColorStop(0, '#4c1d95');
  hdrGrad.addColorStop(0.6, '#5b21b6');
  hdrGrad.addColorStop(1, '#1d4ed8');
  ctx.fillStyle = hdrGrad;
  roundRect(ctx, 0, 0, W, hdrH, 0);
  ctx.fill();

  // decorative circles in header
  ctx.save();
  ctx.globalAlpha = 0.12;
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(W - 80, 40, 100, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(W - 40, 160, 60, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(60, 160, 50, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#c4b5fd';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('ESCUELA DOMINICAL · REPORTE FINANCIERO', PAD, 46);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 36px system-ui, sans-serif';
  ctx.fillText('💰 Balance de Ofrendas', PAD, 92);

  const desdeLabel = format(parseISO(desde), "d 'de' MMMM yyyy", { locale: es });
  const hastaLabel = format(parseISO(hasta), "d 'de' MMMM yyyy", { locale: es });
  ctx.fillStyle = '#ddd6fe';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(`📅  ${desdeLabel}  →  ${hastaLabel}`, PAD, 124);

  ctx.fillStyle = '#a5b4fc';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(`Generado el ${format(new Date(), "d 'de' MMMM yyyy, HH:mm", { locale: es })}`, PAD, 152);

  // ─────────────────────────────────────────────
  let y = hdrH + 36;

  // ── Section: Ofrendas por maestro ──
  ctx.fillStyle = '#5b21b6';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('👩‍🏫  Ofrendas por Maestro', PAD, y);
  y += 28;

  // table header
  ctx.fillStyle = '#ede9fe';
  roundRect(ctx, PAD, y, COL, 36, 8);
  ctx.fill();
  ctx.fillStyle = '#5b21b6';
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
    ctx.fillText('Sin ofrendas en este período', W / 2, y + 28);
    y += 52;
  } else {
    porMaestro.forEach((r, i) => {
      const rowY = y + i * ROW_H;
      // alternating bg
      if (i % 2 === 0) {
        ctx.fillStyle = '#faf9ff';
        ctx.fillRect(PAD, rowY, COL, ROW_H);
      }
      // avatar circle
      ctx.fillStyle = r.teacher.color || '#6366f1';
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
      ctx.fillText(`${r.regs.length} registro${r.regs.length !== 1 ? 's' : ''}`, PAD + COL * 0.65, rowY + ROW_H / 2 + 5);

      ctx.fillStyle = '#5b21b6';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(fmt(r.total), PAD + COL - 16, rowY + ROW_H / 2 + 5);
    });
    y += porMaestro.length * ROW_H;

    // total row
    ctx.fillStyle = '#5b21b6';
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

  // ── Section: Egresos ──
  ctx.fillStyle = '#dc2626';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('💸  Egresos', PAD, y);
  y += 28;

  // table header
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

    // total egresos row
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

  // ── Section: Resumen final ──
  const resumenColor = balance >= 0 ? '#059669' : '#dc2626';
  const resumenBg    = balance >= 0 ? '#ecfdf5' : '#fef2f2';
  const resumenBorder= balance >= 0 ? '#6ee7b7' : '#fca5a5';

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
  ctx.fillText(balance >= 0 ? '✅  Resumen — Superávit' : '⚠️  Resumen — Déficit', PAD + 20, y + 36);

  ctx.fillStyle = '#374151';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText(`Ingresos (Ofrendas):`, PAD + 20, y + 66);
  ctx.fillStyle = '#5b21b6';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(fmt(totalOfrendas), PAD + COL - 20, y + 66);

  ctx.fillStyle = '#374151';
  ctx.font = '14px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Egresos:', PAD + 20, y + 88);
  ctx.fillStyle = '#dc2626';
  ctx.font = 'bold 14px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`-${fmt(totalEgresos)}`, PAD + COL - 20, y + 88);

  // balance line
  ctx.fillStyle = resumenColor;
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Balance:', PAD + 20, y + 115);
  ctx.textAlign = 'right';
  ctx.fillText(fmt(Math.abs(balance)), PAD + COL - 20, y + 115);
  y += 120;

  // ── Footer ──
  y += 28;
  ctx.fillStyle = '#a78bfa';
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Escuela Dominical · Sistema de Maestros  🕊️  🐑  ✝️  🐑  🕊️', W / 2, y);

  const dataUrl = canvas.toDataURL('image/png');
  const blob = await new Promise(res => canvas.toBlob(res, 'image/png'));
  return { dataUrl, blob };
}

// ─── Reporte Modal ─────────────────────────────────────────────────────────────
function ReporteModal({ ofrendas, egresos, teachers, groups, onClose }) {
  const todayStr = format(new Date(), 'yyyy-MM-dd');
  const firstOfMonth = format(new Date(new Date().getFullYear(), new Date().getMonth(), 1), 'yyyy-MM-dd');
  const [desde, setDesde] = useState(firstOfMonth);
  const [hasta, setHasta] = useState(todayStr);
  const [preview, setPreview] = useState(null); // { dataUrl, blob }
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
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
          {/* Header */}
          <div className="px-6 pt-6 pb-4 flex-shrink-0" style={{ background: 'linear-gradient(135deg, #4c1d95, #1d4ed8)' }}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white">
                <span className="text-2xl">📊</span>
                <div>
                  <h3 className="text-lg font-bold">Generar Reporte</h3>
                  <p className="text-violet-300 text-xs">Balance de ofrendas y egresos</p>
                </div>
              </div>
              <button onClick={onClose} className="p-1.5 bg-white/20 hover:bg-white/30 rounded-full text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="overflow-y-auto flex-1 px-6 py-5 space-y-4">
            {error && <p className="text-red-500 text-sm bg-red-50 px-3 py-2 rounded-xl">{error}</p>}

            {/* Date range */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">📅 Desde</label>
                <input type="date"
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-400 text-sm"
                  value={desde} onChange={e => { setDesde(e.target.value); setPreview(null); }} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">📅 Hasta</label>
                <input type="date"
                  className="w-full border-2 border-gray-200 rounded-xl px-4 py-2.5 focus:outline-none focus:border-violet-400 text-sm"
                  value={hasta} onChange={e => { setHasta(e.target.value); setPreview(null); }} />
              </div>
            </div>

            <button onClick={handleGenerar} disabled={loading}
              className="w-full text-white py-3 rounded-xl font-bold shadow-lg shadow-violet-200 hover:scale-[1.02] transition-transform disabled:opacity-60"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>
              {loading ? '⏳ Generando...' : '✨ Generar Reporte'}
            </button>

            {/* Preview */}
            {preview && (
              <div className="space-y-3">
                <img src={preview.dataUrl} alt="Reporte" className="w-full rounded-2xl border border-gray-200 shadow" />
                <div className="flex gap-2">
                  <button onClick={handleDescargar}
                    className="flex-1 flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 rounded-2xl transition-colors shadow-lg shadow-violet-200">
                    <Download className="w-4 h-4" /> Descargar
                  </button>
                  <button onClick={handleCompartir} disabled={sharing}
                    className="flex-1 flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 disabled:opacity-60 text-white font-bold py-3 rounded-2xl transition-colors shadow-lg shadow-green-200">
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

  const [modal, setModal] = useState(null); // null | 'ofrenda' | 'egreso' | 'reporte'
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

  // Merge ofrendas + egresos into unified history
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
    <div className="space-y-6">
      {/* Hero */}
      <div className="relative rounded-3xl overflow-hidden shadow-xl"
        style={{ background: 'linear-gradient(135deg, #4c1d95 0%, #5b21b6 50%, #1d4ed8 100%)' }}>
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <span className="absolute text-5xl opacity-20 animate-float"  style={{ top: '10%',  right: '8%',  animationDelay: '0s'   }}>💰</span>
          <span className="absolute text-4xl opacity-20 animate-float2" style={{ top: '55%',  right: '20%', animationDelay: '1s'   }}>🙏</span>
          <span className="absolute text-3xl opacity-20 animate-float"  style={{ top: '15%',  right: '30%', animationDelay: '2s'   }}>✨</span>
          <span className="absolute text-4xl opacity-15 animate-float2" style={{ bottom: '8%', right: '5%',  animationDelay: '0.5s' }}>🕊️</span>
          <span className="absolute text-3xl opacity-20 animate-wiggle" style={{ bottom: '10%',right: '40%', animationDelay: '0.3s' }}>🌟</span>
        </div>
        <div className="relative z-10 px-6 py-7 flex items-center justify-between gap-4">
          <div>
            <p className="text-violet-300 text-sm font-medium mb-1">Escuela Dominical</p>
            <h2 className="text-3xl font-extrabold text-white leading-tight">💰 Ofrendas</h2>
            <p className="text-violet-200 text-sm mt-1">Registro de ingresos y egresos</p>
          </div>
          <div className="flex flex-col gap-2 flex-shrink-0">
            <button onClick={() => setModal('ofrenda')}
              className="flex items-center gap-2 text-white px-4 py-2.5 rounded-2xl font-bold shadow-lg hover:scale-105 transition-transform text-sm"
              style={{ background: 'linear-gradient(135deg, #7c3aed, #4f46e5)' }}>
              <Plus className="w-4 h-4" /> Ofrenda
            </button>
            <button onClick={() => setModal('egreso')}
              className="flex items-center gap-2 text-white px-4 py-2.5 rounded-2xl font-bold shadow-lg hover:scale-105 transition-transform text-sm"
              style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}>
              <Minus className="w-4 h-4" /> Egreso
            </button>
            <button onClick={() => setModal('reporte')}
              className="flex items-center gap-2 text-white px-4 py-2.5 rounded-2xl font-bold shadow-lg hover:scale-105 transition-transform text-sm"
              style={{ background: 'linear-gradient(135deg, #0ea5e9, #0284c7)' }}>
              <FileText className="w-4 h-4" /> Reporte
            </button>
          </div>
        </div>
      </div>

      {/* Balance cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border border-violet-100 p-4 text-center shadow-sm">
          <p className="text-xs font-semibold text-gray-400 mb-1">Ingresos</p>
          <p className="text-lg font-extrabold text-violet-700">{fmt(totalOfrendas)}</p>
        </div>
        <div className="bg-white rounded-2xl border border-red-100 p-4 text-center shadow-sm">
          <p className="text-xs font-semibold text-gray-400 mb-1">Egresos</p>
          <p className="text-lg font-extrabold text-red-500">{fmt(totalEgresos)}</p>
        </div>
        <div className={`rounded-2xl border p-4 text-center shadow-sm ${balance >= 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
          <p className="text-xs font-semibold text-gray-400 mb-1">Balance</p>
          <p className={`text-lg font-extrabold ${balance >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{fmt(balance)}</p>
        </div>
      </div>

      {alert && (
        <div className="px-4 py-3 rounded-2xl text-sm font-semibold text-green-800"
          style={{ background: 'linear-gradient(135deg, #d1fae5, #a7f3d0)' }}>
          ✅ {alert}
        </div>
      )}

      {/* Historial */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-teal-500 to-cyan-600 px-5 py-3 flex items-center justify-between gap-3">
          <h3 className="font-extrabold text-white">📋 Historial</h3>
          <select
            className="text-xs rounded-xl px-3 py-1.5 border-0 bg-white/20 text-white font-semibold focus:outline-none focus:ring-2 focus:ring-white/50"
            value={filterTeacher}
            onChange={e => setFilterTeacher(e.target.value)}
          >
            <option value="" className="text-gray-700">Todo</option>
            {teachers.map(t => <option key={t.id} value={t.id} className="text-gray-700">{t.name}</option>)}
          </select>
        </div>

        <div className="divide-y divide-gray-50">
          {history.length === 0 ? (
            <div className="text-center py-10">
              <div className="text-5xl mb-3 animate-float">📋</div>
              <p className="text-gray-400 font-medium">Sin registros aún</p>
              <p className="text-gray-300 text-sm mt-1">Usa los botones de arriba para registrar</p>
            </div>
          ) : (
            history.map(item => {
              const isOfrenda = item._type === 'ofrenda';
              const isEditing = editingId === item.id;
              const teacher = isOfrenda ? getTeacher(item.teacherId) : null;
              const group = isOfrenda && item.groupId ? getGroup(item.groupId) : null;

              return (
                <div key={`${item._type}-${item.id}`} className="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 transition-colors">
                  {/* Avatar / icon */}
                  {isOfrenda && teacher ? (
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-extrabold text-sm flex-shrink-0"
                      style={{ backgroundColor: teacher.color || '#6366f1' }}>
                      {teacher.name.charAt(0).toUpperCase()}
                    </div>
                  ) : (
                    <div className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 bg-red-100">
                      <span className="text-lg">💸</span>
                    </div>
                  )}

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      {isOfrenda ? (
                        <>
                          <span className="font-semibold text-gray-800 text-sm">{teacher?.name || '—'}</span>
                          {group && (
                            <span className="text-xs bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full font-medium">
                              {group.name}
                            </span>
                          )}
                          <span className="text-xs bg-violet-50 text-violet-500 px-2 py-0.5 rounded-full font-medium">Ofrenda</span>
                        </>
                      ) : (
                        <>
                          <span className="font-semibold text-gray-800 text-sm">{item.concept}</span>
                          <span className="text-xs bg-red-50 text-red-500 px-2 py-0.5 rounded-full font-medium">Egreso</span>
                        </>
                      )}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-gray-400">
                        {format(parseISO(item.date), "EEEE d 'de' MMMM yyyy", { locale: es })}
                      </span>
                      {item.notes && <span className="text-xs text-gray-400 italic truncate">· {item.notes}</span>}
                    </div>
                  </div>

                  {/* Amount / edit */}
                  {isEditing ? (
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <input autoFocus type="number" min="0" step="0.01"
                        className={`w-28 border-2 rounded-xl px-3 py-1.5 text-sm font-bold focus:outline-none text-right ${isOfrenda ? 'border-violet-400 text-violet-700' : 'border-red-400 text-red-600'}`}
                        value={editAmount}
                        onChange={e => setEditAmount(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') saveEdit(item); if (e.key === 'Escape') cancelEdit(); }}
                      />
                      <button onClick={() => saveEdit(item)} className={`p-1.5 text-white rounded-xl transition-colors ${isOfrenda ? 'bg-violet-600 hover:bg-violet-700' : 'bg-red-500 hover:bg-red-600'}`}>
                        <Check className="w-4 h-4" />
                      </button>
                      <button onClick={cancelEdit} className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <span className={`font-extrabold text-base ${isOfrenda ? 'text-violet-700' : 'text-red-500'}`}>
                        {isOfrenda ? '+' : '-'}{fmt(Number(item.amount))}
                      </span>
                      <button onClick={() => startEdit(item)} className="p-1.5 text-gray-300 hover:text-gray-500 hover:bg-gray-100 rounded-xl transition-colors">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDelete(item.id, item._type)} className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors">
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
          <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between">
            <span className="text-xs text-gray-500">{history.length} registro{history.length !== 1 ? 's' : ''}</span>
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

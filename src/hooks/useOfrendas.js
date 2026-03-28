import { useState, useCallback } from 'react';
import * as ofrendaService from '../services/ofrendaService';
import { startOfWeek, endOfWeek, startOfMonth, endOfMonth, parseISO, isWithinInterval } from 'date-fns';

export function useOfrendas() {
  const [ofrendas, setOfrendas] = useState(() => ofrendaService.getOfrendas());

  const addOfrenda = useCallback((ofrenda) => {
    setOfrendas(ofrendaService.saveOfrenda(ofrenda));
  }, []);

  const removeOfrenda = useCallback((id) => {
    setOfrendas(ofrendaService.deleteOfrenda(id));
  }, []);

  const editOfrenda = useCallback((updated) => {
    setOfrendas(ofrendaService.updateOfrenda(updated));
  }, []);

  function getTotalByTeacher(teacherId, desde, hasta) {
    return ofrendas
      .filter(o => {
        if (o.teacherId !== teacherId) return false;
        const date = parseISO(o.date);
        return isWithinInterval(date, { start: desde, end: hasta });
      })
      .reduce((sum, o) => sum + (Number(o.amount) || 0), 0);
  }

  function getWeeklyTotalByTeacher(teacherId, referenceDate = new Date()) {
    const start = startOfWeek(referenceDate, { weekStartsOn: 0 });
    const end = endOfWeek(referenceDate, { weekStartsOn: 0 });
    return getTotalByTeacher(teacherId, start, end);
  }

  function getMonthlyTotalByTeacher(teacherId, referenceDate = new Date()) {
    const start = startOfMonth(referenceDate);
    const end = endOfMonth(referenceDate);
    return getTotalByTeacher(teacherId, start, end);
  }

  function getWeeklyTotals(referenceDate = new Date()) {
    const start = startOfWeek(referenceDate, { weekStartsOn: 0 });
    const end = endOfWeek(referenceDate, { weekStartsOn: 0 });
    return ofrendas.filter(o => {
      const date = parseISO(o.date);
      return isWithinInterval(date, { start, end });
    });
  }

  function getMonthlyTotals(referenceDate = new Date()) {
    const start = startOfMonth(referenceDate);
    const end = endOfMonth(referenceDate);
    return ofrendas.filter(o => {
      const date = parseISO(o.date);
      return isWithinInterval(date, { start, end });
    });
  }

  return {
    ofrendas,
    addOfrenda,
    removeOfrenda,
    editOfrenda,
    getWeeklyTotalByTeacher,
    getMonthlyTotalByTeacher,
    getWeeklyTotals,
    getMonthlyTotals,
  };
}

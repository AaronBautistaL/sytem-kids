import { useState, useCallback } from 'react';
import * as egresoService from '../services/egresoService';

export function useEgresos() {
  const [egresos, setEgresos] = useState(() => egresoService.getEgresos());

  const addEgreso = useCallback((egreso) => {
    setEgresos(egresoService.saveEgreso(egreso));
  }, []);

  const editEgreso = useCallback((updated) => {
    setEgresos(egresoService.updateEgreso(updated));
  }, []);

  const removeEgreso = useCallback((id) => {
    setEgresos(egresoService.deleteEgreso(id));
  }, []);

  return { egresos, addEgreso, editEgreso, removeEgreso };
}

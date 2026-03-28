import { useState, useCallback } from 'react';
import * as teacherService from '../services/teacherService';

export function useTeachers() {
  const [teachers, setTeachers] = useState(() => teacherService.getTeachers());

  const addTeacher = useCallback((teacher) => {
    setTeachers(teacherService.saveTeacher(teacher));
  }, []);

  const updateTeacher = useCallback((teacher) => {
    setTeachers(teacherService.saveTeacher(teacher));
  }, []);

  const removeTeacher = useCallback((id) => {
    setTeachers(teacherService.deleteTeacher(id));
  }, []);

  const refresh = useCallback(() => {
    setTeachers(teacherService.getTeachers());
  }, []);

  return { teachers, addTeacher, updateTeacher, removeTeacher, refresh };
}

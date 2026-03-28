import { useState, useCallback } from 'react';
import * as groupService from '../services/groupService';

export function useGroups() {
  const [groups, setGroups] = useState(() => groupService.getGroups());

  const addGroup = useCallback((group) => {
    setGroups(groupService.saveGroup(group));
  }, []);

  const updateGroup = useCallback((group) => {
    setGroups(groupService.updateGroup(group));
  }, []);

  const removeGroup = useCallback((id) => {
    setGroups(groupService.deleteGroup(id));
  }, []);

  const refresh = useCallback(() => {
    setGroups(groupService.getGroups());
  }, []);

  return { groups, addGroup, updateGroup, removeGroup, refresh };
}

import { useState, useCallback } from 'react';
import * as topicService from '../services/topicService';

export function useTopics() {
  const [topics, setTopics] = useState(() => topicService.getWeeklyTopics());

  const saveWeeklyTopic = useCallback(({ weekDate, topic, groupIds }) => {
    const entry = topicService.saveWeeklyTopic({ weekDate, topic, groupIds });
    setTopics(topicService.getWeeklyTopics());
    return entry;
  }, []);

  const deleteWeeklyTopic = useCallback((weekDate) => {
    topicService.deleteWeeklyTopic(weekDate);
    setTopics(topicService.getWeeklyTopics());
  }, []);

  function getTopicForWeek(weekDate) {
    return topics.find(t => t.weekDate === weekDate) || null;
  }

  return { topics, saveWeeklyTopic, deleteWeeklyTopic, getTopicForWeek };
}

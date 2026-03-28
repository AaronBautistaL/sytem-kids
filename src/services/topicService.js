import { getItem, setItem } from './storage';

const KEY = 'weekly_topics';

// Each entry: { id, weekDate (YYYY-MM-DD sunday), topic, groupIds[] }
export function getWeeklyTopics() {
  return getItem(KEY, []);
}

export function getTopicForWeek(weekDate) {
  return getWeeklyTopics().find(t => t.weekDate === weekDate) || null;
}

export function saveWeeklyTopic({ weekDate, topic, groupIds }) {
  const topics = getWeeklyTopics();
  const idx = topics.findIndex(t => t.weekDate === weekDate);
  const entry = { id: idx >= 0 ? topics[idx].id : crypto.randomUUID(), weekDate, topic, groupIds };
  if (idx >= 0) {
    topics[idx] = entry;
  } else {
    topics.push(entry);
  }
  setItem(KEY, topics);
  return entry;
}

export function deleteWeeklyTopic(weekDate) {
  const topics = getWeeklyTopics().filter(t => t.weekDate !== weekDate);
  setItem(KEY, topics);
}

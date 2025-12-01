import { Course, SavedCourse } from "../types";
const STORAGE_KEY = 'cursoapp_history_v1';
export const getHistory = (): SavedCourse[] => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; } };
export const saveCourseToHistory = (course: Course, topic: string): SavedCourse => {
  const history = getHistory();
  const exist = history.findIndex(h => h.course.title === course.title);
  if (exist !== -1) return history[exist];
  const newEntry = { id: crypto.randomUUID(), timestamp: Date.now(), originalTopic: topic, course };
  localStorage.setItem(STORAGE_KEY, JSON.stringify([newEntry, ...history].slice(0, 20)));
  return newEntry;
};
export const deleteFromHistory = (id: string) => { const u = getHistory().filter(i => i.id !== id); localStorage.setItem(STORAGE_KEY, JSON.stringify(u)); return u; };
export const clearHistory = () => localStorage.removeItem(STORAGE_KEY);
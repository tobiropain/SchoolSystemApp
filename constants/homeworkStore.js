
import AsyncStorage from '@react-native-async-storage/async-storage';

let listeners = [];

async function loadHomeworkList() {
  try {
    const json = await AsyncStorage.getItem('homeworkList');
    return json ? JSON.parse(json) : [];
  } catch (e) {
    return [];
  }
}

async function saveHomeworkList(list) {
  await AsyncStorage.setItem('homeworkList', JSON.stringify(list));
}

async function getNextId() {
  let id = parseInt(await AsyncStorage.getItem('homeworkIdCounter') || '4', 10);
  await AsyncStorage.setItem('homeworkIdCounter', String(id + 1));
  return 'hw' + id;
}

export async function getHomework() {
  return await loadHomeworkList();
}

export async function getHomeworkByClass(className) {
  const list = await loadHomeworkList();
  return list.filter((hw) => hw.class === className);
}

export async function addHomework(hw) {
  const list = await loadHomeworkList();
  const id = await getNextId();
  const newHw = { ...hw, id, submissions: hw.submissions || [] };
  const updated = [...list, newHw];
  await saveHomeworkList(updated);
  listeners.forEach((fn) => fn());
}

export async function updateHomework(id, updates) {
  const list = await loadHomeworkList();
  const updated = list.map((hw) =>
    hw.id === id ? { ...hw, ...updates } : hw
  );
  await saveHomeworkList(updated);
  listeners.forEach((fn) => fn());
}

export async function deleteHomework(id) {
  const list = await loadHomeworkList();
  const updated = list.filter((hw) => hw.id !== id);
  await saveHomeworkList(updated);
  listeners.forEach((fn) => fn());
}

export async function addSubmission(hwId, submission) {
  const list = await loadHomeworkList();
  const updated = list.map((hw) =>
    hw.id === hwId ? { ...hw, submissions: [...(hw.submissions || []), submission] } : hw
  );
  await saveHomeworkList(updated);
  listeners.forEach((fn) => fn());
}

export function subscribe(fn) {
  listeners.push(fn);
  return () => {
    listeners = listeners.filter((l) => l !== fn);
  };
}
// File removed

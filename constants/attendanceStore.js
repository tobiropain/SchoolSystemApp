
import AsyncStorage from '@react-native-async-storage/async-storage';

let listeners = [];

async function loadRecords() {
  try {
    const json = await AsyncStorage.getItem('attendanceRecords');
    return json ? JSON.parse(json) : [];
  } catch (e) {
    return [];
  }
}

async function saveRecords(records) {
  await AsyncStorage.setItem('attendanceRecords', JSON.stringify(records));
}

export async function saveAttendance(date, className, attendanceMap) {
  let records = await loadRecords();
  records = records.filter(
    (r) => !(r.date === date && r.className === className)
  );
  records.push({ date, className, attendance: { ...attendanceMap } });
  await saveRecords(records);
  listeners.forEach((fn) => fn());
}

export async function getAttendanceByStudent(email) {
  const records = await loadRecords();
  const result = [];
  for (const record of records) {
    const status = record.attendance[email];
    if (status) {
      result.push({
        date: record.date,
        className: record.className,
        status,
      });
    }
  }
  return result;
}

export async function getAttendanceRecords() {
  return await loadRecords();
}

export function subscribe(fn) {
  listeners.push(fn);
  return () => {
    listeners = listeners.filter((l) => l !== fn);
  };
}
// File removed

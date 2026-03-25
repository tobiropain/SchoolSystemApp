// Get homework for a specific class
export async function getHomeworkByClass(classId) {
  const all = await loadHomework();
  if (!all) return [];
  return all.filter(hw => hw.classId === classId);
}
import AsyncStorage from '@react-native-async-storage/async-storage';

// Generic save function
export async function saveData(key, value) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

// Generic load function
export async function loadData(key) {
  const json = await AsyncStorage.getItem(key);
  return json ? JSON.parse(json) : null;
}

// Generic remove function
export async function removeData(key) {
  await AsyncStorage.removeItem(key);
}

// Example usage for accounts, homework, attendance
export const ACCOUNTS_KEY = 'accounts';
export const HOMEWORK_KEY = 'homework';
export const ATTENDANCE_KEY = 'attendance';

// Save accounts
export async function saveAccounts(accounts) {
  return saveData(ACCOUNTS_KEY, accounts);
}

// Load accounts
export async function loadAccounts() {
  return loadData(ACCOUNTS_KEY);
}

// Save homework
export async function saveHomework(homework) {
  return saveData(HOMEWORK_KEY, homework);
}

// Load homework
export async function loadHomework() {
  return loadData(HOMEWORK_KEY);
}

// Save attendance by date and class
export async function saveAttendance(date, classId, attendanceMap) {
  // Load all attendance records
  const all = (await loadData(ATTENDANCE_KEY)) || {};
  if (!all[date]) all[date] = {};
  all[date][classId] = attendanceMap;
  await saveData(ATTENDANCE_KEY, all);
}

// Load all attendance records
export async function loadAttendance() {
  return loadData(ATTENDANCE_KEY);
}

// Load attendance for a specific student (utility)
export async function loadStudentAttendance(email) {
  const all = (await loadData(ATTENDANCE_KEY)) || {};
  const records = [];
  for (const [date, classes] of Object.entries(all)) {
    for (const [classId, attMap] of Object.entries(classes)) {
      if (attMap[email]) {
        records.push({ date, classId, status: attMap[email] });
      }
    }
  }
  return records;
}

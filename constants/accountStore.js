
import AsyncStorage from '@react-native-async-storage/async-storage';
// Load from AsyncStorage on startup
(async () => {
  try {
    const studentsJson = await AsyncStorage.getItem('students');
    if (studentsJson) accountStore.students = JSON.parse(studentsJson);
    const currentStudentJson = await AsyncStorage.getItem('currentStudent');
    if (currentStudentJson) accountStore.currentStudent = JSON.parse(currentStudentJson);
  } catch (e) {
    // ignore errors
  }
})();

async function saveStudents() {
  await AsyncStorage.setItem('students', JSON.stringify(accountStore.students));
}

async function saveCurrentStudent() {
  await AsyncStorage.setItem('currentStudent', JSON.stringify(accountStore.currentStudent));
}



const accountStore = {
  students: [],
  currentStudent: null,
  listeners: [],
};



export function addStudent(student) {
  accountStore.students.push(student);
  saveStudents();
  accountStore.listeners.forEach((fn) => fn());
}

export function getStudents() {
  return accountStore.students;
}

export function findStudentByEmail(email) {
  return accountStore.students.find((s) => s.email === email);
}
export function setCurrentStudent(student) {
  accountStore.currentStudent = student;
  saveCurrentStudent();
  accountStore.listeners.forEach((fn) => fn());
}

export function getCurrentStudent() {
  return accountStore.currentStudent;
}

export function subscribe(fn) {
  accountStore.listeners.push(fn);
  return () => {
    accountStore.listeners = accountStore.listeners.filter((l) => l !== fn);
  };
}
// File removed

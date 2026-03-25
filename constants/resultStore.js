// Get results by class and term
export async function getResultsByClassAndTerm(classId, term) {
  const results = await loadResults();
  if (!results) return [];
  return results.filter(r => r.classId === classId && r.term === term);
}
import { loadData, saveData } from './storage';

const RESULTS_KEY = 'results';

// Save all results
export async function saveResults(results) {
  return saveData(RESULTS_KEY, results);
}

// Load all results
export async function loadResults() {
  return loadData(RESULTS_KEY);
}

// Get results by studentId
export async function getResultsByStudent(studentId) {
  const results = await loadResults();
  if (!results) return [];
  return results.filter(r => r.studentId === studentId);
}

// Add a new result
export async function addResult(result) {
  let results = await loadResults();
  if (!results) results = [];
  results.push(result);
  await saveResults(results);
}

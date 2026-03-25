// Helper to get a unique student key
function getStudentKey(student, idx) {
  return student.id || student.email || student.rollNo || `student-${idx}`;
}
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, TextInput, Alert, ImageBackground, Animated } from 'react-native';
import { loadAccounts } from '../constants/storage';
import { saveResults, loadResults } from '../constants/resultStore';

const terms = ['Term 1', 'Term 2'];
const classes = ['FTSDM15', 'FTSDM16', 'FTSDM17'];

export default function TeacherResult() {
  const [selectedTerm, setSelectedTerm] = useState(terms[0]);
  const [selectedClass, setSelectedClass] = useState(classes[0]);
  const [marks, setMarks] = useState({});
  const [students, setStudents] = useState([]);
  const titleAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    async function fetchStudents() {
      const accs = await loadAccounts();
      // Show all students for the class, even if missing id
      setStudents((accs || []).filter(a => a && a.studentClass === selectedClass));
    }
    fetchStudents();
  }, [selectedClass]);

  useEffect(() => {
    Animated.timing(titleAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  const handleMarkChange = (studentKey, value) => {
    setMarks({ ...marks, [studentKey]: value });
  };

  const handleSaveMarks = async () => {
    try {
      let results = await loadResults();
      if (!results) results = [];
      students.forEach((student, idx) => {
        const studentKey = getStudentKey(student, idx);
        const resultIdx = results.findIndex(r => r.studentId === studentKey && r.classId === selectedClass && r.term === selectedTerm);
        const newResult = {
          id: `${studentKey}_${selectedClass}_${selectedTerm}`,
          studentId: studentKey,
          classId: selectedClass,
          term: selectedTerm,
          marks: marks[studentKey] || '',
        };
        if (resultIdx !== -1) {
          results[resultIdx] = newResult;
        } else {
          results.push(newResult);
        }
      });
      await saveResults(results);
      Alert.alert('Saved', 'Marks saved for all students.');
    } catch (e) {
      Alert.alert('Error', 'Failed to save marks.');
    }
  };

    return (
      <ImageBackground source={require('../assets/ResultTeacherBackGround.png')} style={styles.bg} resizeMode="cover">
        <Animated.Text
          style={[
            styles.title,
            {
              opacity: titleAnim,
              transform: [
                {
                  translateY: titleAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [-30, 0],
                  }),
                },
              ],
            },
          ]}
        >
          Teacher Result
        </Animated.Text>
        <View style={styles.card}>
        <View style={styles.termRow}>
          {classes.map(cls => (
            <TouchableOpacity
              key={cls}
              style={[styles.termBtn, selectedClass === cls && styles.termBtnActive]}
              onPress={() => setSelectedClass(cls)}
            >
              <Text style={selectedClass === cls ? styles.termTextActive : styles.termText}>{cls}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.termRow}>
          {terms.map(term => (
            <TouchableOpacity
              key={term}
              style={[styles.termBtn, selectedTerm === term && styles.termBtnActive]}
              onPress={() => setSelectedTerm(term)}
            >
              <Text style={selectedTerm === term ? styles.termTextActive : styles.termText}>{term}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.historyTitle}>Enter Student Marks</Text>
        <ScrollView style={styles.historyList}>
          {students.length === 0 ? (
            <Text key="no-students" style={{ color: '#888', textAlign: 'center', marginTop: 20 }}>No students found for this class.</Text>
          ) : (
            students.map((student, idx) => {
              const studentKey = getStudentKey(student, idx);
              const displayName = student.fullName || student.userName || student.email || student.id || '?';
              return (
                <View key={studentKey} style={styles.historyItem}>
                  <View style={styles.avatarCircle}>
                    <Text style={styles.avatarLetter}>{displayName.charAt(0).toUpperCase()}</Text>
                  </View>
                  <Text style={styles.studentNameBig}>{displayName}</Text>
                  <TextInput
                    style={styles.input}
                    value={marks[studentKey] || ''}
                    onChangeText={v => handleMarkChange(studentKey, v)}
                    keyboardType="numeric"
                    placeholder="Marks"
                  />
                </View>
              );
            })
          )}
        </ScrollView>
        <TouchableOpacity style={styles.saveBtn} onPress={handleSaveMarks}>
          <Text style={styles.saveBtnText}>Save Marks</Text>
        </TouchableOpacity>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  title: { color: '#007bff', fontSize: 24, fontWeight: '700', marginTop: 32, marginBottom: 12, alignSelf: 'center' },
  card: {
    flex: 1,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  termRow: {
    flexDirection: 'row',
    backgroundColor: '#f0f0f0',
    borderRadius: 10,
    padding: 4,
    marginBottom: 10,
    justifyContent: 'space-between',
  },
  termBtn: {
    flex: 1,
    marginHorizontal: 2,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#e0e0e0',
    alignItems: 'center',
  },
  termBtnActive: {
    backgroundColor: '#007bff',
  },
  termText: { fontSize: 14, fontWeight: '600', color: '#888' },
  termTextActive: { fontSize: 14, fontWeight: '700', color: '#fff' },
  historyTitle: { fontWeight: 'bold', fontSize: 16, marginTop: 10, marginBottom: 8 },
  historyList: { maxHeight: 180 },
  historyItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  input: {
    width: 60,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 4,
    textAlign: 'center',
    marginLeft: 8,
    backgroundColor: '#f9f9f9',
  },
  studentNameBig: {
    flex: 2,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#222',
    marginLeft: 10,
    textTransform: 'uppercase',
  },
  avatarCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#007bff33',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  avatarLetter: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007bff',
  },
  saveBtn: {
    marginTop: 16,
    backgroundColor: '#007bff',
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

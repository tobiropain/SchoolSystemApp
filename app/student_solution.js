import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function StudentSolution() {
  const [studentClass, setStudentClass] = useState('');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [myAnswer, setMyAnswer] = useState('');
  const [sent, setSent] = useState(false);

  useEffect(() => {
    async function fetchData() {
      // Get student class from currentStudent
      const raw = await AsyncStorage.getItem('currentStudent');
      let stuClass = '';
      if (raw) {
        try {
          const stu = JSON.parse(raw);
          stuClass = stu.studentClass || '';
        } catch {}
      }
      setStudentClass(stuClass);
      // Get question for this class
      const qRaw = await AsyncStorage.getItem('solutionQuestions');
      let qObj = {};
      if (qRaw) { try { qObj = JSON.parse(qRaw); } catch {} }
      setQuestion(qObj[stuClass] || '');
      // Get answer for this class
      const aRaw = await AsyncStorage.getItem('solutionAnswers');
      let aObj = {};
      if (aRaw) { try { aObj = JSON.parse(aRaw); } catch {} }
      setMyAnswer((aObj[stuClass] && aObj[stuClass][0]) || '');
    }
    fetchData();
  }, []);

  const handleSend = async () => {
    if (!answer.trim()) {
      Alert.alert('Error', 'Please enter your answer.');
      return;
    }
    // Save answer for this class
    const aRaw = await AsyncStorage.getItem('solutionAnswers');
    let aObj = {};
    if (aRaw) { try { aObj = JSON.parse(aRaw); } catch {} }
    aObj[studentClass] = [answer];
    await AsyncStorage.setItem('solutionAnswers', JSON.stringify(aObj));
    setMyAnswer(answer);
    setAnswer('');
    setSent(true);
    Alert.alert('Sent', 'Your answer has been sent to the teacher.');
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.backBtn} onPress={() => {
        if (typeof window !== 'undefined' && window.history) {
          window.history.back();
        } else {
          // fallback for React Native navigation
          if (typeof require !== 'undefined') {
            try {
              const { router } = require('expo-router');
              router.back();
            } catch {}
          }
        }
      }}>
        <Text style={styles.backText}>← Back</Text>
      </TouchableOpacity>
      <Text style={styles.title}>Solution For Student</Text>
      {question ? (
        <View style={styles.section}>
          <Text style={styles.label}>Question from Teacher:</Text>
          <Text style={styles.question}>{question}</Text>
        </View>
      ) : (
        <Text style={styles.label}>No question from teacher yet.</Text>
      )}
      {myAnswer ? (
        <View style={styles.section}>
          <Text style={styles.label}>Your Answer:</Text>
          <Text style={styles.answer}>{myAnswer}</Text>
        </View>
      ) : null}
      <TextInput
        style={styles.input}
        placeholder="Enter your answer"
        value={answer}
        onChangeText={setAnswer}
      />
      <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
        <Text style={styles.sendText}>Send</Text>
      </TouchableOpacity>
      {sent && <Text style={styles.sentMsg}>Answer sent!</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: '#fff' },
  backBtn: { marginTop: 10, marginBottom: 10, alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 10 },
  backText: { color: '#0C46C4', fontWeight: '700', fontSize: 16 },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 20 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 12 },
  sendBtn: { backgroundColor: '#0C46C4', borderRadius: 8, padding: 14, alignItems: 'center', marginBottom: 20 },
  sendText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  section: { marginTop: 20 },
  label: { fontWeight: '700', color: '#333', marginBottom: 4 },
  question: { fontSize: 16, color: '#0C46C4', marginBottom: 8 },
  answer: { fontSize: 16, color: '#27AE60' },
  sentMsg: { color: '#27AE60', fontWeight: '700', marginTop: 10 },
});

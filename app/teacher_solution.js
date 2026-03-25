import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function TeacherSolution() {
  const [classes, setClasses] = useState([]);
  const [questions, setQuestions] = useState({}); // { classId: question }
  const [answers, setAnswers] = useState({}); // { classId: [answers] }
  const [input, setInput] = useState({}); // { classId: inputText }

  useEffect(() => {
    async function fetchClasses() {
      const accsRaw = await AsyncStorage.getItem('accounts');
      let accs = [];
      if (accsRaw) {
        try { accs = JSON.parse(accsRaw); } catch {}
      }
      const classSet = new Set((accs || []).map(a => a.studentClass).filter(Boolean));
      setClasses(Array.from(classSet));
      // Load questions for each class
      const qRaw = await AsyncStorage.getItem('solutionQuestions');
      let qObj = {};
      if (qRaw) { try { qObj = JSON.parse(qRaw); } catch {} }
      setQuestions(qObj);
      // Load answers for each class
      const aRaw = await AsyncStorage.getItem('solutionAnswers');
      let aObj = {};
      if (aRaw) { try { aObj = JSON.parse(aRaw); } catch {} }
      setAnswers(aObj);
    }
    fetchClasses();
  }, []);

  const handleSend = async (classId) => {
    if (!input[classId] || !input[classId].trim()) {
      Alert.alert('Error', 'Please enter a question.');
      return;
    }
    const newQuestions = { ...questions, [classId]: input[classId] };
    setQuestions(newQuestions);
    await AsyncStorage.setItem('solutionQuestions', JSON.stringify(newQuestions));
    setInput({ ...input, [classId]: '' });
    Alert.alert('Sent', `Question sent to ${classId}`);
  };

  return (
    <ScrollView style={styles.container}>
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
      <Text style={styles.title}>Send Solution Question to Class</Text>
      {classes.length === 0 && <Text>No classes found.</Text>}
      {classes.map(cls => (
        <View key={cls} style={styles.classCard}>
          <Text style={styles.classLabel}>{cls}</Text>
          <TextInput
            style={styles.input}
            placeholder={`Enter question for ${cls}`}
            value={input[cls] || ''}
            onChangeText={t => setInput({ ...input, [cls]: t })}
          />
          <TouchableOpacity style={styles.sendBtn} onPress={() => handleSend(cls)}>
            <Text style={styles.sendText}>Send</Text>
          </TouchableOpacity>
          {questions[cls] && (
            <View style={styles.section}>
              <Text style={styles.label}>Last Question:</Text>
              <Text style={styles.question}>{questions[cls]}</Text>
            </View>
          )}
          {answers[cls] && answers[cls].length > 0 && (
            <View style={styles.section}>
              <Text style={styles.label}>Student Answers:</Text>
              {answers[cls].map((ans, idx) => (
                <Text key={idx} style={styles.answer}>{ans}</Text>
              ))}
            </View>
          )}
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 16 },
  backBtn: { marginTop: 10, marginBottom: 10, alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 10 },
  backText: { color: '#0C46C4', fontWeight: '700', fontSize: 16 },
  title: { fontSize: 20, fontWeight: '700', marginTop: 20, marginBottom: 20 },
  classCard: { marginBottom: 28, padding: 16, backgroundColor: '#f8f9fa', borderRadius: 12 },
  classLabel: { fontWeight: '700', fontSize: 16, marginBottom: 8 },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 12, marginBottom: 12 },
  sendBtn: { backgroundColor: '#0C46C4', borderRadius: 8, padding: 12, alignItems: 'center', marginBottom: 10 },
  sendText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  section: { marginTop: 10 },
  label: { fontWeight: '700', color: '#333', marginBottom: 4 },
  question: { fontSize: 15, color: '#0C46C4', marginBottom: 8 },
  answer: { fontSize: 15, color: '#27AE60', marginBottom: 4 },
});

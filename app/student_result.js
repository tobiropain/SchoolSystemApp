import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { getResultsByStudent } from '../constants/resultStore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';

const terms = ['Term 1', 'Term 2'];

export default function StudentResult({ student }) {
  const router = useRouter();
  const [studentState, setStudentState] = useState(student || null);
  const [studentResults, setStudentResults] = useState([]);

  useEffect(() => {
    async function fetchStudentAndResults() {
      let s = student;
      if (!s) {
        const json = await AsyncStorage.getItem('currentStudent');
        if (json) s = JSON.parse(json);
      }
      setStudentState(s);
      if (s) {
        const allResults = await getResultsByStudent(s.id || s.email || s.rollNo || 'student');
        setStudentResults(allResults);
      }
    }
    fetchStudentAndResults();
  }, [student]);

  return (
    <View style={{
      flex: 1,
      backgroundColor: '#ffffff',
      padding: 20,
      marginTop: 30,
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 12 }}>
        <TouchableOpacity onPress={() => router.replace('student_dashboard')} style={{ marginRight: 10, padding: 4 }}>
          <Text style={{ fontSize: 22, color: '#007bff', fontWeight: 'bold' }}>{'←'}</Text>
        </TouchableOpacity>
        <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#222' }}>Your Marks</Text>
      </View>
      <View style={{ borderTopWidth: 1, borderColor: '#0099c4', marginBottom: 16 }} />
      {terms.map(term => {
        const result = studentResults.find(r => r.term === term);
        return (
          <View key={term} style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingVertical: 10,
            borderBottomWidth: 1,
            borderColor: '#1a5a9a',
          }}>
            <Text style={{ fontSize: 17, color: '#333', fontWeight: '600' }}>{term}</Text>
            <Text style={{ fontSize: 17, color: result ? '#27AE60' : '#207191', fontWeight: '600' }}>
              {result ? result.marks : 'No marks yet'}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

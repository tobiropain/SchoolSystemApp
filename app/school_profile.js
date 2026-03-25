
import React, { useState, useEffect } from "react";
import { Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { router } from "expo-router";

export default function SchoolProfile() {
  const [student, setStudent] = useState(null);

  useEffect(() => {
    async function fetchStudent() {
      try {
        const raw = await import('@react-native-async-storage/async-storage');
        const AsyncStorage = raw.default || raw;
        const stuRaw = await AsyncStorage.getItem('currentStudent');
        if (stuRaw) {
          try { setStudent(JSON.parse(stuRaw)); } catch {}
        }
      } catch {}
    }
    fetchStudent();
  }, []);

  return (
    <View style={styles.professionalBackground}>
      <ScrollView contentContainerStyle={styles.professionalScroll} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.professionalTitle}>My Profile</Text>
        {!student ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>No student profile found.</Text>
          </View>
        ) : (
          <View style={styles.professionalCard}>
            <View style={styles.professionalHeader}>
              {student.photo ? (
                <Image source={{ uri: student.photo }} style={styles.professionalPhoto} />
              ) : (
                <View style={styles.professionalPhotoPlaceholder}>
                  <Text style={styles.professionalInitial}>{student.fullName?.charAt(0) || '?'}</Text>
                </View>
              )}
              <View style={{ flex: 1 }}>
                <Text style={styles.professionalName}>{student.fullName}</Text>
                <Text style={styles.professionalSub}>ID: {student.classID}</Text>
                <Text style={styles.professionalSub}>Class: {student.studentClass}</Text>
                <Text style={styles.professionalSub}>Phone: {student.phone}</Text>
                <Text style={styles.professionalSub}>Address: {student.address}</Text>
              </View>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  professionalBackground: {
    flex: 1,
    backgroundColor: '#f7f9fa',
  },
  professionalScroll: {
    flexGrow: 1,
    padding: 24,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  backBtn: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderRadius: 8,
    backgroundColor: '#e3e8ee',
    marginRight: 8,
  },
  backText: {
    fontSize: 16,
    color: '#222',
    fontWeight: '600',
  },
  professionalTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#222',
    marginBottom: 24,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  emptyCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#888',
  },
  professionalCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 24,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 16,
    elevation: 5,
  },
  professionalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    marginBottom: 6,
  },
  professionalPhoto: {
    width: 64,
    height: 64,
    borderRadius: 32,
    marginRight: 12,
    backgroundColor: '#e3e8ee',
  },
  professionalPhotoPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#27AE60',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  professionalInitial: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '800',
  },
  professionalName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#222',
    marginBottom: 2,
  },
  professionalSub: {
    fontSize: 15,
    color: '#666',
    marginTop: 2,
  },
});

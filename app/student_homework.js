
import React, { useState, useEffect } from "react";
import * as FileSystem from 'expo-file-system';
import {
  Alert,
  ImageBackground,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";
import * as DocumentPicker from "expo-document-picker";

import { loadHomework } from '../constants/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

const subjects = ["All", "ReactNative", "HTML", "CSS", "JavaScript", "C#"];


export default function StudentHomework() {
  const [student, setStudent] = useState(null);
  const [filter, setFilter] = useState("All");
  const [homeworkList, setHomeworkList] = useState([]);
  const studentClass = student?.studentClass || "FTSDM16";
  const studentEmail = student?.email || "";

  useEffect(() => {
    async function fetchStudentAndHomework() {
      const raw = await AsyncStorage.getItem('currentStudent');
      let stu = null;
      if (raw) stu = JSON.parse(raw);
      if (stu) {
        setStudent(stu);
        const allHomework = await loadHomework();
        // Filter homework for this student's class
        const classHomework = (allHomework || []).filter(hw => hw.classId === (stu.studentClass || "FTSDM16"));
        setHomeworkList(classHomework);
      }
    }
    fetchStudentAndHomework();
  }, []);

  const filtered = filter === "All" ? homeworkList : homeworkList.filter((hw) => hw.subject === filter);

  const handleSubmitFile = async (hwId) => {
    const result = await DocumentPicker.getDocumentAsync({ type: "*/*" });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      const picked = result.assets[0];
      // Load all homework from AsyncStorage
      let allHomework = await AsyncStorage.getItem('homework');
      allHomework = allHomework ? JSON.parse(allHomework) : [];
      // Find the homework to update
      const idx = allHomework.findIndex(hw => hw.id === hwId);
      if (idx !== -1) {
        const submission = {
          studentEmail,
          studentName: student?.fullName || "Student",
          fileName: picked.name,
          fileUri: picked.uri,
          fileSize: picked.size,
          submittedAt: new Date().toLocaleString(),
        };
        allHomework[idx].submissions = [...(allHomework[idx].submissions || []), submission];
        await AsyncStorage.setItem('homework', JSON.stringify(allHomework));
        // Refresh local state
        setHomeworkList(allHomework.filter(hw => hw.classId === studentClass));
        Alert.alert("Submitted", `File \"${picked.name}\" has been submitted.`);
      } else {
        Alert.alert("Error", "Homework not found.");
      }
    }
  };

  const hasSubmitted = (hw) => {
    return hw.submissions && hw.submissions.some((s) => s.studentEmail === studentEmail);
  };

  return (
    <ImageBackground
      source={require("../assets/home/DefaultScreen.png")}
      resizeMode="cover"
      style={styles.bg}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.back}>←</Text>
        </TouchableOpacity>
        <Image
          source={require("../assets/Teacherlogin/Homework.png")}
          style={styles.headerIcon}
        />
        <Text style={styles.headerTitle}>Homework</Text>
        <View style={{ flex: 1 }} />
      </View>

      <View style={styles.card}>
        {/* Subject Filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll}>
          <View style={styles.filterRow}>
            {subjects.map((sub) => (
              <TouchableOpacity
                key={sub}
                style={[styles.filterBtn, filter === sub && styles.filterBtnActive]}
                onPress={() => setFilter(sub)}
              >
                <Text style={[styles.filterText, filter === sub && styles.filterTextActive]}>
                  {sub}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        {/* Homework List */}
        <ScrollView showsVerticalScrollIndicator={false}>
          {filtered.length === 0 ? (
            <Text style={styles.empty}>No homework assigned yet.</Text>
          ) : (
            filtered.map((hw, i) => (
              <View key={hw.id || i} style={styles.hwCard}>
                <View style={styles.hwHeader}>
                  <Text style={styles.hwSubject}>{hw.subject}</Text>
                  <Text style={styles.hwDate}>Posted: {hw.date}</Text>
                </View>
                <Text style={styles.hwTitle}>{hw.title}</Text>
                <Text style={styles.hwDesc}>{hw.description}</Text>
                <Text style={styles.hwDue}>🔴 Deadline: {hw.dueDate}</Text>
                {hw.file && (
                  <Text style={styles.hwFile}>📎 Attached: {hw.file.name}</Text>
                )}
                <View style={styles.submitRow}>
                  {hasSubmitted(hw) ? (
                    <View style={{alignItems: 'center'}}>
                      <Text style={styles.submittedText}>✅ Submitted</Text>
                      {/* Show download button for student's own submission */}
                      {hw.submissions && hw.submissions.filter(s => s.studentEmail === studentEmail).map((sub, idx) => (
                        <TouchableOpacity
                          key={sub.fileUri + idx}
                          style={{ marginTop: 8, backgroundColor: '#e8f0fe', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 }}
                          onPress={async () => {
                            try {
                              // Download file to device's download directory
                              const fileUri = sub.fileUri;
                              const fileName = sub.fileName || 'file';
                              const downloadDir = FileSystem.documentDirectory || FileSystem.cacheDirectory;
                              const destUri = downloadDir + fileName;
                              await FileSystem.copyAsync({ from: fileUri, to: destUri });
                              Alert.alert('Downloaded', `File saved to: ${destUri}`);
                            } catch (e) {
                              Alert.alert('Error', 'Unable to download file: ' + (e.message || e));
                            }
                          }}
                        >
                          <Text style={{ color: '#0C46C4', fontWeight: '600', fontSize: 14 }}>⬇️ Download Submitted File</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  ) : (
                    <TouchableOpacity style={styles.submitFileBtn} onPress={() => handleSubmitFile(hw.id)}>
                      <Text style={styles.submitFileBtnText}>📤 Upload & Submit</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))
          )}
        </ScrollView>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 16,
    gap: 10,
  },
  back: { color: "#fff", fontSize: 22, fontWeight: "700" },
  headerIcon: { width: 24, height: 24, tintColor: "#fff" },
  headerTitle: { color: "#fff", fontSize: 20, fontWeight: "700" },
  card: {
    flex: 1,
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  filterScroll: { marginBottom: 16, maxHeight: 40 },
  filterRow: { flexDirection: "row", gap: 8 },
  filterBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
  },
  filterBtnActive: { backgroundColor: "#0C46C4" },
  filterText: { fontSize: 13, fontWeight: "600", color: "#888" },
  filterTextActive: { color: "#fff" },
  empty: { fontSize: 15, color: "#aaa", textAlign: "center", marginTop: 40 },
  hwCard: {
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
  },
  hwHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 6 },
  hwSubject: { fontSize: 12, fontWeight: "700", color: "#0C46C4", backgroundColor: "#e8f0fe", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, overflow: "hidden" },
  hwDate: { fontSize: 11, color: "#888" },
  hwTitle: { fontSize: 15, fontWeight: "700", color: "#333", marginBottom: 4 },
  hwDesc: { fontSize: 13, color: "#666", lineHeight: 18 },
  dueRow: { marginTop: 8 },
  hwDue: { fontSize: 13, color: "#E74C3C", fontWeight: "700", marginTop: 8 },
  hwFile: { fontSize: 12, color: "#0C46C4", marginTop: 4 },
  submitRow: { marginTop: 10 },
  submitFileBtn: {
    backgroundColor: "#0C46C4",
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
  },
  submitFileBtnText: { color: "#fff", fontSize: 14, fontWeight: "600" },
  submittedBadge: {
    backgroundColor: "#E8F5E9",
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: "center",
  },
  submittedText: { color: "#27AE60", fontSize: 14, fontWeight: "700" },
});

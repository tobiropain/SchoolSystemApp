// Helper to get a unique student key
function getStudentKey(student, idx) {
  if (!student) return `student-${idx}`;
  return student.id || student.email || student.rollNo || `student-${idx}`;
}
import React, { useState, useEffect } from "react";
// Define terms at the top-level scope
const terms = ['Term 1', 'Term 2'];
import {
  Image,
  ImageBackground,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";
import { getResultsByStudent, loadResults } from '../constants/resultStore';

const STUDENT_CLASS = "FTSDM16";

const menuItems = [
  { icon: require("../assets/studentnavmenu/School House.png"), label: "Profile of school" },
  { icon: require("../assets/studentnavmenu/Profile of publication.png"), label: "Profile of publication" },
  { icon: require("../assets/studentnavmenu/Emergency contacts.png"), label: "Emergency contacts" },
  { icon: require("../assets/studentnavmenu/Setting.png"), label: "Setting" },
  { icon: require("../assets/studentnavmenu/logout.png"), label: "Logout" },
];

const features = [
  { icon: require("../assets/Teacherlogin/Attendance.png"), label: "Attendance", color: "#E8F5E9" },
  { icon: require("../assets/Teacherlogin/Homework.png"), label: "Homework", color: "#E8F5E9" },
  { icon: require("../assets/Teacherlogin/Exam.png"), label: "Result", color: "#E8F5E9" },
  { icon: require("../assets/Teacherlogin/Todo List.png"), label: "Exam Routine", color: "#E8F5E9" },
  { icon: require("../assets/Teacherlogin/Idea Sharing.png"), label: "Solution", color: "#E8F5E9" },
  { icon: require("../assets/Teacherlogin/Questions.png"), label: "Quiz", color: "#E8F5E9" },
];

import AsyncStorage from '@react-native-async-storage/async-storage';
import { loadStudentAttendance } from '../constants/storage';

export default function StudentDashboard() {
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [student, setStudent] = useState(null);
  const studentClass = student?.studentClass || STUDENT_CLASS;
  const [homework, setHomework] = useState([]);
  const [studentResults, setStudentResults] = useState([]);
  const [classResults, setClassResults] = useState([]);
  const [allStudents, setAllStudents] = useState([]);

  useEffect(() => {
    async function fetchStudent() {
      const json = await AsyncStorage.getItem('currentStudent');
      if (json) {
        const s = JSON.parse(json);
        setStudent(s);
        // Use the same key logic as teacher_result.js
        const studentKey = getStudentKey(s, 0);
        const allResults = await loadResults();
        const res = (allResults || []).filter(r => r.studentId === studentKey);
        setStudentResults(res);
        if (s && s.email) {
          const att = await loadStudentAttendance(s.email);
          setAttendanceRecords(att || []);
        }
        // Load all students and all results for class leaderboard
        const accs = await AsyncStorage.getItem('accounts');
        const allAccs = accs ? JSON.parse(accs) : [];
        setAllStudents(allAccs.filter(a => a && a.studentClass === (s?.studentClass || STUDENT_CLASS)));
        const allRes = await loadResults();
        setClassResults(allRes ? allRes.filter(r => r.classId === (s?.studentClass || STUDENT_CLASS)) : []);
      }
    }
    fetchStudent();
  }, []);

  return (
    <ImageBackground
      source={require("../assets/home/DefaultScreen.png")}
      resizeMode="cover"
      style={styles.background}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.menuButton}
            onPress={() => setMenuOpen(true)}
          >
            <Text style={styles.menuButtonText}>≡</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatarRing}>
            {student?.photo ? (
              <Image
                source={{ uri: student.photo }}
                style={styles.avatarPhoto}
              />
            ) : (
              <Image
                source={require("../assets/home/Student Male-light.png")}
                style={styles.avatar}
              />
            )}
          </View>
          <Text style={styles.welcomeText}>
            {student ? `Welcome, ${student.fullName}!` : "Welcome Back!"}
          </Text>
          <Text style={styles.roleText}>
            {student ? `${student.studentClass} • Roll No: ${student.rollNo}` : "Student Dashboard"}
          </Text>
          <View style={styles.statusBadge}>
            <Image
              source={require("../assets/Teacherlogin/bx-happy.svg.png")}
              style={styles.statusIcon}
            />
            <Text style={styles.statusText}>Online</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Quick Access</Text>
        <View style={styles.grid}>
          {features.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={[styles.card, { backgroundColor: item.color }]}
              activeOpacity={0.7}
              onPress={() => {
                if (item.label === "Result") router.push("student_result");
                if (item.label === "Homework") router.push("student_homework");
                if (item.label === "Attendance") router.push("student_attendance");
                if (item.label === "Solution") router.push("student_solution");
              }}
            >
              <View style={styles.cardIconWrapper}>
                <Image source={item.icon} style={styles.cardIcon} />
              </View>
              <Text style={styles.cardLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.infoCard}>
          <Image
            source={require("../assets/Teacherlogin/Questions-1.png")}
            style={styles.infoIcon}
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.infoTitle}>Need Help?</Text>
            <Text style={styles.infoSub}>Tap any feature above to get started</Text>
          </View>
        </View>

        {/* Recent Homework */}
        {homework.length > 0 && (
          <View style={{ marginTop: 20 }}>
            <View style={styles.hwSectionHeader}>
              <Text style={styles.sectionTitle}>Recent Homework</Text>
              <Text style={styles.classBadgeText}>{studentClass}</Text>
            </View>
            {homework.slice(0, 3).map((hw, i) => (
              <TouchableOpacity
                key={i}
                style={styles.hwPreviewCard}
                activeOpacity={0.7}
                onPress={() => router.push("student_homework")}
              >
                <View style={styles.hwPreviewHeader}>
                  <Text style={styles.hwPreviewSubject}>{hw.subject}</Text>
                  <Text style={styles.hwPreviewDue}>Due: {hw.dueDate}</Text>
                </View>
                <Text style={styles.hwPreviewTitle}>{hw.title}</Text>
                <Text style={styles.hwPreviewDesc} numberOfLines={1}>{hw.description}</Text>
              </TouchableOpacity>
            ))}
            {homework.length > 3 && (
              <TouchableOpacity
                style={styles.viewAllBtn}
                onPress={() => router.push("student_homework")}
              >
                <Text style={styles.viewAllText}>View All Homework →</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Attendance Summary */}
        <View style={styles.resultCard}>
          <Text style={styles.sectionTitle}>Attendance</Text>
          <View style={styles.termRow}>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: '#27AE60' }}>
                {attendanceRecords.filter(r => r.status === 'Present').length}
              </Text>
              <Text style={{ color: '#27AE60' }}>Present</Text>
            </View>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: '#E74C3C' }}>
                {attendanceRecords.filter(r => r.status === 'Absent').length}
              </Text>
              <Text style={{ color: '#E74C3C' }}>Absent</Text>
            </View>
            <View style={{ flex: 1, alignItems: 'center' }}>
              <Text style={{ fontSize: 16, fontWeight: '700', color: '#F39C12' }}>
                {attendanceRecords.filter(r => r.status === 'Late').length}
              </Text>
              <Text style={{ color: '#F39C12' }}>Late</Text>
            </View>
          </View>
          <Text style={{ fontWeight: '700', marginTop: 10 }}>History</Text>
          <ScrollView style={{ maxHeight: 120 }}>
            {attendanceRecords.length === 0 ? (
              <Text style={{ color: '#888', marginTop: 8 }}>No attendance records yet.</Text>
            ) : (
              [...attendanceRecords].reverse().map((r, i) => (
                <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
                  <Text style={{ color: '#333' }}>{r.date}</Text>
                  <Text style={{ color: r.status === 'Present' ? '#27AE60' : r.status === 'Absent' ? '#E74C3C' : '#F39C12', fontWeight: '700' }}>{r.status}</Text>
                </View>
              ))
            )}
          </ScrollView>
        </View>


        {/* Class Results Leaderboard */}
        <View style={styles.resultCard}>
          <Text style={styles.sectionTitle}>Class Results</Text>
          <ScrollView style={{ maxHeight: 180 }}>
            {allStudents.length === 0 ? (
              <Text style={{ color: '#888', marginTop: 8 }}>No students found.</Text>
            ) : (
              allStudents.map((stu, idx) => {
                const studentKey = getStudentKey(stu, idx);
                return (
                  <View key={studentKey} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                    <Text style={{ flex: 2, fontWeight: 'bold', color: '#222' }}>{stu.fullName || stu.userName || stu.email || 'Unknown'}</Text>
                    {terms.map(term => {
                      const res = classResults.find(r => r.studentId === studentKey && r.term === term);
                      return (
                        <Text key={term} style={{ flex: 1, color: '#007bff', textAlign: 'center' }}>{res ? res.marks : '-'}</Text>
                      );
                    })}
                  </View>
                );
              })
            )}
          </ScrollView>
          <View style={{ flexDirection: 'row', marginTop: 4 }}>
            {terms.map(term => (
              <Text key={term} style={{ flex: 1, fontWeight: 'bold', textAlign: 'center' }}>{term}</Text>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Nav Menu Modal */}
      <Modal
        visible={menuOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setMenuOpen(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setMenuOpen(false)}
        >
          <View style={styles.menuPanel}>
            <Text style={styles.menuTitle}>Menu</Text>
            {menuItems.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.menuItem}
                activeOpacity={0.7}
                onPress={() => {
                  setMenuOpen(false);
                  if (item.label === "Profile of school") router.push("school_profile");
                  if (item.label === "Logout") router.replace("home");
                }}
              >
                <Image source={item.icon} style={styles.menuIcon} />
                <Text style={styles.menuLabel}>{item.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
    paddingTop: 30, // was 50, reduced to move bar down
    marginBottom: 10,
  },
  menuButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#27AE60",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  menuButtonText: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "700",
    lineHeight: 30,
  },
  profileCard: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 20,
    alignItems: "center",
    paddingVertical: 28,
    paddingHorizontal: 20,
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  avatarRing: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 3,
    borderColor: "#27AE60",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  avatar: {
    width: 60,
    height: 60,
    tintColor: "#000",
  },
  avatarPhoto: {
    width: 84,
    height: 84,
    borderRadius: 42,
  },
  welcomeText: {
    fontSize: 22,
    fontWeight: "800",
    color: "#222",
  },
  roleText: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#E8F5E9",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 12,
    gap: 6,
  },
  statusIcon: {
    width: 18,
    height: 18,
    tintColor: "#000",
  },
  statusText: {
    color: "#2E7D32",
    fontSize: 13,
    fontWeight: "600",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 14,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  card: {
    width: "30%",
    borderRadius: 16,
    paddingVertical: 20,
    alignItems: "center",
    marginBottom: 14,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  cardIconWrapper: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(255,255,255,0.8)",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },
  cardIcon: {
    width: 32,
    height: 32,
    tintColor: "#000",
  },
  cardLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#333",
    textAlign: "center",
  },
  infoCard: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    gap: 14,
  },
  infoIcon: {
    width: 36,
    height: 36,
    tintColor: "#000",
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: "#333",
  },
  infoSub: {
    fontSize: 12,
    color: "#777",
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  menuPanel: {
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingVertical: 24,
    paddingHorizontal: 20,
    width: "80%",
    maxWidth: 320,
    alignItems: "center",
  },
  menuTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#333",
    marginBottom: 20,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    paddingVertical: 14,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "#f5f5f5",
    marginBottom: 10,
    gap: 14,
  },
  menuIcon: {
    width: 28,
    height: 28,
    tintColor: "#000",
  },
  menuLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
  },
  hwSectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  classBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#fff",
    backgroundColor: "#27AE60",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: "hidden",
  },
  hwPreviewCard: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
  },
  hwPreviewHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  hwPreviewSubject: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0C46C4",
    backgroundColor: "#e8f0fe",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: "hidden",
  },
  hwPreviewDue: {
    fontSize: 11,
    color: "#E74C3C",
    fontWeight: "600",
  },
  hwPreviewTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#333",
    marginBottom: 2,
  },
  hwPreviewDesc: {
    fontSize: 12,
    color: "#666",
  },
  viewAllBtn: {
    alignItems: "center",
    paddingVertical: 10,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#fff",
  },
  resultCard: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 14,
    padding: 16,
    alignItems: "center",
    gap: 14,
  },
  termRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  termText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#0C46C4",
    backgroundColor: "#e8f0fe",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    overflow: "hidden",
  },
  marksText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#333",
  },
  // terms removed from styles
});

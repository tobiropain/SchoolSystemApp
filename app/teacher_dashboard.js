import React, { useState, useEffect } from "react";
import {
  Image,
  ImageBackground,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";
import { loadAccounts } from "../constants/storage";
// import * as ImagePicker from "expo-image-picker";
import { Alert } from "react-native";

const features = [
  { icon: require("../assets/Teacherlogin/Attendance.png"), label: "Attendance", color: "#E8F5E9" },
  { icon: require("../assets/Teacherlogin/Homework.png"), label: "Homework", color: "#E8F5E9" },
  { icon: require("../assets/Teacherlogin/Exam.png"), label: "Result", color: "#E8F5E9" },
  { icon: require("../assets/Teacherlogin/Todo List.png"), label: "Exam Routine", color: "#E8F5E9" },
  { icon: require("../assets/Teacherlogin/Idea Sharing.png"), label: "Solution", color: "#E8F5E9" },
  { icon: require("../assets/Teacherlogin/Questions.png"), label: "Notice & Event", color: "#E8F5E9" },
  { icon: require("../assets/Teacherlogin/Add User Male.png"), label: "Add Account", color: "#E8F5E9" },
];

// For demo, assume teacherClass is FTSDM15. Replace with dynamic value as needed.
const teacherClass = 'FTSDM15';

export default function TeacherDashboard() {
  const [students, setStudents] = useState([]);
  // const [profilePhoto, setProfilePhoto] = useState(null);

  useEffect(() => {
    async function fetchAccounts() {
      const accs = await loadAccounts();
      // Only show students created for this teacher's class
      const filtered = (accs || []).filter(a => a.studentClass === teacherClass);
      setStudents(filtered);
    }
    fetchAccounts();
  }, []);

  // Removed image picker and profile photo functionality

  return (
    <ImageBackground
      source={require("../assets/home/DefaultScreen.png")}
      resizeMode="cover"
      style={styles.background}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <TouchableOpacity onPress={() => router.replace("home")}>
            <Text style={styles.logoutText}>← Back</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatarRing}>
            <Image source={require("../assets/Teacherlogin/steplogo.png")} style={styles.avatar} />
          </View>
          <Text style={styles.welcomeText}>Welcome Back!</Text>
          <Text style={styles.roleText}>Teacher Dashboard</Text>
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
                if (item.label === "Add Account") router.push("add_account");
                if (item.label === "Attendance") router.push("teacher_attendance");
                if (item.label === "Homework") router.push("teacher_homework");
                if (item.label === "Result") router.push("teacher_result");
                if (item.label === "Solution") router.push("teacher_solution");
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

        {/* Student Accounts removed as requested */}
      </ScrollView>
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
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 50,
    marginBottom: 10,
  },
  logoutText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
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
    borderColor: "#0C46C4",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  avatar: {
    width: 60,
    height: 60,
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
  emptyCard: {
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 14,
    padding: 20,
    alignItems: "center",
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: "600",
    color: "#555",
  },
  emptySubText: {
    fontSize: 13,
    color: "#888",
    marginTop: 4,
  },
  studentCard: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  studentHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  studentPhoto: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  studentPhotoPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#27AE60",
    justifyContent: "center",
    alignItems: "center",
  },
  studentInitial: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
  },
  studentName: {
    fontSize: 16,
    fontWeight: "700",
    color: "#222",
  },
  studentSub: {
    fontSize: 13,
    color: "#666",
    marginTop: 2,
  },
  studentDetails: {
    borderTopWidth: 1,
    borderTopColor: "#eee",
    paddingTop: 10,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 5,
  },
  detailLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#555",
  },
  detailValue: {
    fontSize: 13,
    color: "#222",
    flex: 1,
    textAlign: "right",
  },
});
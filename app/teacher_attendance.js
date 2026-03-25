import React, { useState, useEffect } from "react";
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
import { loadAccounts, saveAttendance } from "../constants/storage";
// Removed attendanceStore.js usage

const classes = ["FTSDM16", "FTSDM15", "FTSDM17"];

const statusOptions = ["Present", "Absent", "Late"];
const statusColors = {
  Present: "#27AE60",
  Absent: "#E74C3C",
  Late: "#F39C12",
};

export default function TeacherAttendance() {
  const today = new Date();
  const dateStr = today.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const [accounts, setAccounts] = useState([]);
  const [selectedClass, setSelectedClass] = useState("FTSDM16");

  useEffect(() => {
    async function fetchAccounts() {
      const accs = await loadAccounts();
      setAccounts(accs || []);
    }
    fetchAccounts();
  }, []);

  const studentList = accounts
    .filter((s) => s.studentClass === selectedClass)
    .map((s, i) => ({ id: s.email, name: s.fullName }));

  const [attendance, setAttendance] = useState({});
  const [saved, setSaved] = useState(false);

  const getStatus = (id) => attendance[id] || "Present";

  const toggleStatus = (id) => {
    setAttendance((prev) => {
      const current = prev[id] || "Present";
      const idx = statusOptions.indexOf(current);
      const next = statusOptions[(idx + 1) % statusOptions.length];
      return { ...prev, [id]: next };
    });
    setSaved(false);
  };

  const handleSave = () => {
    const dateKey = today.toLocaleDateString("en-GB");
    const attendanceMap = {};
    studentList.forEach((s) => {
      attendanceMap[s.id] = getStatus(s.id);
    });
    saveAttendance(dateKey, selectedClass, attendanceMap);
    setSaved(true);
    Alert.alert("Saved", `Attendance for ${dateKey} has been saved.`);
  };

  const presentCount = studentList.filter((s) => getStatus(s.id) === "Present").length;
  const absentCount = studentList.filter((s) => getStatus(s.id) === "Absent").length;
  const lateCount = studentList.filter((s) => getStatus(s.id) === "Late").length;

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
          source={require("../assets/Teacherlogin/Attendance.png")}
          style={styles.headerIcon}
        />
        <Text style={styles.title}>Attendance</Text>
        <View style={{ flex: 1 }} />
      </View>

      <View style={styles.card}>
        {/* Class Selector */}
        <View style={styles.classRow}>
          {classes.map((cls) => (
            <TouchableOpacity
              key={cls}
              style={[styles.classBtn, selectedClass === cls && styles.classBtnActive]}
              onPress={() => setSelectedClass(cls)}
            >
              <Text style={[styles.classText, selectedClass === cls && styles.classTextActive]}>
                {cls}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Date */}
        <View style={styles.dateRow}>
          <Text style={styles.dateLabel}>📅</Text>
          <Text style={styles.dateText}>{dateStr}</Text>
        </View>

        {/* Summary */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryBox, { backgroundColor: "#E8F5E9" }]}>
            <Text style={[styles.summaryCount, { color: "#27AE60" }]}>{presentCount}</Text>
            <Text style={styles.summaryLabel}>Present</Text>
          </View>
          <View style={[styles.summaryBox, { backgroundColor: "#FDEDEE" }]}>
            <Text style={[styles.summaryCount, { color: "#E74C3C" }]}>{absentCount}</Text>
            <Text style={styles.summaryLabel}>Absent</Text>
          </View>
          <View style={[styles.summaryBox, { backgroundColor: "#FEF5E7" }]}>
            <Text style={[styles.summaryCount, { color: "#F39C12" }]}>{lateCount}</Text>
            <Text style={styles.summaryLabel}>Late</Text>
          </View>
        </View>

        {/* Student List */}
        <Text style={styles.listTitle}>Students ({studentList.length})</Text>
        <ScrollView showsVerticalScrollIndicator={false}>
          {studentList.length === 0 ? (
            <View style={{ alignItems: "center", paddingVertical: 30 }}>
              <Text style={{ fontSize: 15, color: "#888" }}>No students in this class yet.</Text>
              <Text style={{ fontSize: 13, color: "#aaa", marginTop: 4 }}>Add students via "Add Account" on the dashboard.</Text>
            </View>
          ) : (
            studentList.map((student, i) => {
              const status = getStatus(student.id);
              return (
                <View key={student.id} style={styles.row}>
                  <View style={styles.rowLeft}>
                    <View style={styles.numCircle}>
                      <Text style={styles.numText}>{i + 1}</Text>
                    </View>
                    <Text style={styles.studentName}>{student.name}</Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.statusBtn, { backgroundColor: statusColors[status] + "20", borderColor: statusColors[status] }]}
                    onPress={() => toggleStatus(student.id)}
                  >
                    <Text style={[styles.statusText, { color: statusColors[status] }]}>
                      {status}
                    </Text>
                  </TouchableOpacity>
                </View>
              );
            })
          )}
        </ScrollView>

        {/* Save Button */}
        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>{saved ? "✓ Saved" : "Save Attendance"}</Text>
        </TouchableOpacity>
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
  title: { color: "#fff", fontSize: 20, fontWeight: "700" },
  card: {
    flex: 1,
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  classRow: {
    flexDirection: "row",
    backgroundColor: "#f0f0f0",
    borderRadius: 10,
    padding: 4,
    marginBottom: 14,
  },
  classBtn: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 8,
  },
  classBtnActive: { backgroundColor: "#0C46C4" },
  classText: { fontSize: 13, fontWeight: "600", color: "#888" },
  classTextActive: { color: "#fff" },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f0f4ff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 16,
    gap: 8,
  },
  dateLabel: { fontSize: 18 },
  dateText: { fontSize: 15, fontWeight: "600", color: "#333" },
  summaryRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  summaryBox: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 10,
  },
  summaryCount: { fontSize: 22, fontWeight: "800" },
  summaryLabel: { fontSize: 12, color: "#666", marginTop: 2 },
  listTitle: { fontSize: 16, fontWeight: "700", color: "#333", marginBottom: 12 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  rowLeft: { flexDirection: "row", alignItems: "center", gap: 12 },
  numCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#f0f0f0",
    alignItems: "center",
    justifyContent: "center",
  },
  numText: { fontSize: 13, fontWeight: "700", color: "#555" },
  studentName: { fontSize: 15, fontWeight: "500", color: "#333" },
  statusBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  statusText: { fontSize: 13, fontWeight: "700" },
  saveBtn: {
    backgroundColor: "#0C46C4",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 16,
  },
  saveBtnText: { color: "#fff", fontSize: 16, fontWeight: "700" },
});

import React, { useState, useEffect } from "react";
import {
  ImageBackground,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";

import { loadStudentAttendance } from '../constants/storage';
import { getResultsByStudent } from '../constants/resultStore';
import AsyncStorage from '@react-native-async-storage/async-storage';


const statusColors = {
  Present: "#27AE60",
  Absent: "#E74C3C",
  Late: "#F39C12",
};

export default function StudentAttendance() {
  const [student, setStudent] = useState(null);
  const [records, setRecords] = useState([]);
  const [marks, setMarks] = useState([]);
  const email = student?.email || "";

  // Ensure records is always an array
  const safeRecords = Array.isArray(records) ? records : [];

  useEffect(() => {
    async function fetchStudentAndAttendance() {
      const studentJson = await AsyncStorage.getItem('currentStudent');
      if (studentJson) {
        const stu = JSON.parse(studentJson);
        setStudent(stu);
        const studentRecords = await loadStudentAttendance(stu.email);
        setRecords(studentRecords);
        if (stu.id) {
          const res = await getResultsByStudent(stu.id);
          setMarks(res || []);
        }
      }
    }
    fetchStudentAndAttendance();
  }, []);

  const presentCount = safeRecords.filter((r) => r.status === "Present").length;
  const absentCount = safeRecords.filter((r) => r.status === "Absent").length;
  const lateCount = safeRecords.filter((r) => r.status === "Late").length;
  const total = safeRecords.length;
  const percentage = total > 0 ? Math.round((presentCount / total) * 100) : 0;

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
        <Text style={styles.title}>My Attendance</Text>
      </View>

      <View style={styles.card}>
        {/* Teacher Marks Section */}
        <View style={{ marginBottom: 16 }}>
          <Text style={{ fontWeight: 'bold', fontSize: 16, marginBottom: 4 }}>Teacher Marks</Text>
          {marks.length === 0 ? (
            <Text style={{ color: '#888' }}>No marks yet.</Text>
          ) : (
            marks.map((m, i) => (
              <Text key={m.id || i} style={{ color: '#222', fontSize: 15 }}>
                {m.term ? `${m.term}: ` : ''}Marks: {m.marks}
              </Text>
            ))
          )}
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

        {/* Attendance Rate */}
        <View style={styles.rateCard}>
          <Text style={styles.rateLabel}>Attendance Rate</Text>
          <Text style={[styles.rateValue, { color: percentage >= 80 ? "#27AE60" : percentage >= 50 ? "#F39C12" : "#E74C3C" }]}>
            {percentage}%
          </Text>
          <Text style={styles.rateSub}>{presentCount} present out of {total} days</Text>
        </View>

        {/* Records */}
        <Text style={styles.listTitle}>Attendance History</Text>
        <ScrollView showsVerticalScrollIndicator={false}>
          {safeRecords.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>No attendance records yet.</Text>
              <Text style={styles.emptySub}>Your teacher will record attendance.</Text>
            </View>
          ) : (
            [...safeRecords].reverse().map((r, i) => (
              <View key={i} style={styles.row}>
                <View style={styles.rowLeft}>
                  <Text style={styles.rowDate}>{r.date}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: statusColors[r.status] + "20", borderColor: statusColors[r.status] }]}>
                  <Text style={[styles.statusText, { color: statusColors[r.status] }]}>{r.status}</Text>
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
  summaryRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  summaryBox: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 10,
  },
  summaryCount: { fontSize: 22, fontWeight: "800" },
  summaryLabel: { fontSize: 12, color: "#666", marginTop: 2 },
  rateCard: {
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    marginBottom: 20,
  },
  rateLabel: { fontSize: 14, fontWeight: "600", color: "#555" },
  rateValue: { fontSize: 36, fontWeight: "800", marginVertical: 4 },
  rateSub: { fontSize: 12, color: "#888" },
  listTitle: { fontSize: 16, fontWeight: "700", color: "#333", marginBottom: 12 },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  rowLeft: { flex: 1 },
  rowDate: { fontSize: 15, fontWeight: "500", color: "#333" },
  statusBadge: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  statusText: { fontSize: 13, fontWeight: "700" },
  emptyBox: { alignItems: "center", paddingVertical: 30 },
  emptyText: { fontSize: 15, color: "#888" },
  emptySub: { fontSize: 13, color: "#aaa", marginTop: 4 },
});

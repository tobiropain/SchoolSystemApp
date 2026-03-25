import React, { useState, useEffect } from "react";
import { Linking } from "react-native";
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';
import {
  Alert,
  ImageBackground,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";



import * as DocumentPicker from 'expo-document-picker';
import { loadHomework, saveHomework, getHomeworkByClass } from '../constants/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

const classes = ["FTSDM16", "FTSDM15", "FTSDM17"];
const subjects = ["ReactNative", "HTML", "CSS", "JavaScript", "C#"];
export default function TeacherHomework() {
  const [selectedClass, setSelectedClass] = useState("FTSDM16");
  const [selectedSubject, setSelectedSubject] = useState("ReactNative");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [file, setFile] = useState(null);
  const [submitted, setSubmitted] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editModal, setEditModal] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editDue, setEditDue] = useState("");
  const [editFile, setEditFile] = useState(null);

  useEffect(() => {
    async function migrateAndFetchHomework() {
      // Migrate old homeworkList to homework if needed
      const oldList = await AsyncStorage.getItem('homeworkList');
      const newList = await AsyncStorage.getItem('homework');
      if (oldList && (!newList || newList === '[]')) {
        await AsyncStorage.setItem('homework', oldList);
      }
      const classHomework = await getHomeworkByClass(selectedClass);
      setSubmitted(classHomework);
    }
    migrateAndFetchHomework();
  }, [selectedClass]);

  const today = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const pickFile = async (setFileFn) => {
    const result = await DocumentPicker.getDocumentAsync({ type: "*/*" });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      const picked = result.assets[0];
      setFileFn({ name: picked.name, uri: picked.uri, size: picked.size });
    }
  };

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim()) {
      Alert.alert("Error", "Please fill in title and description.");
      return;
    }
    let allHomework = await loadHomework();
    if (!allHomework) allHomework = [];
    const newHw = {
      id: Date.now().toString(),
      classId: selectedClass,
      subject: selectedSubject,
      title: title.trim(),
      description: description.trim(),
      dueDate: dueDate.trim() || "No due date",
      date: today,
      file: file || null,
      submissions: [],
    };
    allHomework.push(newHw);
    await saveHomework(allHomework);
    setSubmitted(await getHomeworkByClass(selectedClass));
    setTitle("");
    setDescription("");
    setDueDate("");
    setFile(null);
    Alert.alert("Success", "Homework submitted! Students can now see it.");
  };

  const openEdit = (hw) => {
    setEditingId(hw.id);
    setEditTitle(hw.title);
    setEditDesc(hw.description);
    setEditDue(hw.dueDate === "No due date" ? "" : hw.dueDate);
    setEditFile(hw.file || null);
    setEditModal(true);
  };

  const saveEdit = async () => {
    if (!editTitle.trim() || !editDesc.trim()) {
      Alert.alert("Error", "Title and description cannot be empty.");
      return;
    }
    let allHomework = await loadHomework();
    if (!allHomework) allHomework = [];
    const idx = allHomework.findIndex(hw => hw.id === editingId);
    if (idx !== -1) {
      allHomework[idx] = {
        ...allHomework[idx],
        title: editTitle.trim(),
        description: editDesc.trim(),
        dueDate: editDue.trim() || "No due date",
        file: editFile || null,
      };
      await saveHomework(allHomework);
      setSubmitted(await getHomeworkByClass(selectedClass));
      setEditModal(false);
      Alert.alert("Updated", "Homework has been updated.");
    }
  };

  const handleDelete = (id) => {
    Alert.alert("Delete", "Are you sure you want to delete this homework?", [
      { text: "Cancel" },
      { text: "Delete", style: "destructive", onPress: async () => {
        let allHomework = await loadHomework();
        if (!allHomework) allHomework = [];
        allHomework = allHomework.filter(hw => hw.id !== id);
        await saveHomework(allHomework);
        setSubmitted(await getHomeworkByClass(selectedClass));
      } },
    ]);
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
        <Text style={styles.dateText}>{today}</Text>
      </View>

      <View style={styles.card}>
        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Class Selector */}
          <Text style={styles.label}>Class</Text>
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

          {/* Subject Selector */}
          <Text style={styles.label}>Subject</Text>
          <View style={styles.subjectRow}>
            {subjects.map((sub) => (
              <TouchableOpacity
                key={sub}
                style={[styles.subjectBtn, selectedSubject === sub && styles.subjectBtnActive]}
                onPress={() => setSelectedSubject(sub)}
              >
                <Text style={[styles.subjectText, selectedSubject === sub && styles.subjectTextActive]}>
                  {sub}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Title */}
          <Text style={styles.label}>Title</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Chapter 5 Exercise"
            placeholderTextColor="#aaa"
            value={title}
            onChangeText={setTitle}
          />

          {/* Description */}
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Write homework details..."
            placeholderTextColor="#aaa"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
          />

          {/* Due Date */}
          <Text style={styles.label}>Due Date</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. 25 Mar 2026"
            placeholderTextColor="#aaa"
            value={dueDate}
            onChangeText={setDueDate}
          />

          {/* File Upload */}
          <Text style={styles.label}>Attach File (optional)</Text>
          <TouchableOpacity style={styles.fileBtn} onPress={() => pickFile(setFile)}>
            <Text style={styles.fileBtnText}>{file ? "📎 " + file.name : "📁 Choose File"}</Text>
          </TouchableOpacity>
          {file && (
            <TouchableOpacity onPress={() => setFile(null)}>
              <Text style={styles.removeFile}>✕ Remove file</Text>
            </TouchableOpacity>
          )}

          {/* Submit */}
          <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
            <Text style={styles.submitText}>Submit Homework</Text>
          </TouchableOpacity>

          {/* Submitted List */}
          {submitted.length > 0 && (
            <View style={{ marginTop: 24 }}>
              <Text style={styles.sectionTitle}>Submitted Homework</Text>
              {submitted.map((hw, i) => (
                <View key={hw.id || i} style={styles.hwCard}>
                  <View style={styles.hwHeader}>
                    <Text style={styles.hwClass}>{hw.class}</Text>
                    <Text style={styles.hwDate}>{hw.date}</Text>
                  </View>
                  <Text style={styles.hwSubject}>{hw.subject}</Text>
                  <Text style={styles.hwTitle}>{hw.title}</Text>
                  <Text style={styles.hwDesc}>{hw.description}</Text>
                  <Text style={styles.hwDue}>🔴 Deadline: {hw.dueDate}</Text>
                  {hw.file && (
                    <Text style={styles.hwFile}>📎 {hw.file.name}</Text>
                  )}
                  {hw.submissions && hw.submissions.length > 0 && (
                    <View style={{ marginTop: 8 }}>
                      <Text style={styles.hwSubmissions}>📥 {hw.submissions.length} submission(s)</Text>
                      {hw.submissions.map((sub, idx) => (
                        <View key={sub.studentEmail + idx} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4, marginLeft: 8 }}>
                          <Text style={{ fontSize: 12, color: '#333', flex: 1 }}>
                            {sub.studentName || sub.studentEmail} - {sub.fileName}
                          </Text>
                        </View>
                      ))}
                    </View>
                  )}
                  <View style={styles.hwActions}>
                    <TouchableOpacity style={styles.editBtn} onPress={() => openEdit(hw)}>
                      <Text style={styles.editBtnText}>✏️ Edit</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(hw.id)}>
                      <Text style={styles.deleteBtnText}>🗑 Delete</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </View>

      {/* Edit Modal */}
      <Modal visible={editModal} transparent animationType="slide" onRequestClose={() => setEditModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit Homework</Text>

            <Text style={styles.label}>Title</Text>
            <TextInput style={styles.input} value={editTitle} onChangeText={setEditTitle} />

            <Text style={styles.label}>Description</Text>
            <TextInput style={[styles.input, styles.textArea]} value={editDesc} onChangeText={setEditDesc} multiline numberOfLines={4} />

            <Text style={styles.label}>Due Date</Text>
            <TextInput style={styles.input} value={editDue} onChangeText={setEditDue} placeholder="e.g. 25 Mar 2026" placeholderTextColor="#aaa" />

            <Text style={styles.label}>File</Text>
            <TouchableOpacity style={styles.fileBtn} onPress={() => pickFile(setEditFile)}>
              <Text style={styles.fileBtnText}>{editFile ? "📎 " + editFile.name : "📁 Choose File"}</Text>
            </TouchableOpacity>
            {editFile && (
              <TouchableOpacity onPress={() => setEditFile(null)}>
                <Text style={styles.removeFile}>✕ Remove file</Text>
              </TouchableOpacity>
            )}

            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setEditModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtnModal} onPress={saveEdit}>
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
  dateText: { color: "rgba(255,255,255,0.8)", fontSize: 13, fontWeight: "500" },
  card: {
    flex: 1,
    backgroundColor: "#fff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  label: { fontSize: 14, fontWeight: "700", color: "#333", marginBottom: 8, marginTop: 14 },
  classRow: {
    flexDirection: "row",
    backgroundColor: "#f0f0f0",
    borderRadius: 10,
    padding: 4,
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
  subjectRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  subjectBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: "#f0f0f0",
  },
  subjectBtnActive: { backgroundColor: "#0C46C4" },
  subjectText: { fontSize: 13, fontWeight: "600", color: "#888" },
  subjectTextActive: { color: "#fff" },
  input: {
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#333",
    backgroundColor: "#fafafa",
  },
  textArea: { height: 100, textAlignVertical: "top" },
  submitBtn: {
    backgroundColor: "#0C46C4",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 20,
  },
  submitText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  sectionTitle: { fontSize: 16, fontWeight: "700", color: "#333", marginBottom: 12 },
  hwCard: {
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  hwHeader: { flexDirection: "row", justifyContent: "space-between", marginBottom: 6 },
  hwClass: { fontSize: 12, fontWeight: "700", color: "#27AE60", backgroundColor: "#E8F5E9", paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  hwSubject: { fontSize: 12, fontWeight: "600", color: "#0C46C4", marginTop: 4, marginBottom: 2 },
  hwDate: { fontSize: 12, color: "#888" },
  hwTitle: { fontSize: 15, fontWeight: "700", color: "#333", marginBottom: 4 },
  hwDesc: { fontSize: 13, color: "#666", lineHeight: 18 },
  hwDue: { fontSize: 13, color: "#E74C3C", fontWeight: "700", marginTop: 6 },
  hwFile: { fontSize: 12, color: "#0C46C4", marginTop: 4 },
  hwSubmissions: { fontSize: 12, color: "#27AE60", fontWeight: "600", marginTop: 4 },
  hwActions: { flexDirection: "row", gap: 10, marginTop: 10 },
  editBtn: { backgroundColor: "#e8f0fe", paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8 },
  editBtnText: { fontSize: 13, fontWeight: "600", color: "#0C46C4" },
  deleteBtn: { backgroundColor: "#FDEDEE", paddingHorizontal: 14, paddingVertical: 6, borderRadius: 8 },
  deleteBtnText: { fontSize: 13, fontWeight: "600", color: "#E74C3C" },
  fileBtn: {
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: "#fafafa",
    borderStyle: "dashed",
  },
  fileBtnText: { fontSize: 14, color: "#555" },
  removeFile: { fontSize: 13, color: "#E74C3C", marginTop: 4, marginLeft: 4 },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 20,
  },
  modalCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    maxHeight: "85%",
  },
  modalTitle: { fontSize: 18, fontWeight: "700", color: "#333", marginBottom: 10 },
  modalActions: { flexDirection: "row", justifyContent: "flex-end", gap: 10, marginTop: 20 },
  cancelBtn: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8, backgroundColor: "#f0f0f0" },
  cancelBtnText: { fontSize: 14, fontWeight: "600", color: "#666" },
  saveBtnModal: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8, backgroundColor: "#0C46C4" },
  saveBtnText: { fontSize: 14, fontWeight: "600", color: "#fff" },
});

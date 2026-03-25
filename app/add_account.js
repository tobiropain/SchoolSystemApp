import React, { useState } from "react";
import { Modal } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import {
  Alert,
  Image,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { loadAccounts, saveAccounts } from "../constants/storage";

export default function AddAccount() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [studentClass, setStudentClass] = useState("");
  const [otherClass, setOtherClass] = useState("");
  const [classModalVisible, setClassModalVisible] = useState(false);
  const [rollNo, setRollNo] = useState("");
  const [address, setAddress] = useState("");
  const [guardianName, setGuardianName] = useState("");
  const [guardianContact, setGuardianContact] = useState("");
  const [photo, setPhoto] = useState(null);
  const [classID, setClassID] = useState("");

  const handleSubmit = async () => {
    if (!fullName.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
      Alert.alert("Missing Fields", "Please fill in all required fields.");
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert("Password Mismatch", "Passwords do not match.");
      return;
    }
    try {
      // Load existing accounts
      let accounts = await loadAccounts();
      if (!accounts) accounts = [];
      // Add new student
      accounts.push({
        id: email.trim(),
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        phone: phone.trim(),
        classID: classID.trim(),
        studentClass: studentClass === '__other__' ? otherClass.trim() : studentClass.trim(),
        rollNo: rollNo.trim(),
        address: address.trim(),
        guardianName: guardianName.trim(),
        guardianContact: guardianContact.trim(),
        photo,
      });
      await saveAccounts(accounts);
      Alert.alert(
        "Account Created",
        `Student account for "${fullName}" has been created successfully.\nEmail: ${email.trim()}`,
        [{ text: "OK", onPress: () => router.back() }]
      );
    } catch (e) {
      Alert.alert("Error", "Failed to create account. Please try again later.");
    }
  };

  const pickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Denied", "Camera roll permission is required to add a photo.");
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setPhoto(result.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Denied", "Camera permission is required to take a photo.");
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!result.canceled && result.assets && result.assets.length > 0) {
      setPhoto(result.assets[0].uri);
    }
  };

  const handlePhotoPress = () => {
    Alert.alert("Add Photo", "Choose an option", [
      { text: "Camera", onPress: takePhoto },
      { text: "Gallery", onPress: pickPhoto },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  return (
    <ImageBackground
      source={require("../assets/home/DefaultScreen.png")}
      resizeMode="cover"
      style={styles.background}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.topBar}>
            <TouchableOpacity onPress={() => router.back()}>
              <Text style={styles.backText}>← Back</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.headerCard}>
            <Text style={styles.headerTitle}></Text>
            <Text style={styles.headerSub}></Text>
          </View>

          {/* Form */}
          <View style={styles.formCard}>
            {/* Photo Upload */}
            <View style={styles.photoSection}>
              <TouchableOpacity
                style={styles.photoButton}
                onPress={handlePhotoPress}
              >
                {photo ? (
                  <Image source={{ uri: photo }} style={styles.photoImage} />
                ) : (
                  <View style={styles.photoPlaceholder}>
                    <Text style={styles.photoPlaceholderIcon}>📷</Text>
                    <Text style={styles.photoPlaceholderText}>Add Photo</Text>
                  </View>
                )}
              </TouchableOpacity>
              {photo && (
                <TouchableOpacity onPress={() => setPhoto(null)} style={styles.removePhotoBtn}>
                  <Text style={styles.removePhotoText}>Remove Photo</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Full Name */}
            <Text style={styles.label}>Full Name *</Text>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              style={styles.input}
              placeholder="Enter full name"
              placeholderTextColor="#999"
            />

            {/* Email */}
            <Text style={styles.label}>Email *</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              style={styles.input}
              placeholder="Enter email address"
              placeholderTextColor="#999"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            {/* Phone */}
            <Text style={styles.label}>Phone</Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              style={styles.input}
              placeholder="Enter phone number"
              placeholderTextColor="#999"
              keyboardType="phone-pad"
            />

            {/* Class ID */}
            <Text style={styles.label}>ID</Text>
            <TextInput
              value={classID}
              onChangeText={setClassID}
              style={styles.input}
              placeholder="Enter student ID"
              placeholderTextColor="#999"
            />

            {/* Class */}
            <Text style={styles.label}>Class</Text>
            <TouchableOpacity
              style={[styles.input, { justifyContent: 'center', backgroundColor: '#fff' }]}
              onPress={() => setClassModalVisible(true)}
            >
              <Text style={{ color: studentClass ? '#222' : '#888' }}>
                {studentClass
                  ? (studentClass === '__other__' ? (otherClass || 'Other') : studentClass.replace(/(\D+)(\d+)/, '$1 $2'))
                  : 'Select class (recommended)'}
              </Text>
            </TouchableOpacity>
            <Modal
              visible={classModalVisible}
              transparent
              animationType="fade"
              onRequestClose={() => setClassModalVisible(false)}
            >
              <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.3)', justifyContent: 'center', alignItems: 'center' }}>
                <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 24, width: 280 }}>
                  <Text style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 16, textAlign: 'center' }}>Select Class</Text>
                  {['FTSDM15', 'FTSDM16', 'FTSDM17'].map(cls => (
                    <TouchableOpacity
                      key={cls}
                      style={{ padding: 12, borderRadius: 8, backgroundColor: '#f0f0f0', marginBottom: 10, alignItems: 'center' }}
                      onPress={() => {
                        setStudentClass(cls);
                        setClassModalVisible(false);
                        setOtherClass("");
                      }}
                    >
                      <Text style={{ fontSize: 16 }}>{cls.replace(/(\D+)(\d+)/, '$1 $2')}</Text>
                    </TouchableOpacity>
                  ))}
                  <TouchableOpacity
                    style={{ padding: 12, borderRadius: 8, backgroundColor: '#e0e0e0', alignItems: 'center' }}
                    onPress={() => {
                      setStudentClass('__other__');
                      setClassModalVisible(false);
                    }}
                  >
                    <Text style={{ fontSize: 16 }}>Other</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{ marginTop: 10, alignItems: 'center' }}
                    onPress={() => setClassModalVisible(false)}
                  >
                    <Text style={{ color: '#007bff' }}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>
            {studentClass === '__other__' && (
              <TextInput
                value={otherClass}
                onChangeText={setOtherClass}
                style={styles.input}
                placeholder="Type class manually"
                placeholderTextColor="#999"
              />
            )}

            {/* Roll No */}
            <Text style={styles.label}>Roll No</Text>
            <TextInput
              value={rollNo}
              onChangeText={setRollNo}
              style={styles.input}
              placeholder="Enter roll number"
              placeholderTextColor="#999"
            />

            {/* Address */}
            <Text style={styles.label}>Address</Text>
            <TextInput
              value={address}
              onChangeText={setAddress}
              style={styles.input}
              placeholder="Enter address"
              placeholderTextColor="#999"
            />

            {/* Guardian's Name */}
            <Text style={styles.label}>Guardian's Name</Text>
            <TextInput
              value={guardianName}
              onChangeText={setGuardianName}
              style={styles.input}
              placeholder="Enter guardian's name"
              placeholderTextColor="#999"
            />

            {/* Guardian's Contact */}
            <Text style={styles.label}>Guardian's Contact</Text>
            <TextInput
              value={guardianContact}
              onChangeText={setGuardianContact}
              style={styles.input}
              placeholder="Enter guardian's contact number"
              placeholderTextColor="#999"
              keyboardType="phone-pad"
            />

            {/* Password */}
            <Text style={styles.label}>Password *</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              style={styles.input}
              placeholder="Enter password"
              placeholderTextColor="#999"
              secureTextEntry
            />

            {/* Confirm Password */}
            <Text style={styles.label}>Confirm Password *</Text>
            <TextInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              style={styles.input}
              placeholder="Confirm password"
              placeholderTextColor="#999"
              secureTextEntry
            />

            {/* Submit */}
            <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
              <Text style={styles.submitText}>Create Account</Text>
            </TouchableOpacity>

            {/* Cancel */}
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => router.back()}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
    paddingTop: 50,
    marginBottom: 10,
  },
  backText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  headerCard: {
    alignItems: "center",
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#fff",
  },
  headerSub: {
    fontSize: 14,
    color: "rgba(255,255,255,0.8)",
    marginTop: 4,
  },
  formCard: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 20,
    paddingVertical: 28,
    paddingHorizontal: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  photoSection: {
    alignItems: "center",
    marginBottom: 10,
  },
  photoButton: {
    width: 100,
    height: 100,
    borderRadius: 50,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "#ddd",
    borderStyle: "dashed",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f9f9f9",
  },
  photoImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  photoPlaceholder: {
    alignItems: "center",
    justifyContent: "center",
  },
  photoPlaceholderIcon: {
    fontSize: 28,
  },
  photoPlaceholderText: {
    fontSize: 11,
    color: "#999",
    fontWeight: "600",
    marginTop: 2,
  },
  removePhotoBtn: {
    marginTop: 8,
  },
  removePhotoText: {
    fontSize: 13,
    color: "#E74C3C",
    fontWeight: "600",
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: "#333",
    marginBottom: 6,
    marginTop: 14,
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 12,
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: "#000",
    fontSize: 15,
  },
  submitButton: {
    width: "100%",
    backgroundColor: "#0C46C4",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 24,
  },
  submitText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  cancelButton: {
    width: "100%",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 10,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  cancelText: {
    color: "#666",
    fontWeight: "600",
    fontSize: 15,
  },
});

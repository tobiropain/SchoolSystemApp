import React, { useState } from "react";
import {
  Alert,
  Image,
  ImageBackground,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";

import { loadAccounts } from '../constants/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Find student by email
async function findStudentByEmail(email) {
  const accounts = await loadAccounts();
  if (!accounts) return null;
  return accounts.find(a => a.email === email);
}

// Optionally store current student in AsyncStorage if needed
async function setCurrentStudent(student) {
  await AsyncStorage.setItem('currentStudent', JSON.stringify(student));
}

export default function LoginScreen() {
  const { role = "student" } = useLocalSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  // Removed accountStore.js usage

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Missing details", "Please enter email and password.");
      return;
    }

    if (role === "teacher") {
      if (email.trim() === "teacher" && password === "123456") {
        router.replace("teacher_dashboard");
      } else {
        Alert.alert("Login Failed", "Invalid email or password.");
      }
      return;
    }

    if (role === "student") {
      const account = await findStudentByEmail(email.trim());
      if (account && account.password === password) {
        await setCurrentStudent(account);
        router.replace("student_dashboard");
      } else if (email.trim() === "student" && password === "123456789") {
        await setCurrentStudent(null);
        router.replace("student_dashboard");
      } else {
        Alert.alert("Login Failed", "Invalid email or password.");
      }
      return;
    }

    Alert.alert("Login", "Login button pressed.");
  };

  const handleForgotPassword = () => {
    if (!email.trim()) {
      Alert.alert("Enter Email", "Please enter your email address.");
      return;
    }
    Alert.alert("Password Reset", "Check your email for reset instructions.");
  };

  return (
    <ImageBackground
      source={require("../assets/home/DefaultScreen.png")}
      resizeMode="cover"
      style={styles.background}
    >
      <View style={styles.overlay}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.push("home")}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>

        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>
            {role === "teacher" ? "Teacher Login" : "Student Login"}
          </Text>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Username</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                value={email}
                onChangeText={setEmail}
                style={styles.input}
                placeholder="Enter your username"
                placeholderTextColor="#999"
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <Ionicons name="person-outline" size={22} color="#888" style={styles.inputIcon} />
            </View>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.fieldLabel}>Password</Text>
            <View style={styles.inputWrapper}>
              <TextInput
                value={password}
                onChangeText={setPassword}
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor="#999"
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.inputIcon}>
                <Ionicons name={showPassword ? "eye-outline" : "eye-off-outline"} size={22} color="#888" />
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
            <Text style={styles.loginButtonText}>Login</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleForgotPassword}>
            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: "100%",
    height: "100%",
  },
  overlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
    paddingTop: 80,
  },
  backButton: {
    position: "absolute",
    top: 40,
    left: 20,
    zIndex: 10,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  backButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  formContainer: {
    width: "100%",
    maxWidth: 400,
    gap: 16,
    alignItems: "center",
    paddingVertical: 30,
    paddingHorizontal: 20,
  },
  formTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#333",
    marginBottom: 4,
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: 20,
  },
  input: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: "#000",
    fontSize: 16,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 10,
    backgroundColor: "#fff",
    overflow: "hidden",
  },
  inputIcon: {
    paddingHorizontal: 12,
  },
  fieldGroup: {
    width: "100%",
    gap: 6,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#555",
    marginLeft: 4,
  },
  loginButton: {
    width: "100%",
    backgroundColor: "#275dae",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 8,
  },
  loginButtonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  forgotPasswordText: {
    color: "#ae2727",
    fontSize: 14,
    fontWeight: "600",
    textDecorationLine: "underline",
  },
});
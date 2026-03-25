import React from "react";
import { Image, StyleSheet, View } from "react-native";

export default function AppBackground({ children }) {
  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/home/Rectangle.png")}
        style={StyleSheet.absoluteFill}
        resizeMode="cover"
      />
      <Image
        source={require("../assets/home/Group.png")}
        style={styles.group}
        resizeMode="cover"
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  group: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: 200,
  },
});

import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import React from "react";
import { useColors } from "../constants/colors";

export default function ActionButton({
  icon = require(`../assets/home/Student Male-light.png`),
  text = "Student",
  style = {},
  onPress = () => {},
}) {
  const colors = useColors();

  return (
    <View style={[styles.wrapper, style]}>
      <TouchableOpacity onPress={onPress} activeOpacity={0.5} style={{alignItems:'center'}}>
        <View style={[styles.button, { backgroundColor: colors.amitBlue }]}>
          <Image source={icon} style={{ width: 48, height: 48 }} />
        </View>
        <Text style={styles.nameTag}>{text}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },
  button: {
    flex: 1,
    borderRadius: 15,
    padding: 20,
    flexGrow: 0,
  },
  nameTag: {
    marginTop: 8,
    fontSize: 16,
    fontWeight: "700",
    color: "#000",
    textAlign: "center",
  },
});

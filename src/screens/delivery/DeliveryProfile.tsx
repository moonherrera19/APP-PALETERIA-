import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

export default function DeliveryProfile({ navigation }: any) {
  return (
    <View style={styles.container}>
      <Text style={styles.name}>Repartidor</Text>
      <Text style={styles.email}>repartidor@michoacana.com</Text>

      <Pressable style={styles.btn} onPress={() => navigation.replace("Login")}>
        <Text style={styles.btnTxt}>Cerrar Sesión</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#ffe6f0" },
  name: { fontSize: 22, fontWeight: "900", color: "#7a1b42" },
  email: { color: "#6b0f2a", marginBottom: 20 },
  btn: {
    backgroundColor: "#be185d",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  btnTxt: { color: "#fff", fontWeight: "900" },
});

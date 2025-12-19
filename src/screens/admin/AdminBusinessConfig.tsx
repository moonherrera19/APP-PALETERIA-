import React, { useState } from "react";
import { View, Text, TextInput, StyleSheet, Pressable } from "react-native";

const PINK_3 = "#be185d";

export default function AdminBusinessConfig() {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [hours, setHours] = useState("");

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Configuración del Negocio</Text>

      <TextInput
        placeholder="Nombre del negocio"
        value={name}
        onChangeText={setName}
        style={styles.input}
      />

      <TextInput
        placeholder="Dirección"
        value={address}
        onChangeText={setAddress}
        style={styles.input}
      />

      <TextInput
        placeholder="Horario"
        value={hours}
        onChangeText={setHours}
        style={styles.input}
      />

      <Pressable style={styles.btn}>
        <Text style={styles.btnTxt}>Guardar Cambios</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { fontSize: 24, color: PINK_3, fontWeight: "900", marginBottom: 16 },
  input: {
    borderWidth: 1,
    borderColor: "#f3c1d4",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  btn: {
    backgroundColor: PINK_3,
    padding: 14,
    borderRadius: 12,
  },
  btnTxt: { color: "#fff", textAlign: "center", fontWeight: "900" },
});

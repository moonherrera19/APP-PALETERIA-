import React, { useState } from "react";
import { View, Text, StyleSheet, TextInput, Pressable, ScrollView, Switch, Alert } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const PINK_2 = "#ec4899";
const PINK_3 = "#be185d";

export default function BusinessConfigScreen() {
  const [shipCost, setShipCost] = useState("2");
  const [shipMin, setShipMin] = useState("5");
  const [minOrder, setMinOrder] = useState("0");

  // horario (mock)
  const [openEnabled, setOpenEnabled] = useState(true);
  const [openHour, setOpenHour] = useState("10:00");
  const [closeEnabled, setCloseEnabled] = useState(true);
  const [closeHour, setCloseHour] = useState("20:00");

  const save = () => {
    Alert.alert("Guardado ✅", "Configuración del negocio actualizada.");
  };

  const Input = ({
    label, value, onChangeText, keyboardType = "default",
  }: { label: string; value: string; onChangeText: (t: string) => void; keyboardType?: "default" | "numeric" }) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor="#9ca3af"
        keyboardType={keyboardType}
        style={styles.input}
      />
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: "#fef2f7" }}>
      <LinearGradient colors={[PINK_3, PINK_2]} style={styles.header}>
        <Text style={styles.brand}>La{"\n"}La Michoacana</Text>
        <Text style={styles.subBrand}>Aguas, Paletas, Nieves, Pizza</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <Text style={styles.title}>Configuración del Negocio</Text>

        {/* Envíos */}
        <View style={styles.card}>
          <Input label="Tarifa de Envío (costo a domicilio)" value={shipCost} onChangeText={setShipCost} keyboardType="numeric" />
          <Input label="Monto mínimo (para aplicar envío)" value={shipMin} onChangeText={setShipMin} keyboardType="numeric" />
          <Input label="Monto Mínimo de Compra" value={minOrder} onChangeText={setMinOrder} keyboardType="numeric" />
        </View>

        {/* Horario */}
        <View style={styles.card}>
          <Text style={styles.section}>Horario de Apertura y Cierre</Text>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Abre</Text>
            <Switch value={openEnabled} onValueChange={setOpenEnabled} thumbColor="#fff" trackColor={{ true: "#f8bad4", false: "#e5e7eb" }} />
            <TextInput value={openHour} onChangeText={setOpenHour} style={[styles.inputSm]} />
          </View>

          <View style={styles.row}>
            <Text style={styles.rowLabel}>Cierra</Text>
            <Switch value={closeEnabled} onValueChange={setCloseEnabled} thumbColor="#fff" trackColor={{ true: "#f8bad4", false: "#e5e7eb" }} />
            <TextInput value={closeHour} onChangeText={setCloseHour} style={[styles.inputSm]} />
          </View>
        </View>

        <Pressable style={styles.primary} onPress={save}>
          <Text style={styles.primaryTxt}>Guardar Cambios</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 40, paddingBottom: 16, paddingHorizontal: 16, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 },
  brand: { color: "#fff", fontSize: 30, fontWeight: "900", textAlign: "center", lineHeight: 30, textShadowColor: "rgba(0,0,0,0.18)", textShadowRadius: 6 },
  subBrand: { color: "#ffe4ef", textAlign: "center", fontWeight: "700", marginTop: 6 },
  title: { fontSize: 20, fontWeight: "900", color: "#7a1b42", textAlign: "center", marginTop: 8, marginBottom: 12 },
  card: { backgroundColor: "#fff", borderRadius: 14, borderWidth: 1, borderColor: "#f3c1d4", padding: 12, marginBottom: 12 },
  section: { color: "#7a1b42", fontWeight: "900", marginBottom: 8 },
  field: { marginBottom: 10 },
  label: { color: "#7a1b42", fontWeight: "700", marginBottom: 6 },
  input: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#f1c5d4", borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, color: "#111827" },
  row: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
  rowLabel: { flex: 1, color: "#374151", fontWeight: "700" },
  inputSm: { width: 90, backgroundColor: "#fff", borderWidth: 1, borderColor: "#f1c5d4", borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8, color: "#111827", textAlign: "center" },
  primary: { backgroundColor: PINK_2, paddingVertical: 14, borderRadius: 12, alignItems: "center" },
  primaryTxt: { color: "#fff", fontWeight: "900" },
});

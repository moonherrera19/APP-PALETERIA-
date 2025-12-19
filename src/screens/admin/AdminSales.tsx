import React from "react";
import { View, Text, StyleSheet } from "react-native";

const PINK_3 = "#be185d";

export default function AdminSales() {
  return (
    <View style={styles.container}>
      <Text style={styles.header}>Ventas</Text>

      <View style={styles.card}>
        <Text style={styles.label}>Ventas del día</Text>
        <Text style={styles.value}>$1,254.00</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Pedidos completados</Text>
        <Text style={styles.value}>18</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Ticket promedio</Text>
        <Text style={styles.value}>$69.00</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  header: { fontSize: 24, color: PINK_3, fontWeight: "900", marginBottom: 12 },
  card: {
    borderWidth: 1,
    borderColor: "#f3c1d4",
    padding: 14,
    borderRadius: 12,
    marginBottom: 16,
  },
  label: { color: "#6b7280", fontWeight: "700" },
  value: { color: PINK_3, fontWeight: "900", fontSize: 20, marginTop: 4 },
});

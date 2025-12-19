import React, { useEffect, useState } from "react";
import { View, Text, FlatList, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../services/firebase";

const PINK_2 = "#ec4899";
const PINK_3 = "#be185d";
const PINK_SOFT = "#fce7f3";

const STATUS_COLORS: Record<string, string> = {
  pendiente: "#f59e0b",
  preparando: "#3b82f6",
  listo: "#10b981",
  "en camino": "#8b5cf6",
  entregado: "#22c55e",
  cancelado: "#ef4444",
};

export default function OrderDetailScreen({ route }: any) {
  const { orderId } = route.params;
  const [order, setOrder] = useState<any>(null);

  const loadOrder = async () => {
    const ref = doc(db, "pedidos", orderId);
    const snap = await getDoc(ref);
    if (snap.exists()) setOrder(snap.data());
  };

  useEffect(() => {
    loadOrder();
  }, []);

  if (!order) {
    return (
      <View style={styles.center}>
        <Ionicons name="receipt-outline" size={36} color={PINK_3} />
        <Text style={{ marginTop: 8 }}>Cargando pedido…</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <LinearGradient colors={[PINK_2, PINK_3]} style={styles.header}>
        <Text style={styles.headerTitle}>Detalle del pedido</Text>
        <Text style={styles.headerSub}>#{orderId.slice(0, 6)}</Text>
      </LinearGradient>

      {/* INFO GENERAL */}
      <View style={styles.card}>
        <View style={styles.row}>
          <Text style={styles.label}>Estatus</Text>
          <View
            style={[
              styles.badge,
              { backgroundColor: STATUS_COLORS[order.estatus] || "#6b7280" },
            ]}
          >
            <Text style={styles.badgeTxt}>{order.estatus}</Text>
          </View>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Total</Text>
          <Text style={styles.value}>${order.total.toFixed(2)}</Text>
        </View>

        <View style={styles.row}>
          <Text style={styles.label}>Método</Text>
          <Text style={styles.value}>{order.metodoEntrega}</Text>
        </View>
      </View>

      {/* PRODUCTOS */}
      <View style={styles.card}>
        <Text style={styles.subtitle}>Productos</Text>

        <FlatList
          data={order.items}
          keyExtractor={(_, i) => i.toString()}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <Text style={styles.itemName}>{item.nombre}</Text>
              <Text style={styles.itemDetail}>
                {item.qty} × ${item.precio}
              </Text>
            </View>
          )}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  header: {
    padding: 18,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTitle: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "900",
  },
  headerSub: {
    color: "#ffe4ef",
    marginTop: 2,
    fontWeight: "700",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  card: {
    backgroundColor: PINK_SOFT,
    borderRadius: 18,
    padding: 14,
    margin: 16,
    marginBottom: 0,
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },

  label: {
    fontWeight: "800",
    color: "#7a1b42",
  },
  value: {
    fontWeight: "700",
    color: "#111827",
  },

  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeTxt: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "900",
    textTransform: "capitalize",
  },

  subtitle: {
    fontWeight: "900",
    color: "#7a1b42",
    marginBottom: 8,
  },

  item: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 10,
    marginBottom: 8,
  },
  itemName: {
    fontWeight: "800",
    color: "#111827",
  },
  itemDetail: {
    color: "#6b7280",
    marginTop: 2,
  },
});

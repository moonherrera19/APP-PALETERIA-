import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { auth, db } from "../../services/firebase";

const DARK = "#7a1b42";
const SOFT = "#ffe6f0";

export default function DeliveryHistory() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const user = auth.currentUser;

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    // ✅ SOLO where → NO requiere índices
    const q = query(
      collection(db, "pedidos"),
      where("repartidorId", "==", user.uid),
      where("estatus", "==", "entregado")
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const arr = snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        }));


        setOrders(arr);
        setLoading(false);
      },
      () => setLoading(false)
    );

    return unsub;
  }, [user]);

  // -----------------------------------------
  // LOADING
  // -----------------------------------------
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={DARK} />
        <Text style={styles.loading}>Cargando historial…</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <View style={styles.container}>
        {/* HEADER */}
        <Text style={styles.title}>Historial</Text>
        <Text style={styles.subtitle}>
          Pedidos entregados por ti
        </Text>

        <FlatList
          data={orders}
          keyExtractor={(x) => x.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
          renderItem={({ item }) => (
            <View style={styles.card}>
              {/* HEADER CARD */}
              <View style={styles.rowBetween}>
                <Text style={styles.orderId}>
                  Pedido #{item.id}
                </Text>

                <View style={styles.badge}>
                  <Ionicons
                    name="checkmark-circle"
                    size={14}
                    color="#16a34a"
                  />
                  <Text style={styles.badgeTxt}>Entregado</Text>
                </View>
              </View>

              {/* TOTAL */}
              <Text style={styles.total}>
                ${item.total?.toFixed(2) ?? "0.00"}
              </Text>

              {/* FECHA */}
              {item.fecha && item.fecha.toDate && (
                <View style={styles.dateRow}>
                  <Ionicons
                    name="time-outline"
                    size={16}
                    color={DARK}
                  />
                  <Text style={styles.dateTxt}>
                    {item.fecha
                      .toDate()
                      .toLocaleDateString("es-MX")}
                  </Text>
                </View>
              )}
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.empty}>
              Aún no tienes pedidos entregados
            </Text>
          }
        />
      </View>
    </SafeAreaView>
  );
}

/* STYLES */
const styles = StyleSheet.create({
  container: { padding: 16 },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loading: {
    marginTop: 10,
    fontWeight: "700",
    color: DARK,
  },

  title: {
    fontSize: 24,
    fontWeight: "900",
    color: DARK,
  },
  subtitle: {
    color: DARK,
    fontWeight: "600",
    marginBottom: 16,
  },

  card: {
    backgroundColor: SOFT,
    padding: 16,
    borderRadius: 18,
    marginBottom: 14,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  orderId: {
    fontWeight: "900",
    color: DARK,
    fontSize: 14,
  },

  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#ecfdf5",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeTxt: {
    color: "#16a34a",
    fontWeight: "900",
    fontSize: 12,
  },

  total: {
    marginTop: 10,
    fontSize: 22,
    fontWeight: "900",
    color: DARK,
  },

  dateRow: {
    marginTop: 6,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dateTxt: {
    color: DARK,
    fontWeight: "600",
  },

  empty: {
    textAlign: "center",
    marginTop: 40,
    fontWeight: "700",
    color: DARK,
    opacity: 0.6,
  },
});

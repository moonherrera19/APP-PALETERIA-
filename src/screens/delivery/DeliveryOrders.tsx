import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { db } from "../../services/firebase";

const DARK = "#7a1b42";
const SOFT = "#ffe6f0";

const STATUS_COLORS: any = {
  preparado: "#3b82f6",
  en_camino: "#f59e0b",
};

export default function DeliveryOrders({ navigation }: any) {
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    // 🔹 Pedidos activos (NO entregados)
    const q = query(
      collection(db, "pedidos"),
      where("estatus", "!=", "entregado")
    );

    const unsub = onSnapshot(q, (snap) => {
      const arr = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
      setOrders(arr);
    });

    return unsub;
  }, []);

  const renderItem = ({ item }: any) => {
    const color = STATUS_COLORS[item.estatus] || DARK;

    return (
      <Pressable
        style={styles.card}
        onPress={() =>
          navigation.navigate("DeliveryOrderDetail", { order: item })
        }
      >
        {/* HEADER */}
        <View style={styles.rowBetween}>
          <Text style={styles.orderId}>Pedido #{item.id}</Text>

          <View style={[styles.badge, { backgroundColor: color }]}>
            <Text style={styles.badgeTxt}>{item.estatus}</Text>
          </View>
        </View>

        {/* INFO */}
        <Text style={styles.infoTxt}>
          Total: ${item.total?.toFixed(2)}
        </Text>

        <View style={styles.viewDetail}>
          <Ionicons name="eye-outline" size={18} color={DARK} />
          <Text style={styles.viewDetailTxt}>Ver detalle</Text>
        </View>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <View style={styles.container}>
        <Text style={styles.title}>Pedidos activos</Text>
        <Text style={styles.subtitle}>
          Pedidos por entregar
        </Text>

        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
          ListEmptyComponent={
            <Text style={styles.empty}>
              No hay pedidos pendientes 🎉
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

  title: {
    fontSize: 24,
    fontWeight: "900",
    color: DARK,
  },
  subtitle: {
    color: DARK,
    marginBottom: 14,
    fontWeight: "600",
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
    flex: 1,
  },

  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeTxt: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 12,
    textTransform: "capitalize",
  },

  infoTxt: {
    color: DARK,
    fontWeight: "600",
    marginTop: 8,
  },

  viewDetail: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 10,
  },
  viewDetailTxt: {
    color: DARK,
    fontWeight: "800",
  },

  empty: {
    textAlign: "center",
    marginTop: 40,
    fontWeight: "700",
    color: DARK,
    opacity: 0.6,
  },
});

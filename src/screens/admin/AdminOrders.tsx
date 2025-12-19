import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  doc,
  updateDoc,
} from "firebase/firestore";
import { Ionicons } from "@expo/vector-icons";
import { db } from "../../services/firebase";

const DARK = "#7a1b42";
const SOFT = "#ffe6f0";

const STATUS_COLORS: any = {
  pendiente: "#f59e0b",
  preparado: "#3b82f6",
  enviado: "#8b5cf6",
  entregado: "#16a34a",
};

const NEXT_STATUS: any = {
  pendiente: "preparado",
  preparado: "enviado",
  enviado: "entregado",
  entregado: "entregado",
};

export default function AdminOrders({ navigation }: any) {
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, "pedidos"), orderBy("fecha", "desc"));
    const unsub = onSnapshot(q, (snap) => {
      setOrders(
        snap.docs.map((d) => ({
          id: d.id,
          estatus: d.data().estatus ?? "pendiente",
          ...d.data(),
        }))
      );
    });
    return unsub;
  }, []);

  // -----------------------------------------
  // AVANZAR ESTATUS
  // -----------------------------------------
  const avanzarEstatus = async (order: any) => {
    const next = NEXT_STATUS[order.estatus];
    if (!next || next === order.estatus) return;

    try {
      await updateDoc(doc(db, "pedidos", order.id), {
        estatus: next,
      });
    } catch (e) {
      console.log("Error actualizando estatus:", e);
    }
  };

  // -----------------------------------------
  // RENDER
  // -----------------------------------------
  const renderItem = ({ item }: any) => {
    const color = STATUS_COLORS[item.estatus] || DARK;

    return (
      <View style={styles.card}>
        {/* HEADER CARD */}
        <View style={styles.rowBetween}>
          <Text style={styles.orderId}>Pedido #{item.id}</Text>
          <View style={[styles.badge, { backgroundColor: color }]}>
            <Text style={styles.badgeTxt}>{item.estatus}</Text>
          </View>
        </View>

        {/* INFO */}
        <Text style={styles.infoTxt}>
          Cliente: {item.cliente || "N/A"}
        </Text>
        <Text style={styles.infoTxt}>
          Total: ${item.total?.toFixed(2)}
        </Text>

        {/* ACCIONES */}
        <View style={styles.actions}>
          <Pressable
            style={styles.detailBtn}
            onPress={() =>
              navigation.navigate("AdminOrderDetail", { order: item })
            }
          >
            <Ionicons name="eye-outline" size={18} color={DARK} />
            <Text style={styles.detailTxt}>Ver detalle</Text>
          </Pressable>

          {item.estatus !== "entregado" && (
            <Pressable
              style={[styles.statusBtn, { borderColor: color }]}
              onPress={() => avanzarEstatus(item)}
            >
              <Text style={[styles.statusBtnTxt, { color }]}>
                Marcar como {NEXT_STATUS[item.estatus]}
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <View style={styles.container}>
        {/* HEADER */}
        <Text style={styles.title}>Pedidos</Text>
        <Text style={styles.subtitle}>
          Gestiona el estado de los pedidos
        </Text>

        <FlatList
          data={orders}
          keyExtractor={(x) => x.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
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
    marginTop: 6,
  },

  actions: {
    marginTop: 14,
  },

  detailBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 10,
  },
  detailTxt: {
    color: DARK,
    fontWeight: "800",
  },

  statusBtn: {
    borderWidth: 2,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
  },
  statusBtnTxt: {
    fontWeight: "900",
    textTransform: "capitalize",
  },
});

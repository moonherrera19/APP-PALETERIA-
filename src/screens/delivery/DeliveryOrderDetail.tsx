import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
} from "react-native";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import { Ionicons } from "@expo/vector-icons";
import { db } from "../../services/firebase";

const DARK = "#7a1b42";
const SOFT = "#ffe6f0";

const STATUS_FLOW: any = {
  preparado: "en_camino",
  en_camino: "entregado",
};

const STATUS_LABELS: any = {
  preparado: "Marcar En Camino",
  en_camino: "Marcar Entregado",
};

const STATUS_COLORS: any = {
  preparado: "#3b82f6",
  en_camino: "#f59e0b",
  entregado: "#16a34a",
};

export default function DeliveryOrderDetail({ route, navigation }: any) {
  const { order } = route.params;

  const [pedido, setPedido] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // 🔹 ESCUCHA EN TIEMPO REAL
  useEffect(() => {
    const ref = doc(db, "pedidos", order.id);
    const unsub = onSnapshot(ref, (snap) => {
      if (!snap.exists()) return;
      setPedido({ id: snap.id, ...snap.data() });
      setLoading(false);
    });

    return unsub;
  }, []);

  const nextStatus = pedido ? STATUS_FLOW[pedido.estatus] : null;

  const actualizarEstatus = async () => {
    if (!nextStatus || !pedido) return;

    try {
      await updateDoc(doc(db, "pedidos", pedido.id), {
        estatus: nextStatus,
      });

      // 👉 Si ya se entregó, regresar a la lista
      if (nextStatus === "entregado") {
        navigation.goBack();
      }
    } catch (e) {
      console.log("Error actualizando pedido:", e);
    }
  };

  if (loading || !pedido) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator size="large" color={DARK} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <View style={styles.container}>
        {/* HEADER */}
        <Text style={styles.title}>Pedido</Text>
        <Text style={styles.subtitle}>#{pedido.id}</Text>

        {/* INFO */}
        <View style={styles.card}>
          <Info label="Cliente" value={pedido.cliente || "Cliente"} />
          <Info label="Total" value={`$${pedido.total?.toFixed(2)}`} />
          <Info label="Estatus" value={pedido.estatus} />

          {pedido.ubicacionEntrega && (
            <Info
              label="Ubicación"
              value={`Lat: ${pedido.ubicacionEntrega.lat}, Lng: ${pedido.ubicacionEntrega.lng}`}
            />
          )}
        </View>

        {/* MAPA */}
        {pedido.ubicacionEntrega && (
          <Pressable
            style={styles.mapBtn}
            onPress={() =>
              navigation.navigate("DeliveryMap", { order: pedido })
            }
          >
            <Ionicons name="map-outline" size={20} color="#fff" />
            <Text style={styles.mapTxt}>Ver en mapa</Text>
          </Pressable>
        )}

        {/* ACCIÓN */}
        {nextStatus ? (
          <Pressable
            style={[
              styles.actionBtn,
              { borderColor: STATUS_COLORS[nextStatus] },
            ]}
            onPress={actualizarEstatus}
          >
            <Ionicons
              name="checkmark-circle-outline"
              size={22}
              color={STATUS_COLORS[nextStatus]}
            />
            <Text
              style={[
                styles.actionTxt,
                { color: STATUS_COLORS[nextStatus] },
              ]}
            >
              {STATUS_LABELS[pedido.estatus]}
            </Text>
          </Pressable>
        ) : (
          <View style={styles.finalBox}>
            <Ionicons name="checkmark-circle" size={24} color="#16a34a" />
            <Text style={styles.finalTxt}>
              Pedido entregado correctamente
            </Text>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}

/* INFO COMPONENT */
function Info({ label, value }: any) {
  return (
    <View style={{ marginBottom: 10 }}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

/* STYLES */
const styles = StyleSheet.create({
  container: { padding: 16 },

  title: {
    fontSize: 26,
    fontWeight: "900",
    color: DARK,
  },
  subtitle: {
    color: DARK,
    fontWeight: "700",
    marginBottom: 16,
  },

  card: {
    backgroundColor: SOFT,
    padding: 16,
    borderRadius: 18,
    marginBottom: 20,
  },

  infoLabel: {
    fontWeight: "700",
    color: DARK,
  },
  infoValue: {
    fontWeight: "900",
    color: DARK,
    fontSize: 16,
  },

  mapBtn: {
    backgroundColor: DARK,
    paddingVertical: 14,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  mapTxt: {
    color: "#fff",
    fontWeight: "900",
  },

  actionBtn: {
    borderWidth: 2,
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  actionTxt: {
    fontWeight: "900",
    fontSize: 16,
  },

  finalBox: {
    backgroundColor: "#ecfdf5",
    padding: 16,
    borderRadius: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  finalTxt: {
    fontWeight: "900",
    color: "#16a34a",
  },
});

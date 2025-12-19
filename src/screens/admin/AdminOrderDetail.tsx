import React, { useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  SafeAreaView,
} from "react-native";
import { doc, updateDoc } from "firebase/firestore";
import { Ionicons } from "@expo/vector-icons";
import { db } from "../../services/firebase";

const DARK = "#7a1b42";
const SOFT = "#ffe6f0";

const STATUS_COLORS: any = {
  confirmado: "#3b82f6",
  preparando: "#f59e0b",
  en_camino: "#8b5cf6",
  entregado: "#16a34a",
};

export default function AdminOrderDetail({ route, navigation }: any) {
  const { order } = route.params;
  const [updating, setUpdating] = useState<string | null>(null);

  const updateStatus = async (estatus: string) => {
    try {
      setUpdating(estatus);
      await updateDoc(doc(db, "pedidos", order.id), { estatus });
      navigation.goBack();
    } catch (e) {
      console.log("Error actualizando estatus:", e);
    } finally {
      setUpdating(null);
    }
  };

  const StatusButton = ({ label, value }: any) => (
    <Pressable
      style={[
        styles.statusBtn,
        { borderColor: STATUS_COLORS[value] },
        updating && { opacity: 0.6 },
      ]}
      onPress={() => updateStatus(value)}
      disabled={!!updating}
    >
      <Ionicons
        name="checkmark-circle-outline"
        size={20}
        color={STATUS_COLORS[value]}
      />
      <Text
        style={[
          styles.statusTxt,
          { color: STATUS_COLORS[value] },
        ]}
      >
        {updating === value ? "Actualizando…" : label}
      </Text>
    </Pressable>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <View style={styles.container}>
        {/* HEADER */}
        <Text style={styles.title}>Detalle del Pedido</Text>
        <Text style={styles.subtitle}>Pedido #{order.id}</Text>

        {/* INFO CARD */}
        <View style={styles.card}>
          <Info label="Cliente" value={order.cliente || "N/A"} />
          <Info label="Total" value={`$${order.total?.toFixed(2)}`} />

          <View style={styles.statusRow}>
            <Text style={styles.infoLabel}>Estatus actual</Text>
            <View
              style={[
                styles.badge,
                {
                  backgroundColor:
                    STATUS_COLORS[order.estatus] || DARK,
                },
              ]}
            >
              <Text style={styles.badgeTxt}>
                {order.estatus}
              </Text>
            </View>
          </View>
        </View>

        {/* ACTIONS */}
        <Text style={styles.section}>Cambiar estatus</Text>

        <StatusButton label="Confirmado" value="confirmado" />
        <StatusButton label="Preparando" value="preparando" />
        <StatusButton label="En camino" value="en_camino" />
        <StatusButton label="Entregado" value="entregado" />
      </View>
    </SafeAreaView>
  );
}

/* COMPONENTES */

function Info({ label, value }: any) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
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
    fontWeight: "700",
    marginBottom: 14,
  },

  card: {
    backgroundColor: SOFT,
    padding: 16,
    borderRadius: 18,
    marginBottom: 20,
  },

  infoRow: {
    marginBottom: 10,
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

  statusRow: {
    marginTop: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeTxt: {
    color: "#fff",
    fontWeight: "900",
    textTransform: "capitalize",
  },

  section: {
    fontWeight: "900",
    color: DARK,
    marginBottom: 10,
  },

  statusBtn: {
    borderWidth: 2,
    borderRadius: 14,
    paddingVertical: 14,
    marginBottom: 10,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  statusTxt: {
    fontWeight: "900",
    textTransform: "capitalize",
  },
});

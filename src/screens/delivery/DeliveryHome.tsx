import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

// Firebase
import { auth, db } from "../../services/firebase";
import { signOut } from "firebase/auth";
import { collection, getDocs, query, where } from "firebase/firestore";

const PINK_2 = "#ec4899";
const PINK_3 = "#be185d";
const DARK = "#7a1b42";

export default function DeliveryHome({ navigation }: any) {
  const user = auth.currentUser;

  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    asignados: 0,
    enCamino: 0,
  });

  // -----------------------------------------
  // CARGAR MÉTRICAS REALES
  // -----------------------------------------
  const loadMetrics = async () => {
    if (!user) return;

    try {
      const q = query(
        collection(db, "pedidos"),
        where("repartidorId", "==", user.uid)
      );

      const snap = await getDocs(q);

      let asignados = 0;
      let enCamino = 0;

      snap.forEach((d) => {
        const data = d.data();
        if (data.estatus === "preparado") asignados++;
        if (data.estatus === "en_camino") enCamino++;
      });

      setMetrics({ asignados, enCamino });
    } catch (e) {
      console.log("Error cargando métricas repartidor:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMetrics();
  }, []);

  // -----------------------------------------
  // CERRAR SESIÓN (CON CONFIRMACIÓN)
  // -----------------------------------------
  const handleLogout = () => {
    Alert.alert(
      "Cerrar sesión",
      "¿Seguro que deseas cerrar sesión?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Salir",
          style: "destructive",
          onPress: async () => {
            await signOut(auth);
            navigation.replace("Login");
          },
        },
      ]
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      {/* HEADER */}
      <LinearGradient colors={[PINK_2, PINK_3]} style={styles.header}>
        <Text style={styles.brand}>Repartidor</Text>
        <Text style={styles.subBrand}>Panel principal</Text>

        <Pressable style={styles.logoutBtn} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={22} color="#fff" />
        </Pressable>
      </LinearGradient>

      {/* MÉTRICAS */}
      <View style={styles.metrics}>
        {loading ? (
          <ActivityIndicator size="large" color={PINK_3} />
        ) : (
          <>
            <View style={styles.metricCard}>
              <Text style={styles.metricNumber}>{metrics.asignados}</Text>
              <Text style={styles.metricLabel}>Asignados</Text>
            </View>

            <View style={styles.metricCard}>
              <Text style={styles.metricNumber}>{metrics.enCamino}</Text>
              <Text style={styles.metricLabel}>En camino</Text>
            </View>
          </>
        )}
      </View>

      {/* ACCIONES */}
      <View style={styles.container}>
        <Pressable
          style={styles.card}
          onPress={() => navigation.navigate("DeliveryOrders")}
        >
          <Ionicons name="bicycle" size={32} color={DARK} />
          <Text style={styles.cardTitle}>Pedidos asignados</Text>
        </Pressable>

        <Pressable
          style={styles.card}
          onPress={() => navigation.navigate("DeliveryHistory")}
        >
          <Ionicons name="time-outline" size={32} color={DARK} />
          <Text style={styles.cardTitle}>Historial</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 60,
    paddingBottom: 24,
    alignItems: "center",
    position: "relative",
  },
  brand: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "900",
  },
  subBrand: {
    color: "#ffe4ef",
    fontWeight: "700",
  },

  logoutBtn: {
    position: "absolute",
    right: 16,
    top: 60,
  },

  metrics: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 16,
  },
  metricCard: {
    width: "48%",
    backgroundColor: "#ffe6f0",
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  metricNumber: {
    fontSize: 26,
    fontWeight: "900",
    color: DARK,
  },
  metricLabel: {
    fontWeight: "700",
    color: DARK,
  },

  container: {
    padding: 20,
  },
  card: {
    backgroundColor: "#ffe6f0",
    padding: 20,
    borderRadius: 16,
    marginBottom: 14,
    alignItems: "center",
  },
  cardTitle: {
    fontWeight: "800",
    color: DARK,
    marginTop: 6,
  },
});

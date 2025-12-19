import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

// Firebase
import { auth, db } from "../../services/firebase";
import { signOut } from "firebase/auth";
import { collection, getDocs } from "firebase/firestore";

const PINK = "#ec4899";
const DARK = "#7a1b42";
const SOFT = "#ffe6f0";

export default function AdminHome({ navigation }: any) {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    pedidos: 0,
    pedidosPendientes: 0,
    productos: 0,
    usuarios: 0,
  });

  // 🔥 CARGAR MÉTRICAS REALES
  const loadMetrics = async () => {
    try {
      const pedidosSnap = await getDocs(collection(db, "pedidos"));
      const productosSnap = await getDocs(collection(db, "productos"));
      const usuariosSnap = await getDocs(collection(db, "usuarios"));

      let pendientes = 0;

      pedidosSnap.forEach((doc) => {
        if (doc.data().estatus === "pendiente") {
          pendientes++;
        }
      });

      setMetrics({
        pedidos: pedidosSnap.size,
        pedidosPendientes: pendientes,
        productos: productosSnap.size,
        usuarios: usuariosSnap.size,
      });
    } catch (error) {
      console.log("Error cargando métricas:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMetrics();
  }, []);

  // 🔐 LOGOUT
  const handleLogout = async () => {
    await signOut(auth);
    navigation.replace("Login");
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* HEADER */}
        <LinearGradient colors={[PINK, "#be185d"]} style={styles.header}>
          <Text style={styles.brand}>Panel Admin</Text>
          <Text style={styles.subBrand}>La Michoacana</Text>

          <Pressable style={styles.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color="#fff" />
            <Text style={styles.logoutTxt}>Cerrar sesión</Text>
          </Pressable>
        </LinearGradient>

        {/* MÉTRICAS */}
        <View style={styles.metricsContainer}>
          {loading ? (
            <ActivityIndicator size="large" color={PINK} />
          ) : (
            <>
              <Metric label="Pedidos" value={metrics.pedidos} />
              <Metric label="Pendientes" value={metrics.pedidosPendientes} />
              <Metric label="Productos" value={metrics.productos} />
              <Metric label="Usuarios" value={metrics.usuarios} />
            </>
          )}
        </View>

        {/* MENÚ */}
        <View style={styles.menu}>
          <MenuCard
            icon="receipt"
            title="Pedidos"
            onPress={() => navigation.navigate("AdminOrders")}
          />
          <MenuCard
            icon="ice-cream"
            title="Productos"
            onPress={() => navigation.navigate("AdminProducts")}
          />
          <MenuCard
            icon="people"
            title="Usuarios"
            onPress={() => navigation.navigate("AdminUsers")}
          />
          <MenuCard
            icon="stats-chart"
            title="Reportes"
            onPress={() => navigation.navigate("AdminReports")}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/* COMPONENTES */

function Metric({ label, value }: any) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricNumber}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

function MenuCard({ icon, title, onPress }: any) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <Ionicons name={icon} size={32} color={DARK} />
      <Text style={styles.cardTitle}>{title}</Text>
    </Pressable>
  );
}

/* STYLES */

const styles = StyleSheet.create({
  header: {
    paddingTop: 20,
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  brand: { color: "#fff", fontSize: 30, fontWeight: "900" },
  subBrand: { color: "#ffe4ef", fontWeight: "700", marginTop: 2 },

  logoutBtn: {
    position: "absolute",
    right: 16,
    top: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  logoutTxt: { color: "#fff", fontWeight: "700" },

  metricsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    padding: 16,
    justifyContent: "space-between",
    marginTop: -20,
  },
  metricCard: {
    width: "48%",
    backgroundColor: SOFT,
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    alignItems: "center",
  },
  metricNumber: {
    fontSize: 28,
    fontWeight: "900",
    color: DARK,
  },
  metricLabel: {
    fontWeight: "700",
    color: DARK,
    marginTop: 4,
  },

  menu: { padding: 16 },
  card: {
    backgroundColor: SOFT,
    padding: 20,
    borderRadius: 18,
    marginBottom: 14,
    alignItems: "center",
  },
  cardTitle: {
    fontWeight: "800",
    color: DARK,
    marginTop: 6,
  },
});

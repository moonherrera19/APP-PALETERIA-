import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  SafeAreaView,
} from "react-native";
import { collection, getDocs } from "firebase/firestore";
import { Ionicons } from "@expo/vector-icons";
import { db } from "../../services/firebase";

const PINK = "#ec4899";
const DARK = "#7a1b42";
const SOFT = "#ffe6f0";
const BG = "#fff";

export default function AdminReports() {
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    pedidos: 0,
    pendientes: 0,
    ingresos: 0,
    productos: 0,
    usuarios: 0,
  });

  const loadData = async () => {
    try {
      const pedidosSnap = await getDocs(collection(db, "pedidos"));
      const productosSnap = await getDocs(collection(db, "productos"));
      const usuariosSnap = await getDocs(collection(db, "usuarios"));

      let pendientes = 0;
      let ingresos = 0;

      pedidosSnap.forEach((d) => {
        const data = d.data();
        ingresos += data.total || 0;
        if (data.estatus === "pendiente") pendientes++;
      });

      setMetrics({
        pedidos: pedidosSnap.size,
        pendientes,
        ingresos,
        productos: productosSnap.size,
        usuarios: usuariosSnap.size,
      });
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={PINK} />
        <Text style={styles.loadingTxt}>Cargando reportes…</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.title}>Reportes Generales</Text>
          <Text style={styles.subtitle}>
            Resumen del estado actual del sistema
          </Text>
        </View>

        {/* MÉTRICAS */}
        <View style={styles.grid}>
          <Card icon="receipt" label="Pedidos" value={metrics.pedidos} />
          <Card icon="time" label="Pendientes" value={metrics.pendientes} />
          <Card icon="ice-cream" label="Productos" value={metrics.productos} />
          <Card icon="people" label="Usuarios" value={metrics.usuarios} />
        </View>

        {/* INGRESOS */}
        <View style={styles.bigCard}>
          <Ionicons name="cash" size={28} color={DARK} />
          <Text style={styles.bigLabel}>Ingresos Totales</Text>
          <Text style={styles.bigValue}>
            ${metrics.ingresos.toFixed(2)}
          </Text>
        </View>

        {/* ESTADO DE PEDIDOS */}
        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Estado de pedidos</Text>

          <Bar
            label="Pendientes"
            value={metrics.pendientes}
            total={metrics.pedidos}
            color="#f59e0b"
          />
          <Bar
            label="Completados"
            value={metrics.pedidos - metrics.pendientes}
            total={metrics.pedidos}
            color="#16a34a"
          />

          {metrics.pedidos === 0 && (
            <Text style={styles.empty}>
              Aún no hay pedidos registrados.
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/* COMPONENTES */

function Card({ label, value, icon }: any) {
  return (
    <View style={styles.card}>
      <Ionicons name={icon} size={26} color={DARK} />
      <Text style={styles.cardValue}>{value}</Text>
      <Text style={styles.cardLabel}>{label}</Text>
    </View>
  );
}

function Bar({ label, value, total, color }: any) {
  const percent = total === 0 ? 0 : (value / total) * 100;

  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.barLabel}>
        {label}: {value}
      </Text>
      <View style={styles.barBg}>
        <View
          style={[
            styles.barFill,
            { width: `${percent}%`, backgroundColor: color },
          ]}
        />
      </View>
    </View>
  );
}

/* STYLES */

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: BG },

  container: { flex: 1, backgroundColor: BG },

  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 20,
  },

  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  loadingTxt: { marginTop: 10, color: DARK, fontWeight: "700" },

  title: { fontSize: 26, fontWeight: "900", color: DARK },
  subtitle: { color: DARK, marginTop: 4 },

  grid: {
    paddingHorizontal: 16,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },

  card: {
    width: "48%",
    backgroundColor: SOFT,
    paddingVertical: 22,
    borderRadius: 18,
    marginBottom: 14,
    alignItems: "center",
  },
  cardValue: {
    fontSize: 28,
    fontWeight: "900",
    color: DARK,
    marginTop: 6,
  },
  cardLabel: { fontWeight: "700", color: DARK },

  bigCard: {
    marginHorizontal: 16,
    backgroundColor: SOFT,
    padding: 26,
    borderRadius: 22,
    alignItems: "center",
    marginTop: 10,
  },
  bigLabel: { fontWeight: "700", color: DARK, marginTop: 8 },
  bigValue: { fontSize: 34, fontWeight: "900", color: DARK },

  sectionCard: {
    margin: 16,
    backgroundColor: SOFT,
    padding: 18,
    borderRadius: 20,
  },

  sectionTitle: {
    fontWeight: "900",
    color: DARK,
    marginBottom: 12,
    fontSize: 16,
  },

  barLabel: { fontWeight: "700", color: DARK, marginBottom: 6 },
  barBg: {
    height: 12,
    backgroundColor: "#f3d0df",
    borderRadius: 10,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 10,
  },

  empty: {
    marginTop: 10,
    textAlign: "center",
    fontStyle: "italic",
    color: DARK,
  },
});

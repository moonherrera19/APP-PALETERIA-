import React, { useMemo, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  SafeAreaView,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import * as Location from "expo-location";
import {
  startTracking,
  stopTracking,
  setOrderGeofences,
  clearGeofences,
} from "../services/tracking";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { CustomerStackParamList } from "../navigation/CustomerStack";

type Props = NativeStackScreenProps<CustomerStackParamList, "Tracking">;

const PINK_2 = "#ec4899";
const PINK_3 = "#be185d";
const CARD_BG = "#ffffff";
const SURFACE = "#ffe6f0";
const PINK_BORDER = "#f3c1d4";
const BG_SOFT = "#fef2f7";

type OrderStatus =
  | "Pendientes"
  | "En Preparación"
  | "Listo para Recoger"
  | "Entregado";

type Order = {
  id: string;
  folio: string;
  client: string;
  total: number;
  status: OrderStatus;
};

const STATUS_STEPS: OrderStatus[] = [
  "Pendientes",
  "En Preparación",
  "Listo para Recoger",
  "Entregado",
];

const STATUS_COLOR: Record<OrderStatus, string> = {
  Pendientes: "#f59e0b",
  "En Preparación": "#a855f7",
  "Listo para Recoger": "#3b82f6",
  Entregado: "#10b981",
};

// Mock (cámbialo por tu fetch)
const MOCK: Order[] = [
  { id: "2024-MX-1237", folio: "PAL-2025-001", client: "Juan Pérez", total: 185, status: "Pendientes" },
  { id: "2024-MX-1238", folio: "PAL-2025-002", client: "Ana Ruiz", total: 120, status: "Pendientes" },
  { id: "2024-MX-1239", folio: "PAL-2025-003", client: "María Gómez", total: 220, status: "En Preparación" },
  { id: "2024-MX-1240", folio: "PAL-2025-004", client: "Luis Díaz", total: 90, status: "Listo para Recoger" },
  { id: "2024-MX-1241", folio: "PAL-2025-005", client: "Sofía León", total: 150, status: "Entregado" },
];

export default function TrackingScreen({ route, navigation }: Props) {
  const { folio } = route.params;

  const order = useMemo(() => {
    return (
      MOCK.find((o) => o.folio === folio) || {
        id: folio,
        folio,
        client: "Desconocido",
        total: 0,
        status: "Pendientes" as OrderStatus,
      }
    );
  }, [folio]);

  const activeIndex = STATUS_STEPS.indexOf(order.status);
  const statusColor = STATUS_COLOR[order.status];

  // ====== Estado para rastreo ======
  const [isTracking, setIsTracking] = useState(false);
  const [pos, setPos] = useState<Location.LocationObject | null>(null);

  // IDs para el rastreo real (ajusta con tus IDs reales)
  const ORDER_ID = order.id;             // usa el id del pedido activo
  const COURIER_ID = "repartidor-001";   // reemplaza por el UID del repartidor logueado

  // Mostrar posición en UI (foreground)
  useEffect(() => {
    let sub: Location.LocationSubscription | null = null;
    (async () => {
      const fg = await Location.getForegroundPermissionsAsync();
      if (fg.status === "granted") {
        sub = await Location.watchPositionAsync(
          { accuracy: Location.Accuracy.Balanced, distanceInterval: 5 },
          setPos
        );
      }
    })();
    return () => sub?.remove();
  }, []);

  const onStartTracking = async () => {
    try {
      await startTracking(ORDER_ID, COURIER_ID);
      // Geocercas demo — reemplaza con tus coords reales
      await setOrderGeofences(ORDER_ID, COURIER_ID, {
        store: { lat: 20.6736, lng: -103.344, radius: 120 },
        client: { id: "C001", lat: 20.6801, lng: -103.3502, radius: 100 },
      });
      setIsTracking(true);
    } catch (e) {
      console.log("No se pudo iniciar el rastreo:", e);
    }
  };

  const onStopTracking = async () => {
    try {
      await stopTracking();
      await clearGeofences();
    } finally {
      setIsTracking(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: BG_SOFT }}>
      {/* Header */}
      <LinearGradient
        colors={[PINK_3, PINK_2]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Text style={styles.brand}>LA{"\n"}MICHOACANA</Text>
        <Text style={styles.subBrand}>Seguimiento de Pedido</Text>
      </LinearGradient>

      {/* Contenido scrolleable */}
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Folio: {order.folio}</Text>

        {/* Resumen */}
        <View style={[styles.card, { borderLeftColor: statusColor }]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>Pedido #{order.id}</Text>
            <Text style={styles.cardLine}>Cliente: {order.client}</Text>
            <Text style={styles.cardLine}>Total: ${order.total.toFixed(2)}</Text>
            <View style={[styles.chip, { borderColor: statusColor }]}>
              <View style={[styles.dot, { backgroundColor: statusColor }]} />
              <Text style={[styles.chipTxt, { color: statusColor }]}>{order.status}</Text>
            </View>
          </View>
        </View>

        {/* Timeline */}
        <View style={styles.timelineWrap}>
          {STATUS_STEPS.map((step, index) => {
            const done = index <= activeIndex;
            const next = index === activeIndex + 1;
            const circle = done ? statusColor : "#e5e7eb";
            const line =
              index === STATUS_STEPS.length - 1 ? "transparent" : done ? statusColor : "#e5e7eb";

            return (
              <View key={step} style={styles.stepRow}>
                <View style={styles.stepLeft}>
                  <View
                    style={[
                      styles.circle,
                      { borderColor: circle, backgroundColor: done ? circle : "#fff" },
                    ]}
                  />
                  <View style={[styles.line, { backgroundColor: line }]} />
                </View>
                <View style={styles.stepRight}>
                  <Text style={[styles.stepTitle, done && { color: "#111827" }]}>{step}</Text>
                  <Text style={styles.stepHint}>
                    {index === 0 && "Tu pedido fue recibido correctamente."}
                    {index === 1 && "Estamos preparando tus productos."}
                    {index === 2 && "Listo para recoger en mostrador."}
                    {index === 3 && "Pedido entregado. ¡Gracias!"}
                  </Text>
                  {next && (
                    <Text style={styles.nextHint}>
                      Próximo: {STATUS_STEPS[index].toLowerCase()}
                    </Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        {/* --- Rastreo en vivo --- */}
        <View style={[styles.card, { borderLeftColor: "#111827" }]}>
          <Text style={styles.cardTitle}>Rastreo del repartidor</Text>
          <Text style={styles.cardLine}>
            Estado de rastreo: {isTracking ? "🟢 Activo" : "🔴 Detenido"}
          </Text>
          {pos && (
            <Text style={styles.cardLine}>
              Última posición: {pos.coords.latitude.toFixed(6)}, {pos.coords.longitude.toFixed(6)}
            </Text>
          )}

          <View style={{ flexDirection: "row", gap: 12, marginTop: 12 }}>
            <Pressable style={styles.btnGhost} onPress={onStartTracking}>
              <Text style={styles.btnGhostTxt}>Iniciar rastreo</Text>
            </Pressable>
            <Pressable style={styles.btnPrimary} onPress={onStopTracking}>
              <Text style={styles.btnPrimaryTxt}>Detener rastreo</Text>
            </Pressable>
          </View>

          {/* NUEVO: botón para abrir el mapa en tiempo real */}
          <View style={{ marginTop: 12 }}>
            <Pressable
              style={[styles.btnPrimary, { backgroundColor: PINK_3 }]}
              onPress={() => navigation.navigate("OrderLiveMap", { orderId: order.id })}
            >
              <Text style={styles.btnPrimaryTxt}>Abrir mapa en tiempo real</Text>
            </Pressable>
          </View>
        </View>

        {/* Espaciador para que la botonera no tape nada */}
        <View style={{ height: 16 }} />

        {/* Botonera inferior */}
        <View style={styles.actions}>
          <Pressable style={styles.btnGhost} onPress={() => navigation.goBack()}>
            <Text style={styles.btnGhostTxt}>Volver</Text>
          </Pressable>
          <Pressable
            style={styles.btnPrimary}
            onPress={() => navigation.navigate("OrderDetail", { orderId: order.id })}
          >
            <Text style={styles.btnPrimaryTxt}>Ver detalle</Text>
          </Pressable>
        </View>

        {/* Padding extra para que no se superponga con el tab bar */}
        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

/* ===== estilos ===== */
const styles = StyleSheet.create({
  header: {
    paddingTop: 18,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  brand: {
    color: "#fff",
    fontSize: 26,
    fontWeight: "900",
    textAlign: "center",
    lineHeight: 26,
    textShadowColor: "rgba(0,0,0,0.2)",
    textShadowRadius: 6,
  },
  subBrand: {
    color: "#ffe4ef",
    textAlign: "center",
    fontWeight: "700",
    marginTop: 6,
  },

  content: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 0,
  },

  title: {
    fontSize: 20,
    fontWeight: "900",
    color: "#7a1b42",
    textAlign: "center",
    marginBottom: 12,
  },

  card: {
    backgroundColor: CARD_BG,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: PINK_BORDER,
    borderLeftWidth: 4,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  cardTitle: { fontWeight: "800", color: "#7a1b42", marginBottom: 4 },
  cardLine: { color: "#374151", marginTop: 2 },
  chip: {
    alignSelf: "flex-start",
    marginTop: 8,
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
  },
  chipTxt: { fontSize: 12, fontWeight: "700" },
  dot: { width: 8, height: 8, borderRadius: 999, marginRight: 6 },

  timelineWrap: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: PINK_BORDER,
    backgroundColor: "#fff",
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  stepRow: { flexDirection: "row", paddingVertical: 12 },
  stepLeft: { width: 32, alignItems: "center" },
  circle: {
    width: 14,
    height: 14,
    borderRadius: 999,
    borderWidth: 2,
    marginTop: 2,
  },
  line: {
    width: 2,
    flex: 1,
    marginTop: 4,
    marginBottom: -4,
  },
  stepRight: { flex: 1, paddingLeft: 8 },
  stepTitle: { fontWeight: "800", color: "#6b7280" },
  stepHint: { color: "#6b7280", marginTop: 2 },
  nextHint: { color: "#7a1b42", marginTop: 6, fontWeight: "700" },

  actions: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    gap: 12,
  },
  btnGhost: {
    backgroundColor: SURFACE,
    borderColor: PINK_2,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 999,
  },
  btnGhostTxt: { color: PINK_3, fontWeight: "900" },
  btnPrimary: {
    backgroundColor: "#111827",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 999,
  },
  btnPrimaryTxt: { color: "#fff", fontWeight: "900" },
});

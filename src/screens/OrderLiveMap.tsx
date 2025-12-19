// src/screens/OrderLiveMap.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import MapView, { Marker, Polyline, LatLng } from "react-native-maps";
import type { NativeStackScreenProps } from "@react-navigation/native-stack";
import type { CustomerStackParamList } from "../navigation/CustomerStack";
import { doc, onSnapshot, collection, query, orderBy, limit, getDoc } from "firebase/firestore";
import { db } from "../services/firebase"; // ajusta la ruta si tu firebase.ts vive en otra carpeta

type Props = NativeStackScreenProps<CustomerStackParamList, "OrderLiveMap">;

type OrderDoc = {
  store?: { lat: number; lng: number; name?: string };
  client?: { lat: number; lng: number; name?: string };
  status?: string;
  courierId?: string;
};

type LocDoc = {
  lat: number;
  lng: number;
  ts: number; // epoch ms (o convierte Timestamp a ms)
};

const PINK = "#ec4899";
const PINK_DARK = "#be185d";

export default function OrderLiveMap({ route }: Props) {
  const { orderId } = route.params;
  const mapRef = useRef<MapView>(null);

  const [order, setOrder] = useState<OrderDoc | null>(null);
  const [track, setTrack] = useState<LatLng[]>([]);
  const [lastTs, setLastTs] = useState<number | null>(null);

  // 1) Traer order (tienda/cliente)
  useEffect(() => {
    const ref = doc(db, "orders", orderId);
    const unsub = onSnapshot(ref, (snap) => {
      const d = snap.data() as OrderDoc | undefined;
      setOrder(d ?? null);
    });
    return unsub;
  }, [orderId]);

  // 2) Stream de locations (ruta)
  useEffect(() => {
    const ref = collection(db, "orders", orderId, "locations");
    const q = query(ref, orderBy("ts", "asc"));
    const unsub = onSnapshot(q, (ss) => {
      const pts: LatLng[] = [];
      let last: number | null = null;
      ss.forEach((doc) => {
        const d = doc.data() as any;
        const lat = typeof d.lat === "number" ? d.lat : d.lat?.toNumber?.();
        const lng = typeof d.lng === "number" ? d.lng : d.lng?.toNumber?.();
        const ts =
          typeof d.ts === "number"
            ? d.ts
            : d.ts?.toMillis
            ? d.ts.toMillis()
            : Date.now();
        if (isFinite(lat) && isFinite(lng)) {
          pts.push({ latitude: lat, longitude: lng });
          last = ts;
        }
      });
      setTrack(pts);
      setLastTs(last);
    });
    return unsub;
  }, [orderId]);

  const courier = useMemo<LatLng | null>(() => {
    if (track.length === 0) return null;
    return track[track.length - 1];
  }, [track]);

  const store = useMemo<LatLng | null>(() => {
    if (!order?.store) return null;
    return { latitude: order.store.lat, longitude: order.store.lng };
  }, [order]);

  const client = useMemo<LatLng | null>(() => {
    if (!order?.client) return null;
    return { latitude: order.client.lat, longitude: order.client.lng };
  }, [order]);

  // Fit automático cuando haya puntos o referencias
  useEffect(() => {
    const coords = [
      ...(store ? [store] : []),
      ...(client ? [client] : []),
      ...track,
    ];
    if (coords.length > 0 && mapRef.current) {
      setTimeout(() => {
        mapRef.current?.fitToCoordinates(coords, {
          edgePadding: { top: 80, bottom: 80, left: 80, right: 80 },
          animated: true,
        });
      }, 250);
    }
  }, [store, client, track]);

  const initialRegion = useMemo(() => {
    const center =
      courier ?? store ?? client ?? { latitude: 19.4326, longitude: -99.1332 }; // CDMX fallback
    return {
      latitude: center.latitude,
      longitude: center.longitude,
      latitudeDelta: 0.02,
      longitudeDelta: 0.02,
    };
  }, [courier, store, client]);

  return (
    <View style={styles.container}>
      <MapView ref={mapRef} style={StyleSheet.absoluteFillObject} initialRegion={initialRegion}>
        {track.length > 1 && (
          <Polyline
            coordinates={track}
            strokeWidth={5}
            strokeColor={PINK}
          />
        )}

        {store && (
          <Marker coordinate={store} title={order?.store?.name ?? "Tienda"} description="Origen" />
        )}

        {client && (
          <Marker coordinate={client} title={order?.client?.name ?? "Cliente"} description="Destino" />
        )}

        {courier && (
          <Marker
            coordinate={courier}
            title="Repartidor"
            description={lastTs ? new Date(lastTs).toLocaleString() : "En ruta"}
            pinColor={PINK_DARK}
          />
        )}
      </MapView>

      <View style={styles.badge}>
        <Text style={styles.title}>Orden: {orderId}</Text>
        <Text style={styles.row}>
          Estado: <Text style={styles.bold}>{order?.status ?? "—"}</Text>
        </Text>
        <Text style={styles.row}>
          Puntos: <Text style={styles.bold}>{track.length}</Text>
        </Text>
        <Text style={styles.row}>
          Último:{" "}
          <Text style={styles.bold}>
            {lastTs ? new Date(lastTs).toLocaleTimeString() : "—"}
          </Text>
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  badge: {
    position: "absolute",
    top: 16,
    left: 16,
    right: 16,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.95)",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  title: { fontWeight: "700", marginBottom: 6, color: "#111" },
  row: { color: "#222", marginTop: 2 },
  bold: { fontWeight: "700" },
});

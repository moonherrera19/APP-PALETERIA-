// src/services/tracking.ts
import * as Location from "expo-location";
import { BG_LOCATION_TASK, setTrackingContext } from "../background/locationTask";
import { BG_GEOFENCE_TASK, setGeofenceContext } from "../background/geofenceTask";

export async function startTracking(orderId: string, courierId: string) {
  // Vincula IDs del pedido y repartidor
  setTrackingContext(orderId, courierId);

  // Pide permisos
  const fg = await Location.requestForegroundPermissionsAsync();
  if (fg.status !== "granted") {
    throw new Error("Se necesita permiso de ubicación para continuar.");
  }

  await Location.requestBackgroundPermissionsAsync();

  // Evita duplicados
  const running = await Location.hasStartedLocationUpdatesAsync(BG_LOCATION_TASK);
  if (running) {
    await Location.stopLocationUpdatesAsync(BG_LOCATION_TASK);
  }

  // Inicia la tarea en segundo plano
  await Location.startLocationUpdatesAsync(BG_LOCATION_TASK, {
    accuracy: Location.Accuracy.High,
    timeInterval: 5000, // cada 5s
    distanceInterval: 10, // o cada 10m
    pausesUpdatesAutomatically: true,
    showsBackgroundLocationIndicator: true,
    foregroundService: {
      notificationTitle: "Rastreo activo",
      notificationBody: "Monitoreamos tu ruta de entrega.",
    },
    activityType: Location.ActivityType.AutomotiveNavigation,
  });
}

export async function stopTracking() {
  const hasStarted = await Location.hasStartedLocationUpdatesAsync(BG_LOCATION_TASK);
  if (hasStarted) {
    await Location.stopLocationUpdatesAsync(BG_LOCATION_TASK);
  }
}

export async function setOrderGeofences(
  orderId: string,
  courierId: string,
  params: {
    store: { lat: number; lng: number; radius?: number };
    client: { lat: number; lng: number; radius?: number; id?: string };
  }
) {
  setGeofenceContext(orderId, courierId);

  await Location.startGeofencingAsync(BG_GEOFENCE_TASK, [
    {
      identifier: "TIENDA",
      latitude: params.store.lat,
      longitude: params.store.lng,
      radius: params.store.radius ?? 120,
    },
    {
      identifier: `CLIENTE_${params.client.id ?? "GEN"}`,
      latitude: params.client.lat,
      longitude: params.client.lng,
      radius: params.client.radius ?? 100,
    },
  ]);
}

export async function clearGeofences() {
  try {
    await Location.stopGeofencingAsync(BG_GEOFENCE_TASK);
  } catch {
    // Si no existían, no pasa nada
  }
}

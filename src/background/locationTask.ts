// src/background/locationTask.ts
import * as TaskManager from 'expo-task-manager';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import * as geofire from 'geofire-common';
import { db } from '../lib/firebase';

// IDs temporales para la demo. Luego los pasamos por contexto.
let ORDER_ID = 'pedido-ABC';
let COURIER_ID = 'repartidor-123';
export const setTrackingContext = (orderId: string, courierId: string) => {
  ORDER_ID = orderId;
  COURIER_ID = courierId;
};

export const BG_LOCATION_TASK = 'BG_LOCATION_TASK';

TaskManager.defineTask(BG_LOCATION_TASK, async ({ data, error }) => {
  if (error) {
    console.warn('BG task error', error);
    return;
  }
  const { locations } = (data as any) ?? {};
  if (!locations?.length) return;

  const last = locations[locations.length - 1];
  const { latitude, longitude, accuracy, speed, heading } = last.coords;
  const geohash = geofire.geohashForLocation([latitude, longitude]);

  try {
    await addDoc(collection(db, 'orders', ORDER_ID, 'locations'), {
      courierId: COURIER_ID,
      lat: latitude,
      lng: longitude,
      accuracy,
      speed,
      heading,
      geohash,
      ts: serverTimestamp()
    });
  } catch (e) {
    // Firestore hace que offline y sincroniza cuando regrese la red
    console.log('No se pudo guardar en Firestore ahora (offline). Se sincroniza después.');
  }
});

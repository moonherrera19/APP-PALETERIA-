// src/background/geofenceTask.ts
import * as TaskManager from 'expo-task-manager';
import { addDoc, collection, doc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';

export const BG_GEOFENCE_TASK = 'BG_GEOFENCE_TASK';

let ORDER_ID = 'pedido-ABC';
let COURIER_ID = 'repartidor-123';
export const setGeofenceContext = (orderId: string, courierId: string) => {
  ORDER_ID = orderId;
  COURIER_ID = courierId;
};

TaskManager.defineTask(BG_GEOFENCE_TASK, async ({ data, error }) => {
  if (error) return;
  const { eventType, region } = (data as any) ?? {};
  const status = eventType === 1 ? 'ENTER' : eventType === 2 ? 'EXIT' : 'UNKNOWN';
  const regionId = region?.identifier ?? 'UNKNOWN';

  await addDoc(collection(db, 'orders', ORDER_ID, 'geofenceEvents'), {
    courierId: COURIER_ID,
    regionId,
    status, // ENTER | EXIT
    ts: serverTimestamp()
  });

  // Ejemplo: si entra al cliente, marcamos estado
  if (regionId.startsWith('CLIENTE_') && status === 'ENTER') {
    await updateDoc(doc(db, 'orders', ORDER_ID), { status: 'arribo_cliente' });
  }
});

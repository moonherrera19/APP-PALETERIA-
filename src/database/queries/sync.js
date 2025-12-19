import { db } from "../db";

// uploadFunc: función asíncrona que sube pedidos a Firebase
export const syncPedidos = async (uploadFunc) => {
  try {
    // 1️⃣ Obtener pedidos no enviados
    const pedidos = db.getAllSync(`
      SELECT * FROM pedidos WHERE enviado = 0
    `);

    // 2️⃣ Subir uno por uno
    for (let pedido of pedidos) {
      const firebaseId = await uploadFunc(pedido);

      // 3️⃣ Marcar como enviado
      db.runSync(
        `UPDATE pedidos SET enviado = 1, firebaseId = ? WHERE id = ?`,
        [firebaseId, pedido.id]
      );
    }

    return true;
  } catch (error) {
    console.log("ERROR syncPedidos:", error);
    return false;
  }
};

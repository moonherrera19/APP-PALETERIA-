import { db } from "../db";

export const saveOrderDB = (order) => {
  try {
    const result = db.runSync(
      `INSERT INTO pedidos
       (fecha, cliente, telefono, email, entrega, calle, colonia, notas, metodoPago, subtotal, total, productos, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        order.fecha,
        order.cliente,
        order.telefono,
        order.email,
        order.entrega,
        order.calle,
        order.colonia,
        order.notas,
        order.metodoPago,
        order.subtotal,
        order.total,
        JSON.stringify(order.productos), // productos en JSON
        order.estado,
      ]
    );

    return result; // Puede contener insertId y rowCount
  } catch (error) {
    console.log("ERROR saveOrderDB:", error);
    throw error;
  }
};

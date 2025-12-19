import { db } from "../db";

// =============================
// Obtener carrito
// =============================
export const getCartDB = (callback) => {
  try {
    const rows = db.getAllSync(`
      SELECT
        c.productoId,
        c.cantidad,
        p.nombre,
        p.precio,
        p.imagen,
        p.categoria
      FROM carrito c
      JOIN productos p ON p.id = c.productoId
    `);

    const data = rows.map((r) => ({
      producto: {
        id: r.productoId,
        nombre: r.nombre,
        precio: r.precio,
        imagen: r.imagen,
        categoria: r.categoria,
      },
      qty: r.cantidad,
    }));

    callback(data);
  } catch (error) {
    console.log("ERROR getCartDB:", error);
  }
};

// =============================
// Agregar producto
// =============================
export const addToCartDB = (prod) => {
  try {
    db.runSync(
      `INSERT INTO carrito (productoId, cantidad)
       VALUES (?, 1)
       ON CONFLICT(productoId)
       DO UPDATE SET cantidad = cantidad + 1`,
      [prod.id]
    );
  } catch (error) {
    console.log("ERROR addToCartDB:", error);
  }
};

// =============================
// Incrementar cantidad
// =============================
export const incCartDB = (id) => {
  try {
    db.runSync(
      `UPDATE carrito SET cantidad = cantidad + 1 WHERE productoId = ?`,
      [id]
    );
  } catch (error) {
    console.log("ERROR incCartDB:", error);
  }
};

// =============================
// Decrementar cantidad
// =============================
export const decCartDB = (id) => {
  try {
    db.runSync(
      `UPDATE carrito SET cantidad = cantidad - 1 WHERE productoId = ?`,
      [id]
    );

    // Borra si quedó en 0
    db.runSync(
      `DELETE FROM carrito WHERE cantidad <= 0 AND productoId = ?`,
      [id]
    );
  } catch (error) {
    console.log("ERROR decCartDB:", error);
  }
};

// =============================
// Eliminar producto del carrito
// =============================
export const removeFromCartDB = (id) => {
  try {
    db.runSync(`DELETE FROM carrito WHERE productoId = ?`, [id]);
  } catch (error) {
    console.log("ERROR removeFromCartDB:", error);
  }
};

// =============================
// Limpiar carrito
// =============================
export const clearCartDB = () => {
  try {
    db.runSync(`DELETE FROM carrito`);
  } catch (error) {
    console.log("ERROR clearCartDB:", error);
  }
};

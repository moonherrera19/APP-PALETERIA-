import { db } from "../db";

// =============================
// Guardar / Actualizar Productos
// =============================
export const saveProductos = (productos) => {
  try {
    productos.forEach((p) => {
      db.runSync(
        `INSERT OR REPLACE INTO productos
         (id, nombre, precio, categoria, imagen, actualizado)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          p.id,
          p.nombre,
          p.precio,
          p.categoria,
          p.imagen,
          Date.now(),
        ]
      );
    });
  } catch (error) {
    console.log("ERROR saveProductos:", error);
    throw error;
  }
};

// =============================
// Obtener Productos Offline
// =============================
export const getProductosOffline = (callback) => {
  try {
    const rows = db.getAllSync(`SELECT * FROM productos ORDER BY nombre ASC`);
    callback(rows);
  } catch (error) {
    console.log("ERROR getProductosOffline:", error);
    callback([]);
  }
};

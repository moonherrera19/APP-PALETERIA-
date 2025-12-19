import { db } from "../db";

// =============================
// Guardar usuario local
// =============================
export const saveUserLocal = (user) => {
  try {
    db.runSync(
      `INSERT OR REPLACE INTO usuarios
        (uid, nombre, correo, rol, telefono)
       VALUES (?, ?, ?, ?, ?)`,
      [
        user.uid,
        user.nombre || "",
        user.correo || "",
        user.rol || "",
        user.telefono || "",
      ]
    );
  } catch (error) {
    console.log("ERROR saveUserLocal:", error);
  }
};

// =============================
// Obtener usuario local
// =============================
export const getUserLocal = (callback) => {
  try {
    const row = db.getFirstSync(`SELECT * FROM usuarios LIMIT 1`);
    callback(row || null);
  } catch (error) {
    console.log("ERROR getUserLocal:", error);
    callback(null);
  }
};

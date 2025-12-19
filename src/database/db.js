import { openDatabaseSync } from "expo-sqlite";

export const db = openDatabaseSync("paleteria.db");

// 👇 AGREGA ESTO TAL CUAL
export const verBD = () => {
  try {
    const result = db.runSync(
      "SELECT name FROM sqlite_master WHERE type='table';"
    );
    console.log("📂 SQLite Tablas:", result.rows?._array || result);
  } catch (e) {
    console.log("❌ SQLite Error:", e);
  }
};

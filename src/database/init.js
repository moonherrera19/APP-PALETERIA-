import { db } from "./db";

export const initDB = () => {
  try {
    // =======================================
    // Tabla de usuarios (sesión local)
    // =======================================
    db.runSync(`
      CREATE TABLE IF NOT EXISTS usuarios (
        uid TEXT PRIMARY KEY NOT NULL,
        nombre TEXT,
        correo TEXT,
        rol TEXT,
        telefono TEXT
      );
    `);

    // =======================================
    // Productos (offline)
    // =======================================
    db.runSync(`
      CREATE TABLE IF NOT EXISTS productos (
        id TEXT PRIMARY KEY NOT NULL,
        nombre TEXT,
        precio REAL,
        categoria TEXT,
        imagen TEXT,
        actualizado INTEGER
      );
    `);

    // =======================================
    // Carrito offline
    // =======================================
    db.runSync(`
      CREATE TABLE IF NOT EXISTS carrito (
        productoId TEXT PRIMARY KEY NOT NULL,
        cantidad INTEGER DEFAULT 1,
        total REAL
      );
    `);

    // =======================================
    // Pedidos offline
    // =======================================
    db.runSync(`
      CREATE TABLE IF NOT EXISTS pedidos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        firebaseId TEXT,
        usuarioId TEXT,
        fecha TEXT,
        total REAL,
        estado TEXT,
        enviado INTEGER DEFAULT 0
      );
    `);

    // =======================================
    // Detalles del pedido
    // =======================================
    db.runSync(`
      CREATE TABLE IF NOT EXISTS pedido_detalle (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        pedidoId INTEGER,
        productoId TEXT,
        cantidad INTEGER,
        subtotal REAL
      );
    `);

    console.log("SQLite init OK ✔");
  } catch (error) {
    console.log("ERROR initDB:", error);
  }
};

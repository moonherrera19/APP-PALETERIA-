import React, { useEffect, useState } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { openDatabaseSync } from "expo-sqlite";

// Abrimos la BD con la API nueva
const db = openDatabaseSync("paleteria.db");

export default function RoleRouter({ navigation, route }: any) {
  const paramUser = route?.params?.user || null;
  const [localUser, setLocalUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // =========================================
  // 1️⃣ LEER USUARIO DESDE SQLITE
  // =========================================
  const loadUserFromDB = () => {
    try {
      const result = db.getFirstSync(
        "SELECT uid, nombre, correo, telefono, rol FROM usuarios LIMIT 1;"
      );

      if (result) setLocalUser(result);
    } catch (err) {
      console.log("Error leyendo usuario local:", err);
    }

    setLoading(false);
  };

  // =========================================
  // 2️⃣ GUARDAR USUARIO LOCAL CUANDO LLEGA POR LOGIN
  // =========================================
  const saveUserToDB = (u: any) => {
    try {
      db.runSync("DELETE FROM usuarios;");

      db.runSync(
        `INSERT INTO usuarios (uid, nombre, correo, telefono, rol)
         VALUES (?, ?, ?, ?, ?);`,
        [u.uid, u.nombre, u.correo, u.telefono, u.rol]
      );

      console.log("Usuario guardado localmente ✔");
    } catch (err) {
      console.log("Error guardando usuario local:", err);
    }
  };

  // =========================================
  // 3️⃣ EFECTO INICIAL
  // =========================================
  useEffect(() => {
    if (paramUser) {
      saveUserToDB(paramUser);
      routeUser(paramUser);
      return;
    }

    loadUserFromDB();
  }, []);

  // =========================================
  // 4️⃣ REDIRECCIÓN SEGÚN ROL
  // =========================================
  const routeUser = (user: any) => {
    if (!user) return;
    const rol = user.rol?.trim().toLowerCase();

    console.log("➡ Navegando según rol:", rol);

    switch (rol) {
      case "cliente":
        navigation.replace("CustomerTabs");
        break;

      case "admin":
        navigation.replace("AdminStack");
        break;

      case "repartidor":
        navigation.replace("DeliveryStack");
        break;

      default:
        console.warn("ROL NO RECONOCIDO:", rol);
        navigation.replace("CustomerTabs");
    }
  };

  // =========================================
  // 5️⃣ CUANDO LA BD YA CARGÓ
  // =========================================
  useEffect(() => {
    if (!loading && localUser) {
      routeUser(localUser);
    }
  }, [loading, localUser]);

  // =========================================
  // 6️⃣ PANTALLA DE CARGA
  // =========================================
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <ActivityIndicator size="large" color="#ec4899" />
      <Text style={{ marginTop: 10 }}>Cargando cuenta...</Text>
    </View>
  );
}

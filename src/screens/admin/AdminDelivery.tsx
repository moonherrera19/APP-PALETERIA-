import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList } from "react-native";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "../../services/firebase";

const PINK_3 = "#be185d";

export default function AdminDelivery() {
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "usuarios"), (snap) => {
      const rows = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .filter((u) => u.rol === "repartidor");
      setUsers(rows);
    });

    return unsub;
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Repartidores</Text>

      <FlatList
        data={users}
        keyExtractor={(x) => x.id}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={styles.name}>{item.nombre}</Text>
            <Text style={styles.sub}>{item.telefono}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  header: { fontSize: 24, color: PINK_3, fontWeight: "900", marginBottom: 12 },
  row: {
    borderWidth: 1,
    borderColor: "#f3c1d4",
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  name: { fontWeight: "900", color: PINK_3 },
  sub: { color: "#374151" },
});

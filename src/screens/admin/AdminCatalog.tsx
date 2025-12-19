import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, Pressable } from "react-native";
import { db } from "../../services/firebase";
import { collection, onSnapshot } from "firebase/firestore";

const PINK_3 = "#be185d";

export default function AdminCatalog() {
  const [productos, setProductos] = useState<any[]>([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "productos"), (snap) => {
      setProductos(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return unsub;
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Catálogo</Text>

      <FlatList
        data={productos}
        keyExtractor={(x) => x.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.title}>{item.nombre}</Text>
            <Text style={styles.price}>${item.precio}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#fff" },
  header: { fontSize: 24, fontWeight: "900", color: PINK_3, marginBottom: 16 },
  card: {
    borderWidth: 1,
    borderColor: "#f3c1d4",
    padding: 12,
    borderRadius: 12,
    marginBottom: 10,
  },
  title: { color: PINK_3, fontWeight: "900" },
  price: { color: "#374151" },
});

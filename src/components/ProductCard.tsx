import React from "react";
import { View, Text, Image, Pressable, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const PINK = "#ec4899";
const DARK_PINK = "#be185d";

export default function ProductCard({ producto, onAdd, variant = "pink" }) {
  const nombre = producto?.nombre ?? "";
  const precio = producto?.precio ?? 0;
  const imagen = producto?.imagen ?? "";

  return (
    <View style={styles.card}>
      <Image
        source={{ uri: imagen }}
        style={styles.image}
        resizeMode="cover"
      />

      <View style={styles.info}>
        <Text style={styles.name}>{nombre}</Text>
        <Text style={styles.price}>${precio}</Text>

        <Pressable
          style={[
            styles.addBtn,
            { backgroundColor: variant === "pink" ? PINK : DARK_PINK },
          ]}
          onPress={onAdd}
        >
          <Ionicons name="add" size={18} color="#fff" />
          <Text style={styles.addTxt}>Agregar</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    gap: 12,
    padding: 10,
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#f3c1d4",
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 10,
  },
  info: {
    flex: 1,
    justifyContent: "space-between",
  },
  name: {
    fontSize: 16,
    fontWeight: "800",
    color: "#7a1b42",
  },
  price: {
    fontSize: 14,
    fontWeight: "700",
    color: "#be185d",
  },
  addBtn: {
    marginTop: 6,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 999,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  addTxt: {
    color: "#fff",
    fontWeight: "800",
  },
});

import React, { useState } from "react";
import { View, Text, StyleSheet, FlatList, Pressable, Image, Switch, Alert } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const PINK_2 = "#ec4899";
const PINK_3 = "#be185d";

type Item = { id: string; name: string; price: number; stock: number; img?: string; active: boolean };

const INITIAL: Item[] = [
  { id: "p1", name: "Paleta de Mango con Chile", price: 35, stock: 50, img: "https://i.imgur.com/CF8o7S8.png", active: true },
  { id: "a1", name: "Agua de Horchata", price: 30, stock: 50, img: "https://i.imgur.com/1ZQv1cV.png", active: true },
  { id: "pz1", name: "Pizza Hawaiana", price: 120, stock: 10, img: "https://i.imgur.com/YgXy0d2.png", active: true },
  { id: "t1", name: "Toste de Fresa", price: 28, stock: 50, img: "https://i.imgur.com/8Qn9XnG.png", active: false },
];

export default function CatalogManageScreen() {
  const [data, setData] = useState<Item[]>(INITIAL);

  const toggle = (id: string) =>
    setData(prev => prev.map(it => (it.id === id ? { ...it, active: !it.active } : it)));

  const addProduct = () => Alert.alert("Agregar Producto", "Aquí abrirías un formulario/modal para crear el producto.");

  return (
    <View style={{ flex: 1, backgroundColor: "#fef2f7" }}>
      <LinearGradient colors={[PINK_3, PINK_2]} style={styles.header}>
        <Text style={styles.brand}>La{"\n"}La Michoacana</Text>
        <Text style={styles.subBrand}>Aguas, Paletas, Nieves, Pizza</Text>
      </LinearGradient>

      <FlatList
        data={data}
        keyExtractor={(it) => it.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
        ListHeaderComponent={
          <>
            <Text style={styles.title}>Gestión Catálogo</Text>
            <Pressable style={styles.primary} onPress={addProduct}>
              <Text style={styles.primaryTxt}>Agregar Producto</Text>
            </Pressable>
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.itemCard}>
            <Image source={{ uri: item.img }} style={styles.thumb} />
            <View style={{ flex: 1 }}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.itemSub}>${item.price.toFixed(2)}</Text>
              <Text style={styles.itemSub}>Stock: {item.stock}</Text>
            </View>

            <View style={{ alignItems: "flex-end", gap: 6 }}>
              <Pressable onPress={() => Alert.alert("Editar", `Editar ${item.name}`)}>
                <Text style={styles.edit}>{item.active ? "Editar" : "Editar"}</Text>
              </Pressable>
              <View style={styles.switchRow}>
                <Text style={styles.activeTxt}>{item.active ? "Activo" : "Inactivo"}</Text>
                <Switch
                  value={item.active}
                  onValueChange={() => toggle(item.id)}
                  thumbColor="#fff"
                  trackColor={{ true: "#f8bad4", false: "#e5e7eb" }}
                />
              </View>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 40, paddingBottom: 16, paddingHorizontal: 16, borderBottomLeftRadius: 18, borderBottomRightRadius: 18 },
  brand: { color: "#fff", fontSize: 30, fontWeight: "900", textAlign: "center", lineHeight: 30, textShadowColor: "rgba(0,0,0,0.18)", textShadowRadius: 6 },
  subBrand: { color: "#ffe4ef", textAlign: "center", fontWeight: "700", marginTop: 6 },
  title: { fontSize: 22, fontWeight: "900", color: "#7a1b42", textAlign: "center", marginVertical: 12 },
  primary: { backgroundColor: PINK_2, borderRadius: 999, paddingVertical: 12, alignItems: "center", marginBottom: 12 },
  primaryTxt: { color: "#fff", fontWeight: "900" },
  itemCard: { backgroundColor: "#fff", borderRadius: 14, padding: 12, flexDirection: "row", alignItems: "center", gap: 12, borderWidth: 1, borderColor: "#f3c1d4", marginBottom: 10 },
  thumb: { width: 54, height: 54, borderRadius: 27, backgroundColor: "#fff" },
  itemName: { color: "#7a1b42", fontWeight: "900" },
  itemSub: { color: "#374151" },
  edit: { color: "#7a1b42", fontWeight: "800" },
  switchRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  activeTxt: { color: "#7a1b42", fontWeight: "700" },
});

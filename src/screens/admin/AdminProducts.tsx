import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  StyleSheet,
  Switch,
  SafeAreaView,
} from "react-native";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
} from "firebase/firestore";
import { Ionicons } from "@expo/vector-icons";
import { db } from "../../services/firebase";

const PINK = "#ec4899";
const DARK = "#7a1b42";
const SOFT = "#ffe6f0";

export default function AdminProducts({ navigation }: any) {
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    const q = query(collection(db, "productos"), orderBy("nombre"));
    const unsub = onSnapshot(q, (snap) =>
      setProducts(
        snap.docs.map((d) => ({
          id: d.id,
          activo: d.data().activo ?? true,
          ...d.data(),
        }))
      )
    );
    return unsub;
  }, []);

  // 🔁 ACTIVAR / DESACTIVAR PRODUCTO
  const toggleStatus = async (id: string, current: boolean) => {
    try {
      await updateDoc(doc(db, "productos", id), {
        activo: !current,
      });
    } catch (e) {
      console.log("Error actualizando estado:", e);
    }
  };

  const renderItem = ({ item }: any) => {
    const inactive = !item.activo;

    return (
      <View style={[styles.card, inactive && styles.cardInactive]}>
        {/* INFO */}
        <Pressable
          onPress={() =>
            navigation.navigate("AdminProductForm", { product: item })
          }
        >
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>{item.nombre}</Text>

            {!item.activo && (
              <View style={styles.badge}>
                <Text style={styles.badgeTxt}>Inactivo</Text>
              </View>
            )}
          </View>

          <Text style={styles.price}>${item.precio}</Text>

          {item.descripcion && (
            <Text style={styles.desc}>{item.descripcion}</Text>
          )}
        </Pressable>

        {/* ACCIONES */}
        <View style={styles.actions}>
          <Pressable
            style={styles.editBtn}
            onPress={() =>
              navigation.navigate("AdminProductForm", { product: item })
            }
          >
            <Ionicons name="create-outline" size={16} color="#fff" />
            <Text style={styles.editTxt}>Editar</Text>
          </Pressable>

          <View style={styles.switchWrap}>
            <Text style={styles.switchTxt}>
              {item.activo ? "Activo" : "Inactivo"}
            </Text>
            <Switch
              value={item.activo}
              onValueChange={() => toggleStatus(item.id, item.activo)}
              trackColor={{ false: "#f3c1d3", true: PINK }}
              thumbColor="#fff"
            />
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <View style={styles.container}>
        {/* HEADER */}
        <Text style={styles.title}>Productos</Text>
        <Text style={styles.subtitle}>
          Gestiona el catálogo disponible en la app
        </Text>

        {/* BOTÓN CREAR */}
        <Pressable
          style={styles.addBtn}
          onPress={() => navigation.navigate("AdminProductForm")}
        >
          <Ionicons name="add-circle-outline" size={22} color="#fff" />
          <Text style={styles.addTxt}>Nuevo Producto</Text>
        </Pressable>

        {/* LISTA */}
        <FlatList
          data={products}
          keyExtractor={(x) => x.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 40 }}
        />
      </View>
    </SafeAreaView>
  );
}

/* STYLES */

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },

  title: {
    fontSize: 24,
    fontWeight: "900",
    color: DARK,
  },
  subtitle: {
    color: DARK,
    marginBottom: 12,
    fontWeight: "600",
  },

  addBtn: {
    backgroundColor: PINK,
    padding: 14,
    borderRadius: 14,
    marginBottom: 14,
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    alignItems: "center",
  },
  addTxt: { color: "#fff", fontWeight: "900" },

  card: {
    backgroundColor: SOFT,
    padding: 16,
    borderRadius: 18,
    marginBottom: 14,
  },
  cardInactive: {
    opacity: 0.75,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  cardTitle: {
    color: DARK,
    fontWeight: "900",
    fontSize: 16,
  },
  price: {
    color: DARK,
    fontWeight: "800",
    marginTop: 4,
  },
  desc: {
    color: "#7a1b42",
    fontSize: 12,
    marginTop: 4,
  },

  badge: {
    backgroundColor: "#f5b7cf",
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 20,
  },
  badgeTxt: {
    fontSize: 10,
    fontWeight: "900",
    color: DARK,
  },

  actions: {
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  editBtn: {
    backgroundColor: DARK,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
  },
  editTxt: { color: "#fff", fontWeight: "800", fontSize: 12 },

  switchWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  switchTxt: {
    color: DARK,
    fontWeight: "700",
    fontSize: 12,
  },
});

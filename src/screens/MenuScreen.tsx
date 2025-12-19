import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TextInput,
  Pressable,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { collection, onSnapshot } from "firebase/firestore";
import { signOut } from "firebase/auth";
import { auth, db } from "../services/firebase";

const PINK = "#ec4899";
const DARK = "#7a1b42";
const SOFT = "#ffe6f0";

export default function MenuScreen({ navigation }: any) {
  const [productos, setProductos] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  // 🔹 CERRAR SESIÓN
  const logout = () => {
    Alert.alert(
      "Cerrar sesión",
      "¿Seguro que deseas salir?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Salir",
          style: "destructive",
          onPress: async () => {
            await signOut(auth);
            navigation.reset({
              index: 0,
              routes: [{ name: "Login" }],
            });
          },
        },
      ]
    );
  };

  // 🔹 CARGAR PRODUCTOS (SIN orderBy → sin índices)
  useEffect(() => {
    const ref = collection(db, "productos");

    const unsub = onSnapshot(ref, (snap) => {
      const arr = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }));
      setProductos(arr);
      setLoading(false);
    });

    return unsub;
  }, []);

  // 🔹 FILTRO DE BÚSQUEDA LOCAL
  const filtered = productos.filter((p) =>
    p.nombre?.toLowerCase().includes(search.toLowerCase())
  );

  // 🔹 RENDER PRODUCTO
  const renderItem = ({ item }: any) => (
    <View style={styles.card}>
      <Text style={styles.name}>{item.nombre}</Text>
      <Text style={styles.price}>${item.precio}</Text>

      <Pressable
        style={styles.addBtn}
        onPress={() =>
          navigation.navigate("ProductDetail", { productId: item.id })
        }
      >
        <Ionicons name="add-circle-outline" size={18} color="#fff" />
        <Text style={styles.addTxt}>Agregar</Text>
      </Pressable>

      <Pressable
        style={styles.moreBtn}
        onPress={() =>
          navigation.navigate("ProductDetail", { productId: item.id })
        }
      >
        <Text style={styles.moreTxt}>Ver más</Text>
      </Pressable>
    </View>
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color={PINK} />
        <Text style={styles.loading}>Cargando productos…</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.brand}>La Michoacana</Text>
            <Text style={styles.subtitle}>
              Aguas, Paletas, Nieves, Pizza
            </Text>
          </View>

          {/* BOTÓN CERRAR SESIÓN */}
          <Pressable style={styles.logoutBtn} onPress={logout}>
            <Ionicons name="log-out-outline" size={18} color="#fff" />
            <Text style={styles.logoutTxt}>Salir</Text>
          </Pressable>
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search-outline" size={18} color={DARK} />
          <TextInput
            placeholder="Buscar productos..."
            value={search}
            onChangeText={setSearch}
            style={styles.searchInput}
          />
        </View>
      </View>

      {/* LISTA */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        ListEmptyComponent={
          <Text style={styles.empty}>Producto no encontrado</Text>
        }
      />
    </SafeAreaView>
  );
}

/* STYLES */
const styles = StyleSheet.create({
  header: {
    backgroundColor: PINK,
    padding: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  brand: {
    color: "#fff",
    fontSize: 28,
    fontWeight: "900",
  },
  subtitle: {
    color: "#ffe4ef",
    fontWeight: "700",
    marginBottom: 14,
  },

  logoutBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#be185d",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  logoutTxt: {
    color: "#fff",
    fontWeight: "900",
  },

  searchBox: {
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontWeight: "600",
  },

  card: {
    backgroundColor: SOFT,
    padding: 16,
    borderRadius: 18,
    marginBottom: 14,
  },
  name: {
    fontWeight: "900",
    fontSize: 16,
    color: DARK,
  },
  price: {
    color: DARK,
    fontWeight: "700",
    marginBottom: 10,
  },

  addBtn: {
    backgroundColor: PINK,
    paddingVertical: 12,
    borderRadius: 20,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  addTxt: {
    color: "#fff",
    fontWeight: "900",
  },

  moreBtn: {
    alignSelf: "flex-end",
    marginTop: 8,
  },
  moreTxt: {
    color: PINK,
    fontWeight: "800",
  },

  empty: {
    textAlign: "center",
    marginTop: 40,
    fontWeight: "700",
    color: DARK,
    opacity: 0.6,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loading: {
    marginTop: 10,
    fontWeight: "700",
    color: DARK,
  },
});

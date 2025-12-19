import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  Pressable,
  Alert,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRoute } from "@react-navigation/native";
import type { RouteProp } from "@react-navigation/native";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../services/firebase";
import { useCart } from "../context/CartContext";

const PINK_2 = "#ec4899";
const PINK_3 = "#be185d";
const DARK = "#7a1b42";

type DetailRoute = RouteProp<
  { ProductDetail: { productId: string } },
  "ProductDetail"
>;

export default function ProductDetailScreen() {
  const route = useRoute<DetailRoute>();

  // 🔒 Protección extra
  const productId = route?.params?.productId;

  const { add } = useCart();

  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [chile, setChile] = useState<"con" | "sin">("sin");
  const [tamano, setTamano] = useState<"individual" | "familiar">(
    "individual"
  );

  // 🔹 CARGAR PRODUCTO POR ID
  useEffect(() => {
    if (!productId) {
      setLoading(false);
      return;
    }

    const loadProduct = async () => {
      try {
        const ref = doc(db, "productos", productId);
        const snap = await getDoc(ref);

        if (snap.exists()) {
          setProduct({ id: snap.id, ...snap.data() });
        }
      } catch (e) {
        console.log("Error cargando producto:", e);
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [productId]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={PINK_2} />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.center}>
        <Text style={{ color: DARK, fontWeight: "800" }}>
          Producto no encontrado
        </Text>
      </View>
    );
  }

  const addToCart = () => {
    add({
      ...product,
      extras: {
        chile,
        tamano,
      },
      cantidad: 1,
    });

    Alert.alert("Agregado ✅", product.nombre);
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#fef2f7" }}>
      {/* HEADER */}
      <LinearGradient colors={[PINK_3, PINK_2]} style={styles.header}>
        <Text style={styles.brand}>La{"\n"}Michoacana</Text>
        <Text style={styles.subBrand}>
          Aguas, Paletas, Nieves, Pizza
        </Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 30 }}>
        {/* IMAGEN */}
        <View style={styles.imageCard}>
          {product.imagen ? (
            <Image
              source={{ uri: product.imagen }}
              style={styles.image}
              resizeMode="contain"
            />
          ) : (
            <View style={styles.imagePlaceholder} />
          )}
        </View>

        {/* INFO */}
        <View style={styles.infoCard}>
          <View style={styles.titleRow}>
            <Text style={styles.name}>{product.nombre}</Text>
            <Text style={styles.price}>
              ${Number(product.precio).toFixed(2)}
            </Text>
          </View>

          {product.descripcion && (
            <Text style={styles.desc}>{product.descripcion}</Text>
          )}

          {/* CHILE */}
          <Text style={styles.section}>Chile</Text>
          <View style={styles.chipsRow}>
            <Chip
              label="Sin chile"
              active={chile === "sin"}
              onPress={() => setChile("sin")}
            />
            <Chip
              label="Con chile"
              active={chile === "con"}
              onPress={() => setChile("con")}
            />
          </View>

          {/* TAMAÑO */}
          <Text style={styles.section}>Tamaño</Text>
          <View style={styles.chipsRow}>
            <Chip
              label="Individual"
              active={tamano === "individual"}
              onPress={() => setTamano("individual")}
            />
            <Chip
              label="Familiar"
              active={tamano === "familiar"}
              onPress={() => setTamano("familiar")}
            />
          </View>

          <Pressable style={styles.primary} onPress={addToCart}>
            <Text style={styles.primaryTxt}>Agregar al carrito</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

/* CHIP COMPONENT */
function Chip({ label, active, onPress }: any) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={[styles.chipTxt, active && styles.chipTxtActive]}>
        {label}
      </Text>
    </Pressable>
  );
}

/* STYLES */
const styles = StyleSheet.create({
  header: {
    paddingTop: 40,
    paddingBottom: 18,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  brand: {
    color: "#fff",
    fontSize: 30,
    fontWeight: "900",
    textAlign: "center",
    lineHeight: 30,
  },
  subBrand: {
    color: "#ffe4ef",
    textAlign: "center",
    fontWeight: "700",
    marginTop: 6,
  },

  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  imageCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 10,
    borderWidth: 1,
    borderColor: "#f3c1d4",
    marginTop: -40,
    marginBottom: 14,
  },
  image: { width: "100%", height: 220 },
  imagePlaceholder: {
    width: "100%",
    height: 220,
    backgroundColor: "#fce7f3",
    borderRadius: 12,
  },

  infoCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#f3c1d4",
    padding: 14,
    gap: 10,
  },

  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  name: {
    color: DARK,
    fontWeight: "900",
    fontSize: 16,
    flex: 1,
    paddingRight: 8,
  },
  price: { color: DARK, fontWeight: "900" },
  desc: { color: "#374151" },

  section: {
    color: DARK,
    fontWeight: "900",
    marginTop: 6,
  },

  chipsRow: { flexDirection: "row", gap: 8 },

  chip: {
    borderWidth: 1,
    borderColor: "#f3c1d4",
    borderRadius: 999,
    paddingVertical: 8,
    paddingHorizontal: 14,
    backgroundColor: "#fff",
  },
  chipActive: {
    backgroundColor: PINK_3,
    borderColor: PINK_3,
  },
  chipTxt: { color: DARK, fontWeight: "800" },
  chipTxtActive: { color: "#fff" },

  primary: {
    backgroundColor: PINK_2,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 10,
  },
  primaryTxt: { color: "#fff", fontWeight: "900" },
});

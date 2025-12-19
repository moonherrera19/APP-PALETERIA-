import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  Image,
  TextInput,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../services/firebase";
import { useCart } from "../context/CartContext";

const PINK_2 = "#ec4899";
const PINK_3 = "#be185d";
const PINK_SOFT = "#ffe6f0";
const BURGUNDY = "#6b0f2a";

export default function CartScreen() {
  const navigation = useNavigation<any>();
  const { items, inc, dec, remove, clear, subtotal } = useCart();

  const SHIPPING_COST = 30;

  const [delivery, setDelivery] = useState<"Tienda" | "Domicilio">("Tienda");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  // 🔹 ENVÍO SEGÚN MÉTODO
  const shipping = delivery === "Domicilio" ? SHIPPING_COST : 0;

  // 🔹 TOTAL CORRECTO
  const total = useMemo(() => subtotal + shipping, [subtotal, shipping]);

  // ===============================
  // CONFIRMAR PEDIDO
  // ===============================
  const confirm = async () => {
    if (!auth.currentUser) {
      Alert.alert("Error", "Debes iniciar sesión.");
      return;
    }

    if (items.length === 0) {
      Alert.alert("Carrito vacío", "Agrega productos antes de continuar.");
      return;
    }

    if (delivery === "Domicilio" && (!name.trim() || !address.trim())) {
      Alert.alert(
        "Faltan datos",
        "Nombre y dirección son obligatorios para envío a domicilio."
      );
      return;
    }

    try {
      setLoading(true);

      await addDoc(collection(db, "pedidos"), {
        cliente: auth.currentUser.uid,
        estatus: "pendiente",
        fecha: serverTimestamp(),
        pagado: false,
        repartidorId: "",
        tienda: "idtienda",
        metodoEntrega: delivery,
        envio: shipping,
        total,
        items: items.map((i) => ({
          productoId: i.producto.id,
          nombre: i.producto.nombre,
          precio: i.producto.precio,
          qty: i.qty,
        })),
        datosEntrega: {
        nombre: name || "",
        direccion: delivery === "Domicilio" ? address || "" : "",
        nota: note || "",
        },

      });

      clear();
      navigation.getParent()?.navigate("CustomerTabs", {
      screen: "Orders",
      });


      Alert.alert("Pedido enviado", "Tu pedido fue registrado correctamente 💕");
    } catch (e) {
      console.log(e);
      Alert.alert("Error", "No se pudo confirmar el pedido.");
    } finally {
      setLoading(false);
    }
  };

  // ===============================
  // ITEM DEL CARRITO
  // ===============================
  const ItemRow = ({ it }: any) => {
    const prod = it.producto;
    const img = prod?.imagen;

    return (
      <View style={styles.card}>
        {img ? (
          <Image source={{ uri: img }} style={styles.thumb} />
        ) : (
          <View style={styles.thumb} />
        )}

        <View style={{ flex: 1 }}>
          <Text style={styles.itemTitle}>{prod.nombre}</Text>
          <Text style={styles.itemPrice}>
            ${Number(prod.precio).toFixed(2)}
          </Text>

          <View style={styles.controlsRow}>
            <View style={styles.qtyBox}>
              <Pressable onPress={() => dec(prod.id)} style={styles.qtyBtn}>
                <Text style={styles.qtyBtnTxt}>–</Text>
              </Pressable>

              <Text style={styles.qty}>{it.qty}</Text>

              <Pressable onPress={() => inc(prod.id)} style={styles.qtyBtn}>
                <Text style={styles.qtyBtnTxt}>+</Text>
              </Pressable>
            </View>

            <Pressable onPress={() => remove(prod.id)} style={styles.trashBtn}>
              <Ionicons name="trash" size={18} color={BURGUNDY} />
            </Pressable>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#fef2f7" }}>
      <LinearGradient colors={[PINK_2, PINK_3]} style={styles.header}>
        <Text style={styles.brand}>La{"\n"}Michoacana</Text>
        <Text style={styles.subBrand}>Aguas, Paletas, Nieves</Text>
      </LinearGradient>

      <FlatList
        data={items}
        keyExtractor={(x) => x.producto.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        ListHeaderComponent={
          <Text style={styles.sectionTitle}>Tu Carrito</Text>
        }
        ListEmptyComponent={
          <Text style={styles.empty}>Tu carrito está vacío</Text>
        }
        renderItem={({ item }) => <ItemRow it={item} />}
        ListFooterComponent={
          items.length > 0 ? (
            <>
              <View style={styles.totalCard}>
                <Row label="Subtotal" value={`$${subtotal.toFixed(2)}`} />
                <Row label="Envío" value={`$${shipping.toFixed(2)}`} />
                <Row strong label="Total" value={`$${total.toFixed(2)}`} />
              </View>

              <View style={styles.sectionCard}>
                <Text style={styles.sectionHeader}>Método de entrega</Text>

                <View style={styles.segmented}>
                  {["Tienda", "Domicilio"].map((m) => (
                    <Pressable
                      key={m}
                      onPress={() => setDelivery(m as any)}
                      style={[
                        styles.segBtn,
                        delivery === m && styles.segBtnActive,
                      ]}
                    >
                      <Text style={styles.segTxt}>{m}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>

              <View style={styles.sectionCard}>
                <TextInput
                  placeholder="Nombre"
                  value={name}
                  onChangeText={setName}
                  style={styles.input}
                />

                {delivery === "Domicilio" && (
                  <TextInput
                    placeholder="Dirección"
                    value={address}
                    onChangeText={setAddress}
                    style={styles.input}
                  />
                )}

                <TextInput
                  placeholder="Nota al negocio"
                  value={note}
                  onChangeText={setNote}
                  style={styles.input}
                />
              </View>

              <Pressable
                style={styles.primaryBtn}
                onPress={confirm}
                disabled={loading}
              >
                <Text style={styles.primaryBtnTxt}>
                  {loading ? "Enviando..." : "Confirmar pedido"}
                </Text>
              </Pressable>
            </>
          ) : null
        }
      />
    </View>
  );
}

// ===============================
// COMPONENTE AUX
// ===============================
const Row = ({ label, value, strong }: any) => (
  <View style={styles.totalRow}>
    <Text style={strong ? styles.totalLabelStrong : styles.totalLabel}>
      {label}
    </Text>
    <Text style={strong ? styles.totalValue : styles.subtotalValue}>
      {value}
    </Text>
  </View>
);

// ===============================
// STYLES
// ===============================
const styles = StyleSheet.create({
  header: {
    paddingTop: 40,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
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
  sectionTitle: {
    textAlign: "center",
    fontWeight: "900",
    fontSize: 18,
    color: "#7a1b42",
    marginBottom: 12,
  },
  empty: {
    textAlign: "center",
    marginTop: 30,
    fontWeight: "700",
    color: "#7a1b42",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 12,
    flexDirection: "row",
    gap: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#f3c1d4",
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: 10,
    backgroundColor: PINK_SOFT,
  },
  itemTitle: { fontWeight: "800", color: "#7a1b42" },
  itemPrice: { color: "#374151", marginTop: 2 },
  controlsRow: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  qtyBox: { flexDirection: "row", alignItems: "center" },
  qtyBtn: {
    backgroundColor: "#fde3ee",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  qtyBtnTxt: { color: PINK_2, fontWeight: "900" },
  qty: { minWidth: 24, textAlign: "center", fontWeight: "800" },
  trashBtn: {
    marginLeft: "auto",
    padding: 6,
    borderRadius: 8,
    backgroundColor: "#fff5f8",
  },
  totalCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#f3c1d4",
    marginBottom: 12,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  totalLabel: { fontWeight: "700" },
  totalLabelStrong: { fontWeight: "900", color: BURGUNDY },
  subtotalValue: { fontWeight: "800" },
  totalValue: { fontWeight: "900", color: BURGUNDY },
  sectionCard: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: "#f3c1d4",
    marginBottom: 12,
  },
  sectionHeader: { fontWeight: "900", color: "#7a1b42", marginBottom: 8 },
  segmented: {
    flexDirection: "row",
    backgroundColor: "#fde3ee",
    borderRadius: 12,
    padding: 4,
  },
  segBtn: { flex: 1, paddingVertical: 10, alignItems: "center" },
  segBtnActive: { backgroundColor: "#fff", borderRadius: 10 },
  segTxt: { fontWeight: "800", color: "#7a1b42" },
  input: {
    borderWidth: 1,
    borderColor: "#f1c5d4",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  primaryBtn: {
    backgroundColor: PINK_2,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 24,
  },
  primaryBtnTxt: { color: "#fff", fontWeight: "900" },
});

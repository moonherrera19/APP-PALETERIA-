import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Linking,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

import { auth, db } from "../services/firebase";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { useCart } from "../context/CartContext";

const PINK_2 = "#ec4899";
const PINK_3 = "#be185d";
const PINK_SOFT = "#ffe6f0";
const BURGUNDY = "#6b0f2a";

export default function CheckoutScreen() {
  const { items, subtotal, clear } = useCart();

  // Form fields
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [delivery, setDelivery] = useState<"Domicilio" | "Recoger">("Domicilio");
  const [street, setStreet] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [notes, setNotes] = useState("");
  const [payment, setPayment] = useState<"Efectivo" | "Tarjeta" | "Transferencia">("Efectivo");

  const shipping = delivery === "Domicilio" ? 30 : 0;
  const total = subtotal + shipping;

  // TIENDA FIJA (ya validada en Firestore)
  const STORE_ID = "YUY0uFAFlcdv4HJ0Hu9G";

  const submitOrder = async () => {
    if (items.length === 0) {
      Alert.alert("Carrito vacío", "Agrega productos antes de continuar.");
      return;
    }
    if (!name || !phone || (delivery === "Domicilio" && (!street || !neighborhood))) {
      Alert.alert("Completa los datos", "Por favor llena los campos obligatorios.");
      return;
    }

    try {
      const user = auth.currentUser;
      if (!user) {
        Alert.alert("Error", "Debes iniciar sesión para continuar.");
        return;
      }

      // 🔥 Preparar datos del pedido
      const order = {
        cliente: user.uid,
        tienda: STORE_ID,
        estatus: "pendiente",
        pagado: false,
        fecha: serverTimestamp(),
        repartidorid: "", // aún no asignado
        total,
        metodoPago: payment,
        notas: notes,
        tipoEntrega: delivery,
        datosEntrega:
          delivery === "Domicilio"
            ? {
                calle: street,
                colonia: neighborhood,
                nombre: name,
                telefono: phone,
              }
            : {
                nombre: name,
                telefono: phone,
              },
        items: items.map((item) => ({
          id: item.producto.id,
          nombre: item.producto.nombre,
          cantidad: item.qty,
          precio: item.producto.precio,
        })),
        ubicacionEntrega:
          delivery === "Domicilio"
            ? {
                lat: 19.700,
                lng: -101.190,
              }
            : null,
      };

      // 🔥 Guardar en Firestore
      await addDoc(collection(db, "pedidos"), order);

      // Vaciar carrito
      clear();

      Alert.alert("Pedido creado 🎉", "Tu pedido fue registrado exitosamente.");

    } catch (error) {
      console.error(error);
      Alert.alert("Error", "No se pudo registrar el pedido.");
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: "#fef2f7" }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      {/* Header */}
      <LinearGradient colors={[PINK_2, PINK_3]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.header}>
        <Text style={styles.brand}>La{"\n"}La Michoacana</Text>
        <Text style={styles.subBrand}>Aguas, Paletas, Nieves, Pizza</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 140 }}>
        
        {/* Formulario */}
        <Text style={styles.formTitle}>Datos de Contacto</Text>
        <TextInput style={styles.input} placeholder="Nombre completo *" value={name} onChangeText={setName} />
        <TextInput style={styles.input} placeholder="Teléfono *" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
        <TextInput style={styles.input} placeholder="Correo electrónico" value={email} onChangeText={setEmail} keyboardType="email-address" />

        <Text style={styles.formTitle}>Método de Entrega</Text>
        <View style={styles.segmented}>
          <Pressable onPress={() => setDelivery("Domicilio")} style={[styles.segBtn, delivery === "Domicilio" && styles.segBtnActive]}>
            <Text style={[styles.segTxt, delivery === "Domicilio" && styles.segTxtActive]}>Domicilio</Text>
          </Pressable>
          <Pressable onPress={() => setDelivery("Recoger")} style={[styles.segBtn, delivery === "Recoger" && styles.segBtnActive]}>
            <Text style={[styles.segTxt, delivery === "Recoger" && styles.segTxtActive]}>Recoger</Text>
          </Pressable>
        </View>

        {delivery === "Domicilio" && (
          <>
            <TextInput style={styles.input} placeholder="Calle y número *" value={street} onChangeText={setStreet} />
            <TextInput style={styles.input} placeholder="Colonia / Barrio *" value={neighborhood} onChangeText={setNeighborhood} />
          </>
        )}

        <Text style={styles.formTitle}>Notas del pedido</Text>
        <TextInput style={[styles.input, { height: 90 }]} multiline placeholder="Indicaciones adicionales" value={notes} onChangeText={setNotes} />

        <Pressable style={styles.submitBtn} onPress={submitOrder}>
          <Text style={styles.submitTxt}>Confirmar Pedido</Text>
        </Pressable>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: { paddingTop: 40, paddingBottom: 16, paddingHorizontal: 16 },
  brand: { color: "#fff", fontSize: 30, fontWeight: "900", textAlign: "center" },
  subBrand: { color: "#ffe4ef", textAlign: "center", marginTop: 6 },
  formTitle: { color: "#be185d", fontWeight: "900", marginTop: 20, marginBottom: 6 },
  input: {
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#f3c1d4",
  },
  segmented: {
    flexDirection: "row",
    backgroundColor: "#fde3ee",
    padding: 4,
    borderRadius: 10,
    gap: 6,
    marginBottom: 10,
  },
  segBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: "center" },
  segBtnActive: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#f4c7d8" },
  segTxt: { color: "#7a1b42", fontWeight: "700" },
  segTxtActive: { color: "#7a1b42" },
  submitBtn: { backgroundColor: BURGUNDY, paddingVertical: 14, borderRadius: 12, alignItems: "center", marginTop: 10 },
  submitTxt: { color: "#fff", fontWeight: "900" },
});

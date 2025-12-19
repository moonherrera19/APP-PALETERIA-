import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  FlatList,
  Image,
  Alert,
  TextInput,
  Linking,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { signOut } from "firebase/auth";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { auth, db } from "../services/firebase";
import { useNavigation } from "@react-navigation/native";

const PINK_2 = "#ec4899";
const PINK_3 = "#be185d";
const PINK_SOFT = "#fce7f3";

const PROFILE_KEY = "USER_PROFILE_LOCAL";
const BUSINESS_PHONE = "3511112490";

type Order = {
  id: string;
  estatus: string;
  fecha?: any;
};

export default function ProfileScreen() {
  const navigation = useNavigation<any>();
  const uid = auth.currentUser?.uid;

  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [direccion, setDireccion] = useState("");
  const [imageUri, setImageUri] = useState<string | undefined>();
  const [editing, setEditing] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);

  // ===============================
  // CARGAR PERFIL LOCAL
  // ===============================
  useEffect(() => {
    (async () => {
      const saved = await AsyncStorage.getItem(PROFILE_KEY);
      if (saved) {
        const p = JSON.parse(saved);
        setNombre(p.nombre || "");
        setTelefono(p.telefono || "");
        setCorreo(p.correo || auth.currentUser?.email || "");
        setDireccion(p.direccion || "");
        setImageUri(p.imageUri);
      } else if (auth.currentUser) {
        setCorreo(auth.currentUser.email || "");
      }
    })();
  }, []);

  // ===============================
  // GUARDAR PERFIL LOCAL
  // ===============================
  const saveProfile = async () => {
    await AsyncStorage.setItem(
      PROFILE_KEY,
      JSON.stringify({ nombre, telefono, correo, direccion, imageUri })
    );
    setEditing(false);
    Alert.alert("Listo", "Tu información se guardó correctamente 💕");
  };

  // ===============================
  // CÁMARA (FIX REAL)
const takePhoto = async () => {
  if (Platform.OS === "web") {
    Alert.alert("No disponible", "La cámara no funciona en web.");
    return;
  }

  // 1️⃣ Pedir permiso (esto ES suficiente)
  const { status } = await ImagePicker.requestCameraPermissionsAsync();

  if (status !== "granted") {
    Alert.alert(
      "Permiso requerido",
      "Activa el permiso de cámara en ajustes."
    );
    return;
  }

  // 2️⃣ Abrir cámara
  const result = await ImagePicker.launchCameraAsync({
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });

  // 3️⃣ Guardar imagen
  if (!result.canceled && result.assets?.length) {
    setImageUri(result.assets[0].uri);
  }
};


const pickFromGallery = async () => {
  const { status } =
    await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (status !== "granted") {
    Alert.alert("Permiso requerido", "Permite acceso a la galería.");
    return;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.9,
  });

  if (!result.canceled && result.assets?.length) {
    setImageUri(result.assets[0].uri);
  }
};


  // ===============================
  // PEDIDOS DESDE FIRESTORE
  // ===============================
  useEffect(() => {
    if (!uid) return;

    const q = query(
      collection(db, "pedidos"),
      where("cliente", "==", uid)
    );

    const unsub = onSnapshot(q, (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as any),
      }));
      setOrders(list);
    });

    return () => unsub();
  }, [uid]);

  const deliveredCount = useMemo(
    () => orders.filter((o) => o.estatus === "entregado").length,
    [orders]
  );

  // ===============================
  // LLAMAR AL NEGOCIO
  // ===============================
  const callBusiness = () => {
    Linking.openURL(`tel:${BUSINESS_PHONE}`);
  };

  // ===============================
  // LOGOUT
  // ===============================
  const logout = () => {
    Alert.alert("Cerrar sesión", "¿Deseas salir?", [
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
    ]);
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={[PINK_2, PINK_3]} style={styles.header}>
        <Text style={styles.brand}>La Michoacana</Text>
        <Text style={styles.title}>Tu Perfil</Text>
      </LinearGradient>

      <View style={{ padding: 16, gap: 12 }}>
        {/* PERFIL */}
        <View style={styles.card}>
          <Pressable style={styles.avatar} onPress={takePhoto}>
            {imageUri ? (
              <Image source={{ uri: imageUri }} style={styles.avatarImg} />
            ) : (
              <Ionicons name="camera" size={42} color={PINK_3} />
            )}
          </Pressable>

          <Pressable style={styles.secondaryBtn} onPress={pickFromGallery}>
            <Text style={styles.secondaryTxt}>Elegir de galería</Text>
          </Pressable>

          <Input label="Nombre" value={nombre} onChange={setNombre} editable={editing} />
          <Input label="Teléfono" value={telefono} onChange={setTelefono} editable={editing} />
          <Input label="Correo" value={correo} onChange={setCorreo} editable={editing} />
          <Input label="Dirección" value={direccion} onChange={setDireccion} editable={editing} multiline />

          {editing ? (
            <Pressable style={styles.primaryBtn} onPress={saveProfile}>
              <Text style={styles.primaryTxt}>Guardar cambios</Text>
            </Pressable>
          ) : (
            <Pressable style={styles.secondaryBtn} onPress={() => setEditing(true)}>
              <Text style={styles.secondaryTxt}>Editar información</Text>
            </Pressable>
          )}
        </View>

        {/* LLAMAR */}
        <Pressable style={styles.callBtn} onPress={callBusiness}>
          <Ionicons name="call" size={18} color="#fff" />
          <Text style={styles.callTxt}>Llamar al negocio</Text>
        </Pressable>

        {/* PEDIDOS */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Historial de pedidos</Text>
          <FlatList
            data={orders}
            keyExtractor={(o) => o.id}
            renderItem={({ item }) => (
              <Pressable
                style={styles.orderRow}
                onPress={() =>
                  navigation.navigate("OrderDetail", { orderId: item.id })
                }
              >
                <Text style={styles.orderText}>
                  Pedido #{item.id.slice(0, 6)}
                </Text>
                <Text style={styles.muted}>{item.estatus}</Text>
              </Pressable>
            )}
            ListFooterComponent={
              <Text style={styles.muted}>
                Entregados: {deliveredCount}
              </Text>
            }
          />
        </View>

        <Pressable style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutTxt}>Cerrar sesión</Text>
        </Pressable>
      </View>
    </View>
  );
}

// ===============================
// INPUT (SIN CAMBIOS)
// ===============================
function Input({ label, value, onChange, editable, multiline = false }: any) {
  return (
    <View>
      <Text style={{ fontWeight: "800", color: "#7a1040" }}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        editable={editable}
        multiline={multiline}
        style={[
          styles.input,
          !editable && { backgroundColor: "#f3f4f6" },
        ]}
      />
    </View>
  );
}

// ===============================
// STYLES (SIN CAMBIOS)
// ===============================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    paddingTop: 36,
    paddingBottom: 18,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  brand: { fontSize: 28, fontWeight: "900", color: "#fff", textAlign: "center" },
  title: { color: "#fff", fontSize: 22, fontWeight: "900", textAlign: "center", marginTop: 8 },

  card: { backgroundColor: PINK_SOFT, borderRadius: 16, padding: 14, gap: 10 },
  avatar: {
    alignSelf: "center",
    width: 100,
    height: 100,
    borderRadius: 999,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImg: { width: "100%", height: "100%" },

  input: {
    borderWidth: 1,
    borderColor: "#fbcfe8",
    borderRadius: 10,
    padding: 10,
    backgroundColor: "#fff",
  },
  primaryBtn: {
    backgroundColor: PINK_3,
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  primaryTxt: { color: "#fff", fontWeight: "900" },
  secondaryBtn: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#fbcfe8",
    padding: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  secondaryTxt: { color: PINK_3, fontWeight: "900" },

  callBtn: {
    backgroundColor: "#22c55e",
    padding: 14,
    borderRadius: 14,
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
  },
  callTxt: { color: "#fff", fontWeight: "900" },

  sectionTitle: { fontWeight: "900", color: "#7a1040" },
  orderRow: { marginBottom: 8 },
  orderText: { fontWeight: "700" },
  muted: { color: "#6b7280", marginTop: 4 },

  logoutBtn: {
    backgroundColor: "#ef4444",
    padding: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  logoutTxt: { color: "#fff", fontWeight: "900" },
});

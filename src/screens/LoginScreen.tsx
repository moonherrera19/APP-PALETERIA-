import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  Platform,
  KeyboardAvoidingView,
  TouchableOpacity,
  Keyboard,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

// Firebase
import { auth, db } from "../services/firebase";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
} from "firebase/auth";
import {
  setDoc,
  getDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

// SQLite
import { saveUserLocal } from "../database/queries/usuarios";

const PINK_2 = "#ec4899";
const PINK_3 = "#be185d";
const BURGUNDY = "#6b0f2a";

export default function LoginScreen({ navigation }) {
  const [tab, setTab] = useState("login");
  const [email, setEmail] = useState("");
  const [tel, setTel] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  // -----------------------------------------
  // LOGIN & REGISTER
  // -----------------------------------------
  const onSubmit = async () => {
    setError("");

    if (tab === "login") {
      try {
        const result = await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password.trim()
        );

        const uid = result.user.uid;
        const snap = await getDoc(doc(db, "usuarios", uid));

        if (!snap.exists()) {
          setError("No existe registro de usuario.");
          return;
        }

        const userData = snap.data();

        saveUserLocal({
          uid: userData.uid,
          nombre: userData.nombre,
          correo: userData.correo,
          rol: userData.rol,
          telefono: userData.telefono || "",
        });

        navigation.replace("RoleRouter", { user: userData });
      } catch (e) {
        setError(e.message);
      }
      return;
    }

    if (password !== confirm) {
      setError("Las contraseñas no coinciden");
      return;
    }

    try {
      const result = await createUserWithEmailAndPassword(
        auth,
        email.trim(),
        password.trim()
      );

      const uid = result.user.uid;

      const newUser = {
        uid,
        nombre: name,
        correo: email,
        telefono: tel,
        direccion: "",
        fechaDeCreacion: serverTimestamp(),
        rol: "cliente",
      };

      await setDoc(doc(db, "usuarios", uid), newUser);
      saveUserLocal(newUser);

      navigation.replace("RoleRouter", { user: newUser });
    } catch (e) {
      setError(e.message);
    }
  };

  // -----------------------------------------
  // INPUT NORMAL
  // -----------------------------------------
  const Input = ({ placeholder, value, onChangeText, keyboardType }) => (
    <View style={styles.inputWrap}>
      <View style={styles.inputBox}>
        <TextInput
          placeholder={placeholder}
          placeholderTextColor="#9ca3af"
          value={value}
          onChangeText={onChangeText}
          style={styles.input}
          keyboardType={keyboardType}
          autoCorrect={false}
          autoCapitalize="none"
          importantForAutofill="no"
          textContentType="none"
        />
        <Ionicons name="chevron-down" size={18} color="#c4c4c4" pointerEvents="none" />
      </View>
    </View>
  );

  // -----------------------------------------
  // INPUT CONTRASEÑA (CORRECTO)
  // -----------------------------------------
  const PasswordInput = ({ placeholder, value, onChangeText }) => (
    <View style={styles.inputWrap}>
      <View style={styles.inputBox}>
        <TextInput
          placeholder={placeholder}
          placeholderTextColor="#9ca3af"
          value={value}
          onChangeText={onChangeText}
          style={styles.input}
          secureTextEntry
          autoCorrect={false}
          autoCapitalize="none"
          autoComplete="password"
          textContentType="password"
        />
        <Ionicons name="lock-closed" size={18} color="#c4c4c4" pointerEvents="none" />
      </View>
    </View>
  );

  // -----------------------------------------
  // UI
  // -----------------------------------------
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="always"
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <LinearGradient
            colors={[PINK_2, PINK_3]}
            style={StyleSheet.absoluteFill}
            pointerEvents="none"
          />
          <Text style={styles.brand}>La{"\n"}La Michoacana</Text>
          <Text style={styles.subBrand}>Aguas, Paletas, Nieves, Pizza</Text>
        </View>

        {/* CONTENIDO */}
        <View style={styles.content}>
          <Text style={styles.title}>Accede a tu cuenta</Text>

          <View style={styles.card}>
            {/* TABS */}
            <View style={styles.tabs}>
              <TouchableOpacity
                onPress={() => {
                  Keyboard.dismiss();
                  setTab("login");
                }}
                style={[styles.tabBtn, tab === "login" && styles.tabBtnActive]}
              >
                <Text style={styles.tabTxt}>Iniciar Sesión</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  Keyboard.dismiss();
                  setTab("register");
                }}
                style={[styles.tabBtn, tab === "register" && styles.tabBtnActive]}
              >
                <Text style={styles.tabTxt}>Registrarme</Text>
              </TouchableOpacity>
            </View>

            {error !== "" && <Text style={styles.error}>{error}</Text>}

            {tab === "login" ? (
              <>
                <Input
                  placeholder="Correo Electrónico"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                />
                <PasswordInput
                  placeholder="Contraseña"
                  value={password}
                  onChangeText={setPassword}
                />
              </>
            ) : (
              <>
                <Input placeholder="Nombre completo" value={name} onChangeText={setName} />
                <Input
                  placeholder="Correo Electrónico"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                />
                <Input
                  placeholder="Teléfono"
                  value={tel}
                  onChangeText={setTel}
                  keyboardType="phone-pad"
                />
                <PasswordInput
                  placeholder="Contraseña"
                  value={password}
                  onChangeText={setPassword}
                />
                <PasswordInput
                  placeholder="Confirmar contraseña"
                  value={confirm}
                  onChangeText={setConfirm}
                />
              </>
            )}

            <TouchableOpacity onPress={onSubmit} style={styles.primaryBtn}>
              <Text style={styles.primaryBtnTxt}>
                {tab === "login" ? "Entrar" : "Crear cuenta"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop: 56,
    paddingBottom: 20,
    paddingHorizontal: 16,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    alignItems: "center",
    overflow: "hidden",
  },
  brand: { color: "#fff", fontSize: 34, fontWeight: "900", textAlign: "center", lineHeight: 34 },
  subBrand: { color: "#ffe4ef", textAlign: "center", fontWeight: "700", marginTop: 6 },
  content: { padding: 16 },
  title: { fontSize: 22, fontWeight: "900", color: "#7a1b42", textAlign: "center", marginVertical: 16 },
  card: { backgroundColor: "#ffdbe9", borderRadius: 16, padding: 14 },
  tabs: { flexDirection: "row", backgroundColor: "#fbd0e1", borderRadius: 12, padding: 4, marginBottom: 12, borderWidth: 1, borderColor: "#f5b7cf" },
  tabBtn: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center" },
  tabBtnActive: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#f4c7d8" },
  tabTxt: { color: "#7a1b42", fontWeight: "700" },
  error: { color: "red", textAlign: "center", marginBottom: 8 },
  inputWrap: { marginBottom: 10 },
  inputBox: {
    backgroundColor: "#fff",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#f1c5d4",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  input: { flex: 1, color: "#111827" },
  primaryBtn: { backgroundColor: BURGUNDY, borderRadius: 10, paddingVertical: 12, alignItems: "center", marginTop: 6 },
  primaryBtnTxt: { color: "#fff", fontWeight: "800" },
});

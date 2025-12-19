import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  SafeAreaView,
  Alert,
} from "react-native";
import { db } from "../../services/firebase";
import { addDoc, collection, doc, updateDoc } from "firebase/firestore";

const PINK = "#ec4899";
const DARK = "#7a1b42";
const SOFT = "#ffe6f0";

export default function AdminProductForm({ route, navigation }: any) {
  const editing = route.params?.product;

  const [nombre, setNombre] = useState(editing?.nombre || "");
  const [precio, setPrecio] = useState(
    editing?.precio?.toString() || ""
  );
  const [descripcion, setDescripcion] = useState(
    editing?.descripcion || ""
  );
  const [saving, setSaving] = useState(false);

  const valid =
    nombre.trim().length > 0 &&
    precio.trim().length > 0 &&
    !isNaN(Number(precio));

  // -----------------------------------------
  // GUARDAR
  // -----------------------------------------
  const submit = async () => {
    if (!valid) {
      Alert.alert("Campos incompletos", "Verifica nombre y precio");
      return;
    }

    try {
      setSaving(true);

      if (editing) {
        await updateDoc(doc(db, "productos", editing.id), {
          nombre: nombre.trim(),
          precio: Number(precio),
          descripcion: descripcion.trim(),
        });

        Alert.alert("Producto actualizado");
      } else {
        await addDoc(collection(db, "productos"), {
          nombre: nombre.trim(),
          precio: Number(precio),
          descripcion: descripcion.trim(),
          activo: true,
          creadoEn: new Date(),
        });

        Alert.alert("Producto creado");
      }

      navigation.goBack();
    } catch (e) {
      console.log(e);
      Alert.alert("Error", "No se pudo guardar el producto");
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <View style={styles.container}>
        {/* HEADER */}
        <Text style={styles.title}>
          {editing ? "Editar Producto" : "Nuevo Producto"}
        </Text>
        <Text style={styles.subtitle}>
          {editing
            ? "Actualiza la información del producto"
            : "Agrega un nuevo producto al catálogo"}
        </Text>

        {/* INPUTS */}
        <Text style={styles.label}>Nombre</Text>
        <TextInput
          value={nombre}
          onChangeText={setNombre}
          placeholder="Ej. Paleta de mango"
          style={styles.input}
        />

        <Text style={styles.label}>Precio</Text>
        <TextInput
          value={precio}
          onChangeText={setPrecio}
          placeholder="Ej. 25"
          keyboardType="numeric"
          style={styles.input}
        />

        <Text style={styles.label}>Descripción (opcional)</Text>
        <TextInput
          value={descripcion}
          onChangeText={setDescripcion}
          placeholder="Descripción breve del producto"
          style={[styles.input, styles.textArea]}
          multiline
        />

        {/* BOTÓN */}
        <Pressable
          style={[
            styles.btn,
            (!valid || saving) && styles.btnDisabled,
          ]}
          onPress={submit}
          disabled={!valid || saving}
        >
          <Text style={styles.btnTxt}>
            {saving
              ? "Guardando…"
              : editing
              ? "Actualizar producto"
              : "Crear producto"}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

/* STYLES */

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },

  title: {
    fontSize: 24,
    fontWeight: "900",
    color: DARK,
  },
  subtitle: {
    color: DARK,
    marginBottom: 20,
    fontWeight: "600",
  },

  label: {
    fontWeight: "800",
    color: DARK,
    marginBottom: 6,
    marginTop: 8,
  },

  input: {
    backgroundColor: SOFT,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#f3c1d4",
    marginBottom: 6,
    color: DARK,
  },

  textArea: {
    minHeight: 80,
    textAlignVertical: "top",
  },

  btn: {
    backgroundColor: PINK,
    padding: 16,
    borderRadius: 16,
    marginTop: 20,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  btnTxt: {
    color: "#fff",
    fontWeight: "900",
    textAlign: "center",
    fontSize: 16,
  },
});

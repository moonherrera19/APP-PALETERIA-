import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Pressable,
  SafeAreaView,
  Alert,
} from "react-native";
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
} from "firebase/firestore";
import { Ionicons } from "@expo/vector-icons";
import { db } from "../../services/firebase";

const DARK = "#7a1b42";
const SOFT = "#ffe6f0";
const PINK = "#ec4899";

const ROLES = ["admin", "cliente", "repartidor"];

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "usuarios"), (snap) =>
      setUsers(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    );
    return unsub;
  }, []);

  // -----------------------------------------
  // CAMBIAR ROL
  // -----------------------------------------
  const changeRole = async (userId: string, newRole: string) => {
    try {
      await updateDoc(doc(db, "usuarios", userId), {
        rol: newRole,
      });
      Alert.alert("Rol actualizado", `Nuevo rol: ${newRole}`);
    } catch (e) {
      console.log(e);
      Alert.alert("Error", "No se pudo cambiar el rol");
    }
  };

  const renderItem = ({ item }: any) => (
    <View style={styles.card}>
      {/* INFO */}
      <View style={styles.info}>
        <Ionicons name="person-circle" size={38} color={DARK} />
        <View style={{ marginLeft: 10 }}>
          <Text style={styles.name}>{item.nombre}</Text>
          <Text style={styles.email}>{item.correo}</Text>
        </View>
      </View>

      {/* ROL */}
      <Text style={styles.roleLabel}>Rol actual</Text>
      <View style={styles.roles}>
        {ROLES.map((role) => {
          const active = item.rol === role;
          return (
            <Pressable
              key={role}
              style={[
                styles.roleBtn,
                active && styles.roleBtnActive,
              ]}
              onPress={() => {
                if (!active) {
                  changeRole(item.id, role);
                }
              }}
            >
              <Text
                style={[
                  styles.roleTxt,
                  active && styles.roleTxtActive,
                ]}
              >
                {role}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <View style={styles.container}>
        {/* HEADER */}
        <Text style={styles.title}>Usuarios</Text>
        <Text style={styles.subtitle}>
          Gestiona los roles de los usuarios
        </Text>

        {/* LISTA */}
        <FlatList
          data={users}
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
  container: { padding: 16 },

  title: {
    fontSize: 24,
    fontWeight: "900",
    color: DARK,
  },
  subtitle: {
    color: DARK,
    marginBottom: 14,
    fontWeight: "600",
  },

  card: {
    backgroundColor: SOFT,
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
  },

  info: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },

  name: {
    fontWeight: "900",
    color: DARK,
    fontSize: 16,
  },
  email: {
    color: DARK,
    fontSize: 12,
    opacity: 0.8,
  },

  roleLabel: {
    fontWeight: "800",
    color: DARK,
    marginBottom: 6,
  },

  roles: {
    flexDirection: "row",
    justifyContent: "space-between",
  },

  roleBtn: {
    flex: 1,
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 10,
    backgroundColor: "#f3c1d4",
    alignItems: "center",
  },
  roleBtnActive: {
    backgroundColor: PINK,
  },

  roleTxt: {
    fontWeight: "800",
    fontSize: 12,
    color: DARK,
  },
  roleTxtActive: {
    color: "#fff",
  },
});

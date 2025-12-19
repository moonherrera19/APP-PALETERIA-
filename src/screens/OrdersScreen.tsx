import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  StyleSheet,
  TextInput,
  RefreshControl,
} from "react-native";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { collection, query, where, orderBy, getDocs } from "firebase/firestore";
import { auth, db } from "../services/firebase";

type CustomerStackParamList = {
  Menu: undefined;
  Orders: undefined;
  OrderDetail: { orderId: string };
};

type Nav = NativeStackNavigationProp<CustomerStackParamList>;

const PINK_2 = "#ec4899";
const PINK_3 = "#be185d";
const BG_SOFT = "#fef2f7";

type OrderStatus =
  | "pendiente"
  | "preparando"
  | "listo"
  | "en camino"
  | "entregado"
  | "cancelado";

type Order = {
  id: string;
  total: number;
  fecha: any;
  estatus: OrderStatus;
  items: any[];
};

export default function OrdersScreen() {
  const navigation = useNavigation<Nav>();
  const [orders, setOrders] = useState<Order[]>([]);
  const [queryTxt, setQueryTxt] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const loadOrders = async () => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, "pedidos"),
      where("cliente", "==", auth.currentUser.uid),
      orderBy("fecha", "desc")
    );

    const snap = await getDocs(q);
    const data = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as any),
    }));

    setOrders(data);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  }, []);

  const filtered = useMemo(() => {
    if (!queryTxt.trim()) return orders;
    return orders.filter(
      (o) =>
        o.id.includes(queryTxt) ||
        o.estatus.toLowerCase().includes(queryTxt.toLowerCase())
    );
  }, [orders, queryTxt]);

  return (
    <View style={{ flex: 1, backgroundColor: BG_SOFT }}>
      <LinearGradient colors={[PINK_2, PINK_3]} style={styles.header}>
        <Text style={styles.title}>Mis pedidos</Text>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} />
          <TextInput
            placeholder="Buscar pedido..."
            value={queryTxt}
            onChangeText={setQueryTxt}
            style={{ flex: 1 }}
          />
        </View>
      </LinearGradient>

      <FlatList
        data={filtered}
        keyExtractor={(i) => i.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialCommunityIcons
              name="package-variant"
              size={32}
              color="#7a1b42"
            />
            <Text>No tienes pedidos aún</Text>
          </View>
        }
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.folio}>Pedido #{item.id.slice(0, 6)}</Text>
            <Text>Estatus: {item.estatus}</Text>
            <Text>Total: ${item.total.toFixed(2)}</Text>

            <Pressable
              style={styles.btn}
              onPress={() =>
                navigation.navigate("OrderDetail", { orderId: item.id })
              }
            >
              <Text style={styles.btnTxt}>Ver detalle</Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  header: { padding: 16, borderBottomLeftRadius: 20, borderBottomRightRadius: 20 },
  title: { color: "#fff", fontSize: 22, fontWeight: "900" },
  searchBox: {
    backgroundColor: "#fff",
    marginTop: 10,
    borderRadius: 12,
    padding: 8,
    flexDirection: "row",
    gap: 6,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  folio: { fontWeight: "900", color: "#7a1b42" },
  btn: {
    marginTop: 8,
    backgroundColor: PINK_2,
    padding: 8,
    borderRadius: 10,
    alignItems: "center",
  },
  btnTxt: { color: "#fff", fontWeight: "800" },
  empty: { alignItems: "center", marginTop: 40 },
});

import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// ===============================
// SCREENS DEL CLIENTE
// ===============================
import MenuScreen from "../screens/MenuScreen";
import ProductDetailScreen from "../screens/ProductDetailScreen";
import CheckoutScreen from "../screens/CheckoutScreen";
import OrdersScreen from "../screens/OrdersScreen";
import OrderDetailScreen from "../screens/OrderDetailScreen";
import TrackingScreen from "../screens/TrackingScreen";
import OrderLiveMap from "../screens/OrderLiveMap";

// ===============================
// TIPOS DE RUTAS
// ===============================
export type CustomerStackParamList = {
  Menu: undefined;
  ProductDetail: { productId: string };
  Checkout: undefined;
  Orders: undefined;
  OrderDetail: { orderId: string };
  Tracking: { orderId: string };   // ⬅️ coherente con el flujo real
  OrderLiveMap: { orderId: string };
};

// ===============================
// STACK TIPADO
// ===============================
const Stack = createNativeStackNavigator<CustomerStackParamList>();

// ===============================
// NAVEGADOR CLIENTE
// ===============================
export default function CustomerStack() {
  return (
    <Stack.Navigator
      initialRouteName="Menu"
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="Menu" component={MenuScreen} />
      <Stack.Screen name="ProductDetail" component={ProductDetailScreen} />
      <Stack.Screen name="Checkout" component={CheckoutScreen} />
      <Stack.Screen name="Orders" component={OrdersScreen} />
      <Stack.Screen name="OrderDetail" component={OrderDetailScreen} />
      <Stack.Screen name="Tracking" component={TrackingScreen} />
      <Stack.Screen name="OrderLiveMap" component={OrderLiveMap} />
    </Stack.Navigator>
  );
}

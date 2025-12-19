import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

// Pantallas del Admin
import AdminHome from "../screens/admin/AdminHome";
import AdminOrders from "../screens/admin/AdminOrders";
import AdminOrderDetail from "../screens/admin/AdminOrderDetail";
import AdminProducts from "../screens/admin/AdminProducts";
import AdminProductForm from "../screens/admin/AdminProductForm";
import AdminUsers from "../screens/admin/AdminUsers";
import AdminReports from "../screens/admin/AdminReports";

export type AdminStackParamList = {
  AdminHome: undefined;
  AdminOrders: undefined;
  AdminOrderDetail: { orderId: string };
  AdminProducts: undefined;
  AdminProductForm: { productId?: string };
  AdminUsers: undefined;
  AdminReports: undefined;
};

const Stack = createNativeStackNavigator<AdminStackParamList>();

export default function AdminStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdminHome" component={AdminHome} />
      <Stack.Screen name="AdminOrders" component={AdminOrders} />
      <Stack.Screen name="AdminOrderDetail" component={AdminOrderDetail} />
      <Stack.Screen name="AdminProducts" component={AdminProducts} />
      <Stack.Screen name="AdminProductForm" component={AdminProductForm} />
      <Stack.Screen name="AdminUsers" component={AdminUsers} />
      <Stack.Screen name="AdminReports" component={AdminReports} />
    </Stack.Navigator>
  );
}

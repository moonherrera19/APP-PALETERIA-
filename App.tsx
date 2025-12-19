// 👇 Obligatorio para background tasks
import "./src/background/locationTask";
import "./src/background/geofenceTask";

// 👇 Obligatorio para que Expo cargue SQLite moderno (SDK 50+)
import "expo-sqlite";

import React, { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import {
  NavigationContainer,
  DefaultTheme,
  Theme,
} from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Ionicons } from "@expo/vector-icons";

// Contexto
import { CartProvider } from "./src/context/CartContext";

// SQLite init
import { initDB } from "./src/database/init";
import { verBD } from "./src/database/db";

// Screens
import LoginScreen from "./src/screens/LoginScreen";
import CartScreen from "./src/screens/CartScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
import OrderDetailScreen from "./src/screens/OrderDetailScreen"; // ✅ AÑADIDO

// Navegadores por rol
import CustomerStack from "./src/navigation/CustomerStack";
import AdminStack from "./src/navigation/AdminStack";
import DeliveryStack from "./src/navigation/DeliveryStack";

// Router de roles
import RoleRouter from "./src/navigation/RoleRouter";

// ----------- BOTTOM TABS (solo cliente) -------------
export type RootTabParamList = {
  Menu: undefined;
  Cart: undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

function CustomerTabs() {
  return (
    <Tab.Navigator
      initialRouteName="Menu"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#ec4899",
        tabBarInactiveTintColor: "#6b7280",
        tabBarStyle: { height: 64 },
        tabBarLabelStyle: { fontSize: 12, paddingBottom: 6 },
        tabBarIcon: ({ color, size }) => {
          const icons = {
            Menu: "home",
            Cart: "cart",
            Profile: "person-circle",
          } as any;
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Menu" component={CustomerStack} options={{ title: "Inicio" }} />
      <Tab.Screen name="Cart" component={CartScreen} options={{ title: "Carrito" }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: "Perfil" }} />
    </Tab.Navigator>
  );
}

// ----------- STACK PRINCIPAL -------------
const RootStack = createNativeStackNavigator();

const PinkNavTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: "#ec4899",
    background: "#ffffff",
    card: "#ffffff",
    text: "#111827",
    border: "#f1f5f9",
    notification: "#be185d",
  },
};

// ----------- APP PRINCIPAL -------------
export default function App() {
  // ⬇️ Inicializar SQLite + ver BD al arrancar
  useEffect(() => {
    initDB();
    verBD();
  }, []);

  return (
    <CartProvider>
      <NavigationContainer theme={PinkNavTheme}>
        <StatusBar style="dark" />

        <RootStack.Navigator>
          <RootStack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
          />
          <RootStack.Screen
            name="RoleRouter"
            component={RoleRouter}
            options={{ headerShown: false }}
          />
          <RootStack.Screen
            name="CustomerTabs"
            component={CustomerTabs}
            options={{ headerShown: false }}
          />
          <RootStack.Screen
            name="AdminStack"
            component={AdminStack}
            options={{ headerShown: false }}
          />
          <RootStack.Screen
            name="DeliveryStack"
            component={DeliveryStack}
            options={{ headerShown: false }}
          />

          {/* ✅ ESTA ES LA CLAVE */}
          <RootStack.Screen
            name="OrderDetail"
            component={OrderDetailScreen}
            options={{
              headerShown: true,
              title: "Detalle del pedido",
            }}
          />
        </RootStack.Navigator>
      </NavigationContainer>
    </CartProvider>
  );
}

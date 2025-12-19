import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import DeliveryHome from "../screens/delivery/DeliveryHome";
import DeliveryOrders from "../screens/delivery/DeliveryOrders";
import DeliveryOrderDetail from "../screens/delivery/DeliveryOrderDetail";
import DeliveryHistory from "../screens/delivery/DeliveryHistory";
import DeliveryMap from "../screens/delivery/DeliveryMap";

const Stack = createNativeStackNavigator();

export default function DeliveryStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="DeliveryHome" component={DeliveryHome} />
      <Stack.Screen name="DeliveryOrders" component={DeliveryOrders} />
      <Stack.Screen name="DeliveryOrderDetail" component={DeliveryOrderDetail} />
      <Stack.Screen name="DeliveryHistory" component={DeliveryHistory} />
      <Stack.Screen name="DeliveryMap" component={DeliveryMap} />
    </Stack.Navigator>
  );
}

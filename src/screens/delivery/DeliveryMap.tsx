import React, { useEffect, useState } from "react";
import { View, ActivityIndicator } from "react-native";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";

export default function DeliveryMap({ route }: any) {
  const { order } = route.params;
  const destino = order.ubicacionEntrega;

  const [pos, setPos] = useState<any>(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return;

      const loc = await Location.getCurrentPositionAsync({});
      setPos(loc.coords);
    })();
  }, []);

  if (!pos) {
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <MapView
      style={{ flex: 1 }}
      initialRegion={{
        latitude: pos.latitude,
        longitude: pos.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }}
    >
      <Marker
        coordinate={{
          latitude: pos.latitude,
          longitude: pos.longitude,
        }}
        title="Tú"
        pinColor="blue"
      />

      <Marker
        coordinate={{
          latitude: destino.lat,
          longitude: destino.lng,
        }}
        title="Entrega"
        pinColor="red"
      />
    </MapView>
  );
}

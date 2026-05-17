import { Tabs } from "expo-router";
import { Platform, Text } from "react-native";

/**
 * Tab navigator layout for the main Memory Cinema app sections.
 * Tabs: Memories (library), Render (queue/status), Profile.
 * Uses a dark cinematic theme consistent with the brand identity.
 */
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#0a0a0a",
          borderTopColor: "#1a1a1a",
          borderTopWidth: 1,
          height: Platform.OS === "ios" ? 88 : 64,
          paddingBottom: Platform.OS === "ios" ? 28 : 8,
          paddingTop: 8,
        },
        tabBarActiveTintColor: "#c9a84c",
        tabBarInactiveTintColor: "#4a4a4a",
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "500",
          letterSpacing: 0.5,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Memories",
          tabBarIcon: ({ color }) => (
            <Text style={{ color, fontSize: 20 }}>🎞</Text>
          ),
        }}
      />
      <Tabs.Screen
        name="render"
        options={{
          title: "Render",
          tabBarIcon: ({ color }) => (
            <Text style={{ color, fontSize: 20 }}>🎬</Text>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color }) => (
            <Text style={{ color, fontSize: 20 }}>👤</Text>
          ),
        }}
      />
    </Tabs>
  );
}

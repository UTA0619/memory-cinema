import { Tabs } from 'expo-router';
import { Film, Camera, User } from 'lucide-react-native';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarStyle: {
          backgroundColor: '#0a0a0a',
          borderTopColor: '#1a1a1a',
          borderTopWidth: 1,
        },
        tabBarActiveTintColor: '#c9a84c',
        tabBarInactiveTintColor: '#4a4a4a',
        headerStyle: { backgroundColor: '#0a0a0a' },
        headerTintColor: '#c9a84c',
        headerTitleStyle: { fontFamily: 'PlayfairDisplay_700Bold' },
      }}
    >
      <Tabs.Screen
        name="memories"
        options={{
          title: 'Memories',
          tabBarIcon: ({ color, size }) => (
            <Film color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="render"
        options={{
          title: 'Render',
          tabBarIcon: ({ color, size }) => (
            <Camera color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <User color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}

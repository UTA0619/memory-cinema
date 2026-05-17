import { View, Text, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

/**
 * Home screen — shows recent memories and quick-capture CTA.
 */
export default function HomeScreen() {
  return (
    <SafeAreaView className="flex-1 bg-cinema-black">
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 16 }}>
        <Text className="text-cinema-cream text-3xl font-bold tracking-wider mb-2">
          Memory Cinema
        </Text>
        <Text className="text-cinema-gold text-sm tracking-widest uppercase mb-8">
          Your life, in cinematic form
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

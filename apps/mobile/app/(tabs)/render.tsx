import { View, Text, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

/**
 * Render queue screen — shows in-progress and completed cinema renders.
 */
export default function RenderScreen() {
  return (
    <SafeAreaView className="flex-1 bg-cinema-black">
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 16 }}>
        <Text className="text-cinema-cream text-3xl font-bold tracking-wider mb-2">
          Render Queue
        </Text>
        <Text className="text-cinema-gold text-sm tracking-widest uppercase mb-8">
          Your cinematic renders
        </Text>
        <View className="flex-1 items-center justify-center py-16">
          <Text className="text-cinema-charcoal text-base text-center">
            No renders in progress.{"\n"}Capture a memory to get started.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

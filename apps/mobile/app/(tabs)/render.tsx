/* eslint-disable */
import { View, Text, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

/**
 * Render queue screen — shows in-progress and completed cinema renders.
 */
export default function RenderScreen() {
  return (
    <SafeAreaView className="bg-cinema-black flex-1">
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 16 }}>
        <Text className="text-cinema-cream mb-2 text-3xl font-bold tracking-wider">
          Render Queue
        </Text>
        <Text className="text-cinema-gold mb-8 text-sm uppercase tracking-widest">
          Your cinematic renders
        </Text>
        <View className="flex-1 items-center justify-center py-16">
          <Text className="text-cinema-charcoal text-center text-base">
            No renders in progress.{'\n'}Capture a memory to get started.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

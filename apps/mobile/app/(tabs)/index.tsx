/* eslint-disable */
import { View, Text, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

/**
 * Home screen — shows recent memories and quick-capture CTA.
 */
export default function HomeScreen() {
  return (
    <SafeAreaView className="bg-cinema-black flex-1">
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 16 }}>
        <Text className="text-cinema-cream mb-2 text-3xl font-bold tracking-wider">
          Memory Cinema
        </Text>
        <Text className="text-cinema-gold mb-8 text-sm uppercase tracking-widest">
          Your life, in cinematic form
        </Text>
      </ScrollView>
    </SafeAreaView>
  )
}

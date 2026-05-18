/* eslint-disable */
import { View, Text, ScrollView, TouchableOpacity } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

/**
 * Profile screen — shows user account info, subscription status, settings.
 */
export default function ProfileScreen() {
  return (
    <SafeAreaView className="bg-cinema-black flex-1">
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 16 }}>
        <Text className="text-cinema-cream mb-2 text-3xl font-bold tracking-wider">Profile</Text>
        <Text className="text-cinema-gold mb-8 text-sm uppercase tracking-widest">
          Your account
        </Text>

        <View className="bg-cinema-charcoal mb-4 rounded-xl p-4">
          <Text className="text-cinema-cream mb-1 text-base font-semibold">Account</Text>
          <Text className="text-cinema-gold/60 text-sm">Sign in to access all features</Text>
        </View>

        <View className="bg-cinema-charcoal mb-4 rounded-xl p-4">
          <Text className="text-cinema-cream mb-1 text-base font-semibold">Subscription</Text>
          <Text className="text-cinema-gold/60 text-sm">Free plan</Text>
        </View>

        <TouchableOpacity className="bg-cinema-gold mt-4 items-center rounded-xl p-4">
          <Text className="text-cinema-black text-sm font-bold uppercase tracking-widest">
            Upgrade to Cinema Pro
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}

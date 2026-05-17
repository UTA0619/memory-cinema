import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

/**
 * Profile screen — shows user account info, subscription status, settings.
 */
export default function ProfileScreen() {
  return (
    <SafeAreaView className="flex-1 bg-cinema-black">
      <ScrollView className="flex-1" contentContainerStyle={{ padding: 16 }}>
        <Text className="text-cinema-cream text-3xl font-bold tracking-wider mb-2">
          Profile
        </Text>
        <Text className="text-cinema-gold text-sm tracking-widest uppercase mb-8">
          Your account
        </Text>

        <View className="bg-cinema-charcoal rounded-xl p-4 mb-4">
          <Text className="text-cinema-cream text-base font-semibold mb-1">
            Account
          </Text>
          <Text className="text-cinema-gold/60 text-sm">
            Sign in to access all features
          </Text>
        </View>

        <View className="bg-cinema-charcoal rounded-xl p-4 mb-4">
          <Text className="text-cinema-cream text-base font-semibold mb-1">
            Subscription
          </Text>
          <Text className="text-cinema-gold/60 text-sm">Free plan</Text>
        </View>

        <TouchableOpacity className="bg-cinema-gold rounded-xl p-4 items-center mt-4">
          <Text className="text-cinema-black font-bold tracking-widest uppercase text-sm">
            Upgrade to Cinema Pro
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

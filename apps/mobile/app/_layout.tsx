import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import '../global.css'

/**
 * ClerkProvider stub — replace with real @clerk/clerk-expo provider once
 * CLERK_PUBLISHABLE_KEY env var is wired up via app.config.ts extras.
 */
function ClerkProviderStub({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

/**
 * Root layout for Memory Cinema mobile app.
 * Wraps the entire app with gesture handler support, auth provider, and sets
 * up the navigation stack with cinematic dark theme defaults.
 */
export default function RootLayout() {
  return (
    <ClerkProviderStub>
      <GestureHandlerRootView className="bg-cinema-black flex-1">
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#000000' },
            animation: 'fade',
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="memory/[id]"
            options={{
              headerShown: false,
              presentation: 'modal',
              animation: 'slide_from_bottom',
            }}
          />
          <Stack.Screen
            name="capture"
            options={{
              headerShown: false,
              presentation: 'fullScreenModal',
            }}
          />
          <Stack.Screen
            name="player/[id]"
            options={{
              headerShown: false,
              presentation: 'fullScreenModal',
              animation: 'fade',
            }}
          />
        </Stack>
      </GestureHandlerRootView>
    </ClerkProviderStub>
  )
}

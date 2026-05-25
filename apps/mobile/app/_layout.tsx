/* eslint-disable */
import { useEffect, useState } from 'react'
import { AppState, Platform, StyleSheet } from 'react-native'
import { Stack, router } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import AsyncStorage from '@react-native-async-storage/async-storage'
import * as TrackingTransparency from 'expo-tracking-transparency'
import { supabase } from '../lib/supabase'
import type { Session } from '@supabase/supabase-js'

export default function RootLayout() {
  // undefined = still loading, null = logged out, Session = logged in
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  const [onboardingDone, setOnboardingDone] = useState<boolean | undefined>(undefined)

  // Request App Tracking Transparency on iOS 14.5+
  useEffect(() => {
    if (Platform.OS !== 'ios') return
    ;(async () => {
      const { status } = await TrackingTransparency.getTrackingPermissionsAsync()
      if (status === 'undetermined') {
        await TrackingTransparency.requestTrackingPermissionsAsync()
      }
    })()
  }, [])

  // Supabase auth state listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session))

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

    // Keep tokens fresh when app returns to foreground
    const appStateSub = AppState.addEventListener('change', (state) => {
      if (state === 'active') supabase.auth.startAutoRefresh()
      else supabase.auth.stopAutoRefresh()
    })

    return () => {
      subscription.unsubscribe()
      appStateSub.remove()
    }
  }, [])

  // Check if onboarding was completed
  useEffect(() => {
    AsyncStorage.getItem('onboarding_done').then((v) => setOnboardingDone(v === '1'))
  }, [])

  // Navigate once both states are resolved
  useEffect(() => {
    if (session === undefined || onboardingDone === undefined) return
    if (!onboardingDone) {
      router.replace('/onboarding')
    } else if (!session) {
      router.replace('/(auth)/login')
    } else {
      router.replace('/(tabs)')
    }
  }, [session, onboardingDone])

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#0A0A0F' },
            animation: 'fade',
          }}
        >
          <Stack.Screen name="onboarding" options={{ animation: 'none' }} />
          <Stack.Screen name="(auth)" options={{ animation: 'none' }} />
          <Stack.Screen name="(tabs)" options={{ animation: 'none' }} />
          <Stack.Screen
            name="memory/[id]"
            options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="capture"
            options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }}
          />
          <Stack.Screen
            name="player/[id]"
            options={{ presentation: 'fullScreenModal', animation: 'fade' }}
          />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  )
}

const styles = StyleSheet.create({ root: { flex: 1 } })

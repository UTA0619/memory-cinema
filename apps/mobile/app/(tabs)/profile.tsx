/* eslint-disable */
import { Ionicons } from '@expo/vector-icons'
import * as Haptics from 'expo-haptics'
import { router } from 'expo-router'
import { useEffect, useState } from 'react'
import {
  Alert,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { User } from '@supabase/supabase-js'
import { supabase } from '../../lib/supabase'
import { useMemories, useRenders } from '../../lib/use-memories'

const PRIVACY_URL = 'https://memorycinema.app/privacy'
const TERMS_URL = 'https://memorycinema.app/terms'

const SETTINGS = [
  {
    label: 'Notifications',
    icon: 'notifications-outline' as const,
    sub: 'Render completion, reminders',
  },
  { label: 'Storage', icon: 'cloud-outline' as const, sub: 'Manage your memory files' },
  { label: 'Privacy', icon: 'lock-closed-outline' as const, sub: 'Data & sharing preferences' },
  { label: 'Help & Support', icon: 'chatbubble-outline' as const, sub: 'FAQs and contact' },
  { label: 'About', icon: 'information-circle-outline' as const, sub: 'Version 1.0.0' },
]

const PRO_FEATURES = [
  { icon: '🎬', text: 'Unlimited renders per month' },
  { icon: '✨', text: 'Custom cinematic styles' },
  { icon: '4K', text: '4K export quality' },
  { icon: '🚫', text: 'No watermark' },
  { icon: '⚡', text: 'Priority AI processing' },
  { icon: '📅', text: '1-year render history' },
]

export default function ProfileScreen() {
  const [user, setUser] = useState<User | null>(null)
  const [showUpgradeModal, setShowUpgradeModal] = useState(false)

  const { memories } = useMemories()
  const { renders } = useRenders()

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => setUser(user))
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_e, s) => setUser(s?.user ?? null))
    return () => subscription.unsubscribe()
  }, [])

  async function handleSignOut() {
    Alert.alert('サインアウト', 'サインアウトしますか？', [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: 'サインアウト',
        style: 'destructive',
        onPress: async () => {
          await supabase.auth.signOut()
          router.replace('/(auth)/login')
        },
      },
    ])
  }

  function handleUpgradePress() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)
    setShowUpgradeModal(true)
  }

  const displayName = user?.user_metadata?.display_name || user?.user_metadata?.full_name || 'User'
  const email = user?.email || ''
  const initial = displayName.charAt(0).toUpperCase()

  const renderedCount = renders.filter((r) => r).length
  const totalRuntime = renders.reduce((acc, r) => {
    const [m] = r.duration.split(':').map(Number)
    return acc + (m || 0)
  }, 0)

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.headerTitle} accessibilityRole="header">
            Profile
          </Text>
          <Text style={styles.headerSubtitle}>Your account</Text>
        </View>

        {/* Avatar */}
        <View style={styles.avatarSection} accessibilityLabel={`${displayName}, ${email}`}>
          <View style={styles.avatarRing}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initial}</Text>
            </View>
          </View>
          <Text style={styles.userName}>{displayName}</Text>
          <Text style={styles.userEmail}>{email}</Text>
          <View style={styles.freePlanBadge}>
            <Text style={styles.freePlanText}>✦ Free Plan</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow} accessibilityLabel="Account statistics">
          {[
            { label: 'Memories', value: String(memories.length) },
            { label: 'Films Made', value: String(renderedCount) },
            { label: 'Minutes', value: String(totalRuntime) },
          ].map((s) => (
            <View
              key={s.label}
              style={styles.statCard}
              accessibilityLabel={`${s.label}: ${s.value}`}
            >
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Upgrade card */}
        <View style={styles.upgradeCard}>
          <View style={styles.upgradeTextBlock}>
            <Text style={styles.upgradeTitle}>Cinema Pro</Text>
            <Text style={styles.upgradeDescription}>
              Unlimited renders · Custom styles · 4K export · No watermark
            </Text>
          </View>
          <TouchableOpacity
            style={styles.upgradeButton}
            onPress={handleUpgradePress}
            activeOpacity={0.85}
            accessibilityRole="button"
            accessibilityLabel="Upgrade to Cinema Pro"
            accessibilityHint="Opens Cinema Pro feature details"
          >
            <Text style={styles.upgradeButtonText}>Upgrade →</Text>
          </TouchableOpacity>
        </View>

        {/* Settings */}
        <Text style={styles.sectionTitle}>Settings</Text>
        <View style={styles.settingsList}>
          {SETTINGS.map((item, index) => (
            <TouchableOpacity
              key={item.label}
              style={[styles.settingRow, index < SETTINGS.length - 1 && styles.settingRowBorder]}
              activeOpacity={0.7}
              onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
              accessibilityRole="button"
              accessibilityLabel={item.label}
              accessibilityHint={item.sub}
            >
              <Ionicons name={item.icon} size={20} color="#888" />
              <View style={styles.settingTextBlock}>
                <Text style={styles.settingLabel}>{item.label}</Text>
                <Text style={styles.settingSub}>{item.sub}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color="#444" />
            </TouchableOpacity>
          ))}
        </View>

        {/* Sign Out */}
        <TouchableOpacity
          style={styles.signOutButton}
          onPress={handleSignOut}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Sign out"
        >
          <Ionicons name="log-out-outline" size={18} color="#E85454" style={{ marginRight: 8 }} />
          <Text style={styles.signOutText}>サインアウト</Text>
        </TouchableOpacity>

        {/* Privacy & Terms links */}
        <View style={styles.legalRow}>
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
              Linking.openURL(PRIVACY_URL)
            }}
            accessibilityRole="link"
            accessibilityLabel="Privacy Policy"
          >
            <Text style={styles.legalLink}>Privacy Policy</Text>
          </TouchableOpacity>
          <Text style={styles.legalDot}>·</Text>
          <TouchableOpacity
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
              Linking.openURL(TERMS_URL)
            }}
            accessibilityRole="link"
            accessibilityLabel="Terms of Service"
          >
            <Text style={styles.legalLink}>Terms of Service</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.versionText}>Memory Cinema v1.0.0</Text>
      </ScrollView>

      {/* ── Cinema Pro upgrade modal ────────────────────────────── */}
      <Modal
        visible={showUpgradeModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowUpgradeModal(false)}
        accessibilityViewIsModal
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setShowUpgradeModal(false)}>
          <Pressable style={styles.modalSheet} onPress={() => {}}>
            {/* Handle */}
            <View style={styles.modalHandle} accessibilityElementsHidden />

            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle} accessibilityRole="header">
                Cinema Pro
              </Text>
              <Text style={styles.modalSubtitle}>Coming Soon</Text>
            </View>

            {/* Feature list */}
            <View style={styles.featureList} accessibilityLabel="Cinema Pro features">
              {PRO_FEATURES.map((f) => (
                <View key={f.text} style={styles.featureRow} accessibilityLabel={f.text}>
                  <View style={styles.featureIconWrap} accessibilityElementsHidden>
                    <Text style={styles.featureIcon}>{f.icon}</Text>
                  </View>
                  <Text style={styles.featureText}>{f.text}</Text>
                  <Ionicons
                    name="checkmark-circle"
                    size={18}
                    color="#C9A84C"
                    accessibilityElementsHidden
                  />
                </View>
              ))}
            </View>

            {/* Coming soon note */}
            <View style={styles.comingSoonNote}>
              <Text style={styles.comingSoonText}>
                Cinema Pro is coming soon. Early access members will be notified first with a
                special launch discount.
              </Text>
            </View>

            {/* CTA */}
            <TouchableOpacity
              style={styles.notifyButton}
              onPress={() => {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)
                setShowUpgradeModal(false)
                Alert.alert(
                  "You're on the list! ✓",
                  "We'll notify you when Cinema Pro launches with an exclusive early-bird offer.",
                  [{ text: 'Perfect' }],
                )
              }}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Notify me when Cinema Pro launches"
            >
              <Text style={styles.notifyButtonText}>Notify Me at Launch</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalDismiss}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
                setShowUpgradeModal(false)
              }}
              accessibilityRole="button"
              accessibilityLabel="Dismiss Cinema Pro modal"
            >
              <Text style={styles.modalDismissText}>Maybe later</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0F' },
  scrollContent: { paddingBottom: 120 },
  header: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 16 },
  headerTitle: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontSize: 26,
    fontWeight: '700',
    color: '#C9A84C',
    letterSpacing: 0.5,
  },
  headerSubtitle: { fontSize: 12, color: '#666', marginTop: 2 },
  avatarSection: { alignItems: 'center', paddingVertical: 24, gap: 8 },
  avatarRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: 'rgba(201,168,76,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: 'rgba(201,168,76,0.18)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: { fontSize: 28, fontWeight: '700', color: '#C9A84C' },
  userName: {
    fontSize: 20,
    fontWeight: '700',
    color: '#F5F0E8',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
  },
  userEmail: { fontSize: 13, color: '#666' },
  freePlanBadge: {
    backgroundColor: 'rgba(201,168,76,0.1)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.25)',
  },
  freePlanText: { fontSize: 12, color: '#C9A84C', fontWeight: '600' },
  statsRow: { flexDirection: 'row', paddingHorizontal: 20, gap: 10, marginBottom: 20 },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    paddingVertical: 14,
    alignItems: 'center',
  },
  statValue: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontSize: 22,
    fontWeight: '700',
    color: '#F5F0E8',
  },
  statLabel: { fontSize: 11, color: '#555', marginTop: 2 },
  upgradeCard: {
    marginHorizontal: 20,
    marginBottom: 28,
    backgroundColor: 'rgba(201,168,76,0.08)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.25)',
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  upgradeTextBlock: { flex: 1, gap: 4 },
  upgradeTitle: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontSize: 16,
    fontWeight: '700',
    color: '#C9A84C',
  },
  upgradeDescription: { fontSize: 12, color: '#888', lineHeight: 16 },
  upgradeButton: {
    backgroundColor: '#C9A84C',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  upgradeButtonText: { color: '#0A0A0F', fontSize: 13, fontWeight: '700' },
  sectionTitle: {
    fontSize: 12,
    color: '#555',
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  settingsList: {
    marginHorizontal: 20,
    backgroundColor: '#111118',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    overflow: 'hidden',
    marginBottom: 24,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
  },
  settingRowBorder: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  settingTextBlock: { flex: 1 },
  settingLabel: { fontSize: 14, color: '#E5E5E5', fontWeight: '500' },
  settingSub: { fontSize: 11, color: '#555', marginTop: 1 },
  signOutButton: {
    marginHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(232,84,84,0.3)',
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  signOutText: { fontSize: 14, color: '#E85454', fontWeight: '600' },
  legalRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  legalLink: { fontSize: 12, color: '#555', textDecorationLine: 'underline' },
  legalDot: { fontSize: 12, color: '#333' },
  versionText: { textAlign: 'center', fontSize: 11, color: '#333', marginBottom: 8 },

  // ── Modal styles ──────────────────────────────────────────────
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.75)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#12121A',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    paddingTop: 12,
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 28,
    gap: 20,
  },
  modalHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignSelf: 'center',
    marginBottom: 4,
  },
  modalHeader: { alignItems: 'center', gap: 4 },
  modalTitle: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontSize: 26,
    fontWeight: '700',
    color: '#C9A84C',
  },
  modalSubtitle: {
    fontSize: 13,
    color: '#888',
    fontWeight: '500',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  featureList: { gap: 12 },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 4,
  },
  featureIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(201,168,76,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureIcon: { fontSize: 16 },
  featureText: { flex: 1, fontSize: 14, color: '#E5E5E5', fontWeight: '500' },
  comingSoonNote: {
    backgroundColor: 'rgba(201,168,76,0.06)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.15)',
    padding: 14,
  },
  comingSoonText: { fontSize: 13, color: '#9A8860', lineHeight: 18 },
  notifyButton: {
    backgroundColor: '#C9A84C',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: '#C9A84C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 6,
  },
  notifyButtonText: { color: '#0A0A0F', fontSize: 16, fontWeight: '700' },
  modalDismiss: { alignItems: 'center', paddingVertical: 4 },
  modalDismissText: { fontSize: 14, color: '#555' },
})

/* eslint-disable */
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { MOCK_MEMORIES, MOCK_RENDERS } from '../../lib/mock-data'

const SETTINGS = [
  { label: 'Notifications', icon: '🔔', sub: 'Render completion, reminders' },
  { label: 'Storage', icon: '💾', sub: 'Manage your memory files' },
  { label: 'Privacy', icon: '🔒', sub: 'Data & sharing preferences' },
  { label: 'Help & Support', icon: '💬', sub: 'FAQs and contact' },
  { label: 'About', icon: 'ℹ️', sub: 'Version 1.0.0' },
]

export default function ProfileScreen() {
  const renderedCount = MOCK_MEMORIES.filter((m) => m.renderStatus === 'done').length
  const totalRuntime = MOCK_RENDERS.reduce((acc, r) => {
    const [m] = r.duration.split(':').map(Number)
    return acc + m
  }, 0)

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
          <Text style={styles.headerSubtitle}>Your account</Text>
        </View>

        {/* Avatar + Name */}
        <View style={styles.avatarSection}>
          <View style={styles.avatarRing}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>T</Text>
            </View>
          </View>
          <Text style={styles.userName}>Taylor</Text>
          <Text style={styles.userEmail}>taylor@memorycinema.app</Text>
          <View style={styles.freePlanBadge}>
            <Text style={styles.freePlanText}>✦ Free Plan</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { label: 'Memories', value: String(MOCK_MEMORIES.length) },
            { label: 'Films Made', value: String(renderedCount) },
            { label: 'Minutes', value: String(totalRuntime) },
          ].map((s) => (
            <View key={s.label} style={styles.statCard}>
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
          <TouchableOpacity style={styles.upgradeButton} activeOpacity={0.85}>
            <Text style={styles.upgradeButtonText}>Upgrade →</Text>
          </TouchableOpacity>
        </View>

        {/* Settings list */}
        <Text style={styles.sectionTitle}>Settings</Text>
        <View style={styles.settingsList}>
          {SETTINGS.map((item, index) => (
            <TouchableOpacity
              key={item.label}
              style={[styles.settingRow, index < SETTINGS.length - 1 && styles.settingRowBorder]}
              activeOpacity={0.7}
            >
              <Text style={styles.settingIcon}>{item.icon}</Text>
              <View style={styles.settingTextBlock}>
                <Text style={styles.settingLabel}>{item.label}</Text>
                <Text style={styles.settingSub}>{item.sub}</Text>
              </View>
              <Text style={styles.settingChevron}>›</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Sign out */}
        <TouchableOpacity style={styles.signOutButton} activeOpacity={0.7}>
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.versionText}>Memory Cinema v1.0.0 · Built with ♥</Text>
      </ScrollView>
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

  avatarSection: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 8,
  },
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
  avatarText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#C9A84C',
  },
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

  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 20,
  },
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
  settingRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  settingIcon: { fontSize: 20, width: 28, textAlign: 'center' },
  settingTextBlock: { flex: 1 },
  settingLabel: { fontSize: 14, color: '#E5E5E5', fontWeight: '500' },
  settingSub: { fontSize: 11, color: '#555', marginTop: 1 },
  settingChevron: { fontSize: 20, color: '#444', fontWeight: '300' },

  signOutButton: {
    marginHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 24,
  },
  signOutText: { fontSize: 14, color: '#888', fontWeight: '500' },
  versionText: { textAlign: 'center', fontSize: 11, color: '#333' },
})

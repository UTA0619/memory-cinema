/* eslint-disable */
import { useRouter } from 'expo-router'
import { useState } from 'react'
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { EMOTION_COLOR, EMOTION_LABELS, type Emotion } from '../lib/mock-data'

const EMOTIONS: { key: Emotion; emoji: string }[] = [
  { key: 'joy', emoji: '😄' },
  { key: 'nostalgia', emoji: '🌅' },
  { key: 'melancholy', emoji: '🌧' },
  { key: 'love', emoji: '❤️' },
  { key: 'wonder', emoji: '✨' },
  { key: 'anticipation', emoji: '🚀' },
]

const TOTAL_STEPS = 3

export default function CaptureScreen() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [emotion, setEmotion] = useState<Emotion | null>(null)
  const [submitting, setSubmitting] = useState(false)

  function handleNext() {
    if (step === 1) {
      if (!title.trim()) {
        Alert.alert('Title required', 'Please give your memory a title.')
        return
      }
      setStep(2)
    } else if (step === 2) {
      if (!emotion) {
        Alert.alert('Emotion required', 'Choose the emotion that best fits this memory.')
        return
      }
      setStep(3)
    }
  }

  function handleSubmit() {
    setSubmitting(true)
    // Mock save delay
    setTimeout(() => {
      setSubmitting(false)
      router.replace('/')
    }, 1200)
  }

  const progressPct = ((step - 1) / (TOTAL_STEPS - 1)) * 100

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          onPress={() => (step > 1 ? setStep(step - 1) : router.back())}
          style={styles.backBtn}
        >
          <Text style={styles.backBtnText}>{step > 1 ? '←' : '✕'}</Text>
        </TouchableOpacity>
        <Text style={styles.stepLabel}>
          Step {step} of {TOTAL_STEPS}
        </Text>
        <View style={{ width: 36 }} />
      </View>

      {/* Progress bar */}
      <View style={styles.progressBg}>
        <View style={[styles.progressFill, { width: `${progressPct}%` as any }]} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Step 1 — Title + Description */}
        {step === 1 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Name your memory</Text>
            <Text style={styles.stepSubtitle}>
              Give this moment a title that captures its essence
            </Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Title</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Summer at Grandma's"
                placeholderTextColor="#444"
                value={title}
                onChangeText={setTitle}
                maxLength={60}
                autoFocus
                selectionColor="#C9A84C"
              />
              <Text style={styles.charCount}>{title.length}/60</Text>
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Describe what happened, what it felt like…"
                placeholderTextColor="#444"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={5}
                maxLength={300}
                textAlignVertical="top"
                selectionColor="#C9A84C"
              />
              <Text style={styles.charCount}>{description.length}/300</Text>
            </View>
          </View>
        )}

        {/* Step 2 — Emotion picker */}
        {step === 2 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>How did it feel?</Text>
            <Text style={styles.stepSubtitle}>
              Choose the emotion that best defines this memory
            </Text>

            <View style={styles.emotionGrid}>
              {EMOTIONS.map(({ key, emoji }) => {
                const color = EMOTION_COLOR[key]
                const selected = emotion === key
                return (
                  <Pressable
                    key={key}
                    onPress={() => setEmotion(key)}
                    style={[
                      styles.emotionCard,
                      selected && { borderColor: color, backgroundColor: color + '15' },
                    ]}
                  >
                    <Text style={styles.emotionEmoji}>{emoji}</Text>
                    <Text style={[styles.emotionLabel, selected && { color }]}>
                      {EMOTION_LABELS[key]}
                    </Text>
                    {selected && (
                      <View style={[styles.selectedCheck, { backgroundColor: color }]}>
                        <Text style={styles.selectedCheckText}>✓</Text>
                      </View>
                    )}
                  </Pressable>
                )
              })}
            </View>
          </View>
        )}

        {/* Step 3 — Summary + Save */}
        {step === 3 && (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Review & Save</Text>
            <Text style={styles.stepSubtitle}>Your memory is ready to be preserved</Text>

            {/* Summary card */}
            <View style={styles.summaryCard}>
              {emotion && (
                <View
                  style={[
                    styles.summaryEmotionBanner,
                    { backgroundColor: EMOTION_COLOR[emotion] + '20' },
                  ]}
                >
                  <View style={[styles.emotionDot, { backgroundColor: EMOTION_COLOR[emotion] }]} />
                  <Text style={[styles.summaryEmotionText, { color: EMOTION_COLOR[emotion] }]}>
                    {EMOTION_LABELS[emotion]}
                  </Text>
                </View>
              )}
              <View style={styles.summaryBody}>
                <Text style={styles.summaryTitle}>{title}</Text>
                {description ? <Text style={styles.summaryDescription}>{description}</Text> : null}
              </View>
            </View>

            {/* AI note */}
            <View style={styles.aiNote}>
              <Text style={styles.aiNoteIcon}>✦</Text>
              <Text style={styles.aiNoteText}>
                Our AI will analyse this memory and prepare 5 cinematic scenes for rendering.
              </Text>
            </View>

            {/* Photo placeholder */}
            <TouchableOpacity style={styles.photoPlaceholder} activeOpacity={0.7}>
              <Text style={styles.photoIcon}>📷</Text>
              <Text style={styles.photoLabel}>Add Photos (optional)</Text>
              <Text style={styles.photoSub}>Select from your library</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Bottom CTA */}
      <View style={styles.bottomCta}>
        {step < TOTAL_STEPS ? (
          <TouchableOpacity style={styles.nextButton} onPress={handleNext} activeOpacity={0.85}>
            <Text style={styles.nextButtonText}>Continue →</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.nextButton, submitting && styles.nextButtonDisabled]}
            onPress={handleSubmit}
            disabled={submitting}
            activeOpacity={0.85}
          >
            <Text style={styles.nextButtonText}>{submitting ? 'Saving…' : '🎞 Save Memory'}</Text>
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0A0F' },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.07)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backBtnText: { color: '#ccc', fontSize: 18, fontWeight: '600' },
  stepLabel: { fontSize: 13, color: '#666', fontWeight: '500' },

  progressBg: {
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.07)',
    marginHorizontal: 20,
    borderRadius: 1,
    marginBottom: 8,
  },
  progressFill: { height: '100%', backgroundColor: '#C9A84C', borderRadius: 1 },

  scrollContent: { paddingBottom: 24 },

  stepContent: { padding: 20, gap: 24 },
  stepTitle: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontSize: 26,
    fontWeight: '700',
    color: '#F5F0E8',
  },
  stepSubtitle: { fontSize: 14, color: '#666', lineHeight: 20, marginTop: -16 },

  fieldGroup: { gap: 6 },
  fieldLabel: {
    fontSize: 12,
    color: '#666',
    fontWeight: '600',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  input: {
    backgroundColor: '#111118',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    color: '#F5F0E8',
    fontSize: 15,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  textArea: { height: 120, paddingTop: 14 },
  charCount: { fontSize: 11, color: '#444', textAlign: 'right' },

  emotionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  emotionCard: {
    width: '47%',
    backgroundColor: '#111118',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.07)',
    padding: 18,
    alignItems: 'center',
    gap: 8,
    position: 'relative',
  },
  emotionEmoji: { fontSize: 36 },
  emotionLabel: { fontSize: 13, fontWeight: '600', color: '#888' },
  selectedCheck: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedCheckText: { color: '#fff', fontSize: 11, fontWeight: '700' },

  summaryCard: {
    backgroundColor: '#111118',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },
  summaryEmotionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  emotionDot: { width: 7, height: 7, borderRadius: 4 },
  summaryEmotionText: { fontSize: 12, fontWeight: '700' },
  summaryBody: { padding: 16, gap: 8 },
  summaryTitle: {
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    fontSize: 20,
    fontWeight: '700',
    color: '#F5F0E8',
  },
  summaryDescription: { fontSize: 14, color: '#777', lineHeight: 20 },

  aiNote: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: 'rgba(201,168,76,0.06)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.15)',
    padding: 14,
    alignItems: 'flex-start',
  },
  aiNoteIcon: { fontSize: 14, color: '#C9A84C', marginTop: 1 },
  aiNoteText: { flex: 1, fontSize: 13, color: '#9A8860', lineHeight: 18 },

  photoPlaceholder: {
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.08)',
    borderStyle: 'dashed',
    paddingVertical: 28,
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255,255,255,0.02)',
  },
  photoIcon: { fontSize: 32, opacity: 0.5 },
  photoLabel: { fontSize: 14, color: '#555', fontWeight: '600' },
  photoSub: { fontSize: 12, color: '#3A3A3A' },

  bottomCta: {
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 32 : 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
  },
  nextButton: {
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
  nextButtonDisabled: { opacity: 0.6 },
  nextButtonText: { color: '#0A0A0F', fontSize: 16, fontWeight: '700' },
})

/* eslint-disable */
import * as StoreReview from 'expo-store-review'
import AsyncStorage from '@react-native-async-storage/async-storage'

const RENDER_COUNT_KEY = '@memory_cinema/render_completion_count'
const REVIEW_REQUESTED_KEY = '@memory_cinema/review_requested'
const MIN_RENDERS_BEFORE_REVIEW = 3

/**
 * Increment the render completion counter stored locally.
 * Call this after a successful render completes.
 *
 * Issue #118 – App Store Rating Prompt
 */
export async function onRenderCompleted(): Promise<void> {
  const alreadyRequested = await hasReviewBeenRequested()
  if (alreadyRequested) return

  const count = await getRenderCount()
  const newCount = count + 1
  await AsyncStorage.setItem(RENDER_COUNT_KEY, String(newCount))

  if (newCount >= MIN_RENDERS_BEFORE_REVIEW) {
    await requestReviewIfAppropriate()
  }
}

/**
 * Request the native App Store / Play Store review dialog if conditions are met.
 * Apple and Google throttle this on their end, so it may not always show.
 */
export async function requestReviewIfAppropriate(): Promise<void> {
  const alreadyRequested = await hasReviewBeenRequested()
  if (alreadyRequested) return

  const isAvailable = await StoreReview.isAvailableAsync()
  if (!isAvailable) return

  try {
    await StoreReview.requestReview()
    await AsyncStorage.setItem(REVIEW_REQUESTED_KEY, 'true')
  } catch {
    // Silently ignore – the review prompt is best-effort
  }
}

/**
 * Reset the render count and review-requested flag (useful for testing).
 */
export async function resetRatingState(): Promise<void> {
  await AsyncStorage.multiRemove([RENDER_COUNT_KEY, REVIEW_REQUESTED_KEY])
}

async function getRenderCount(): Promise<number> {
  const value = await AsyncStorage.getItem(RENDER_COUNT_KEY)
  return value ? parseInt(value, 10) : 0
}

async function hasReviewBeenRequested(): Promise<boolean> {
  const value = await AsyncStorage.getItem(REVIEW_REQUESTED_KEY)
  return value === 'true'
}

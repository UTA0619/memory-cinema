/**
 * AnimatedMemoryCard — press-to-scale Reanimated 2 card for the memory grid.
 * Combines withSpring scale + withTiming opacity for a polished micro-interaction.
 */

import React, { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View, ImageBackground } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  Easing,
  runOnJS,
} from 'react-native-reanimated';
import { hapticImpact } from '../hooks/useHaptics';

export interface MemoryCardData {
  id: string;
  title: string;
  date: string;
  thumbnailUri?: string;
  emotion?: string;
}

export interface AnimatedMemoryCardProps {
  memory: MemoryCardData;
  onPress?: (memory: MemoryCardData) => void;
  width?: number;
}

const EMOTION_COLORS: Record<string, string> = {
  joy: '#FFD700',
  melancholy: '#6B8CAE',
  nostalgia: '#D4A574',
  anticipation: '#FF8C42',
  grief: '#4A4A6A',
  wonder: '#9B59B6',
  love: '#E74C3C',
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function AnimatedMemoryCard({
  memory,
  onPress,
  width = 160,
}: AnimatedMemoryCardProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const emotionColor = memory.emotion ? EMOTION_COLORS[memory.emotion] ?? '#c9a84c' : '#c9a84c';

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const handlePressIn = useCallback(() => {
    scale.value = withSpring(0.94, {
      damping: 15,
      stiffness: 400,
      mass: 0.8,
    });
    opacity.value = withTiming(0.85, {
      duration: 100,
      easing: Easing.out(Easing.ease),
    });
    runOnJS(hapticImpact)('light');
  }, [scale, opacity]);

  const handlePressOut = useCallback(() => {
    scale.value = withSpring(1, {
      damping: 12,
      stiffness: 300,
      mass: 0.8,
    });
    opacity.value = withTiming(1, {
      duration: 150,
      easing: Easing.out(Easing.ease),
    });
  }, [scale, opacity]);

  const handlePress = useCallback(() => {
    onPress?.(memory);
  }, [memory, onPress]);

  return (
    <AnimatedPressable
      style={[styles.card, { width }, animatedStyle]}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
    >
      <ImageBackground
        source={memory.thumbnailUri ? { uri: memory.thumbnailUri } : undefined}
        style={[styles.thumbnail, { width, height: width * 1.25 }]}
        imageStyle={styles.thumbnailImage}
      >
        {/* Emotion indicator stripe */}
        <View style={[styles.emotionStripe, { backgroundColor: emotionColor }]} />

        {/* Gradient overlay */}
        <View style={styles.overlay}>
          <Text style={styles.title} numberOfLines={2}>
            {memory.title}
          </Text>
          <Text style={styles.date}>{memory.date}</Text>
        </View>
      </ImageBackground>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#1a1a1a',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  thumbnail: {
    justifyContent: 'flex-end',
  },
  thumbnailImage: {
    borderRadius: 12,
  },
  emotionStripe: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  overlay: {
    padding: 10,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  title: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'PlayfairDisplay_700Bold',
    lineHeight: 18,
  },
  date: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 11,
    fontFamily: 'Inter_400Regular',
    marginTop: 3,
  },
});

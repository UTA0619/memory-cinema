# Design System

## Philosophy

MemoryCinema's visual language is inspired by cinematic storytelling: dramatic light, emotional color, deliberate motion, and the feeling of watching something *important*. Every UI moment should feel like a scene.

**Core principles:**
1. **Cinematic-first** — dark backgrounds, film grain, letterboxing on video
2. **Emotion drives color** — UI responds to the dominant emotion of the memory
3. **Motion tells stories** — transitions carry meaning, not just decoration
4. **Silence is powerful** — generous whitespace, no clutter

## Token System

### Colors

```
Cinematic palette (dark mode primary):
  --black:         #0A0A0F  // Near-black background
  --deep-navy:     #0D1117  // Card backgrounds
  --warm-dark:     #1A1412  // Warm surface alternative

Accent:
  --gold:          #C9A84C  // Premium, memory highlights
  --cream:         #F5F0E8  // Warm text on dark
  --silver:        #8A9BB0  // Secondary text

Emotion palette:
  --joy:           #FFD166  // Warm yellow
  --melancholy:    #6B8CBA  // Muted blue
  --nostalgia:     #D4956A  // Amber-rose
  --anticipation:  #7BC67E  // Fresh green
  --grief:         #8B7BA8  // Muted purple
  --wonder:        #64CCC5  // Teal
  --love:          #E87A8A  // Rose
```

### Typography

```
Display:   "Playfair Display", serif — cinematic headlines
Body:      "Inter", sans-serif — readable body text
Mono:      "JetBrains Mono", monospace — technical / metadata
Caption:   "Inter" 12px / 400 — timestamps, labels
```

### Spacing

4px base grid. Common values: 4, 8, 12, 16, 24, 32, 48, 64, 96px.

### Motion

```
Micro (button states):   150ms ease-out
Transition (page/modal): 300ms ease-in-out
Cinematic (scene reveal): 800ms cubic-bezier(0.16, 1, 0.3, 1)
Film grain overlay:       looping noise texture, 8% opacity
```

## Core Components

### `<CinematicCard />`
Memory display card with: image/thumbnail, film grain overlay, emotion color border glow, title, date, play button on hover.

### `<VideoPlayer />`
Custom player with cinematic letterbox bars, animated progress ring, emotion-matched accent color, cinematic font for timestamps.

### `<EmotionBadge />`
Pill badge with emotion name + color dot. Used on memory cards and share pages.

### `<RenderProgress />`
Animated progress indicator for render jobs. Shows step labels (Analyzing → Generating → Rendering → Finishing) with film-strip aesthetic.

### `<EmotionalTimeline />`
Horizontal scroll SVG timeline. Emotion graph in background, memory thumbnails at peak moments, zoomable via pinch/scroll.

## Icon Library

Base: [Lucide React](https://lucide.dev). Custom additions:
- Film reel
- Memory capsule
- Emotion wave
- Cinematic clapperboard
- Timeline scrubber

## Storybook

Components documented in Storybook at `pnpm --filter @memory-cinema/ui storybook`.
All design tokens exported for Figma via Style Dictionary.

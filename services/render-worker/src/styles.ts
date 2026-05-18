/**
 * 8 cinematography style presets — each defines FFmpeg video filters,
 * color grading, and SDXL prompt modifiers for cohesive visual identity.
 */

export type CinematicStyle =
  | 'vintage'
  | 'noir'
  | 'epic'
  | 'documentary'
  | 'dreamlike'
  | 'thriller'
  | 'romance'
  | 'comedy'

export interface StylePreset {
  name: CinematicStyle
  displayName: string
  description: string
  /** FFmpeg vf filter chain applied to every video clip */
  ffmpegVideoFilter: string
  /** Background music genre suggestion */
  musicMood: string
  /** SDXL image generation prompt prefix */
  sdxlPromptPrefix: string
  /** SDXL negative prompt additions */
  sdxlNegativePrompt: string
  /** ElevenLabs narrator voice style */
  narratorStyle: 'warm' | 'dramatic' | 'gentle' | 'intense' | 'playful' | 'melancholic'
  /** Background music volume (0-1) */
  musicVolume: number
  /** Transition type between scenes */
  transition: 'fade' | 'dissolve' | 'cut' | 'wipe'
}

export const STYLE_PRESETS: Record<CinematicStyle, StylePreset> = {
  vintage: {
    name: 'vintage',
    displayName: 'Vintage',
    description: 'Warm kodachrome tones, film grain, sepia nostalgia',
    ffmpegVideoFilter: [
      'curves=vintage',
      'hue=s=0.7',
      'colorbalance=rs=0.1:gs=0.05:bs=-0.1:rm=0.05:gm=0:bm=-0.05',
      'vignette=angle=PI/4:x0=0.5:y0=0.5',
      'noise=alls=8:allf=t+u',
    ].join(','),
    musicMood: 'jazz, acoustic, nostalgic',
    sdxlPromptPrefix:
      'vintage film photography, kodachrome colors, 1970s aesthetic, film grain, warm amber tones,',
    sdxlNegativePrompt: 'digital, modern, sharp, cold colors',
    narratorStyle: 'warm',
    musicVolume: 0.3,
    transition: 'dissolve',
  },

  noir: {
    name: 'noir',
    displayName: 'Noir',
    description: 'High-contrast black & white, dramatic shadows, 1940s feel',
    ffmpegVideoFilter: [
      'colorchannelmixer=.3:.4:.3:0:.3:.4:.3:0:.3:.4:.3',
      'curves=strong_contrast',
      'vignette=angle=PI/3:x0=0.5:y0=0.5',
      'hue=s=0',
    ].join(','),
    musicMood: 'jazz, piano, melancholic',
    sdxlPromptPrefix:
      'film noir, black and white, high contrast shadows, 1940s cinematic, dramatic lighting,',
    sdxlNegativePrompt: 'color, bright, cheerful, modern, digital',
    narratorStyle: 'dramatic',
    musicVolume: 0.25,
    transition: 'cut',
  },

  epic: {
    name: 'epic',
    displayName: 'Epic',
    description: 'Cinematic widescreen, golden hour, sweeping grandeur',
    ffmpegVideoFilter: [
      'colorbalance=rs=0.05:gs=0.02:bs=-0.05:rm=0.08:gm=0.05:bm=-0.08',
      'curves=lighter',
      'unsharp=5:5:0.8:3:3:0',
    ].join(','),
    musicMood: 'orchestral, epic, cinematic',
    sdxlPromptPrefix:
      'epic cinematic photography, golden hour light, dramatic sky, widescreen, sweeping landscape,',
    sdxlNegativePrompt: 'mundane, flat lighting, amateurish, dark',
    narratorStyle: 'dramatic',
    musicVolume: 0.4,
    transition: 'dissolve',
  },

  documentary: {
    name: 'documentary',
    displayName: 'Documentary',
    description: 'Natural lighting, candid moments, photojournalism aesthetic',
    ffmpegVideoFilter: ['eq=contrast=1.05:brightness=0.02:saturation=0.9'].join(','),
    musicMood: 'ambient, acoustic, understated',
    sdxlPromptPrefix:
      'documentary photography, natural lighting, candid moment, photojournalism, real life,',
    sdxlNegativePrompt: 'posed, studio lighting, artificial, dramatic, CGI',
    narratorStyle: 'gentle',
    musicVolume: 0.2,
    transition: 'cut',
  },

  dreamlike: {
    name: 'dreamlike',
    displayName: 'Dreamlike',
    description: 'Soft pastel hues, ethereal light, magical realism',
    ffmpegVideoFilter: [
      'gblur=sigma=0.8',
      'hue=s=1.3:H=10',
      'colorbalance=rs=-0.05:gs=0.02:bs=0.1:rm=-0.03:gm=0.05:bm=0.08',
      'curves=lighter',
    ].join(','),
    musicMood: 'ambient, ethereal, dreamy, piano',
    sdxlPromptPrefix:
      'dreamlike atmosphere, soft pastel colors, ethereal light, magical realism, floating,',
    sdxlNegativePrompt: 'harsh, gritty, realistic, dark, sharp edges',
    narratorStyle: 'gentle',
    musicVolume: 0.35,
    transition: 'dissolve',
  },

  thriller: {
    name: 'thriller',
    displayName: 'Thriller',
    description: 'Tense atmosphere, desaturated palette, foreboding shadows',
    ffmpegVideoFilter: [
      'hue=s=0.4',
      'curves=darker',
      'colorbalance=rs=-0.05:gs=-0.02:bs=0.1:rm=-0.08:gm=-0.03:bm=0.12',
      'vignette=angle=PI/2.5:x0=0.5:y0=0.5',
    ].join(','),
    musicMood: 'tense, orchestral, staccato, dark',
    sdxlPromptPrefix:
      'thriller cinematic, dark atmosphere, desaturated colors, tense mood, shadows,',
    sdxlNegativePrompt: 'bright, cheerful, warm, comfortable, colorful',
    narratorStyle: 'intense',
    musicVolume: 0.35,
    transition: 'cut',
  },

  romance: {
    name: 'romance',
    displayName: 'Romance',
    description: 'Warm golden tones, soft bokeh, intimate and tender',
    ffmpegVideoFilter: [
      'colorbalance=rs=0.08:gs=0.03:bs=-0.08:rm=0.06:gm=0.04:bm=-0.06',
      'gblur=sigma=0.5',
      'hue=s=1.15',
      'curves=lighter',
    ].join(','),
    musicMood: 'piano, strings, romantic, soft',
    sdxlPromptPrefix:
      'romantic photography, warm golden light, soft bokeh, intimate moment, tender,',
    sdxlNegativePrompt: 'cold, harsh, dramatic, scary, dark',
    narratorStyle: 'warm',
    musicVolume: 0.3,
    transition: 'dissolve',
  },

  comedy: {
    name: 'comedy',
    displayName: 'Comedy',
    description: 'Bright, punchy colors, energetic, joyful vibrancy',
    ffmpegVideoFilter: ['eq=contrast=1.1:brightness=0.05:saturation=1.3', 'hue=s=1.2'].join(','),
    musicMood: 'upbeat, cheerful, acoustic guitar, fun',
    sdxlPromptPrefix:
      'bright cheerful photography, vibrant colors, sunny day, joyful atmosphere, fun,',
    sdxlNegativePrompt: 'dark, moody, dramatic, sad, intense',
    narratorStyle: 'playful',
    musicVolume: 0.35,
    transition: 'cut',
  },
}

export function getStylePreset(style: CinematicStyle): StylePreset {
  return STYLE_PRESETS[style]
}

/** Apply a style's FFmpeg filter to a video clip path (returns filter string for use in ffmpeg chain) */
export function buildStyleFilterChain(
  style: CinematicStyle,
  additionalFilters: string[] = [],
): string {
  const preset = STYLE_PRESETS[style]
  const filters = [preset.ffmpegVideoFilter, ...additionalFilters].filter(Boolean)
  return filters.join(',')
}

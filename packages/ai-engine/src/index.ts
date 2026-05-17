/**
 * @memory-cinema/ai-engine — public API
 *
 * Re-exports all modules in the AI engine package.
 */

// ElevenLabs voice synthesis (#90)
export type { SynthesisOptions, SynthesisResult } from './elevenlabs';
export { synthesizeNarration } from './elevenlabs';

// Narration script generator (#91)
export type { NarrationStyle, SceneInput, NarrationScript } from './narration-script';
export { generateNarrationScript } from './narration-script';

// Voice selection engine (#92)
export type { VoiceGender, VoiceEmotion, VoiceConfig } from './voice-selector';
export { VOICE_CATALOG, selectVoice, getVoiceCatalog } from './voice-selector';

// Multi-language narration support (#95)
export type { LanguageConfig } from './narration-i18n';
export {
  SUPPORTED_LANGUAGES,
  getLanguageConfig,
  translateNarrationScript,
} from './narration-i18n';

// Custom voice cloning — Pro tier (#96)
export type { SubscriptionTier, ClonedVoice } from './voice-clone';
export { cloneVoice, deleteClonedVoice } from './voice-clone';

// Narrator persona library (#97)
export type { PersonaId, NarratorPersona } from './narrator-personas';
export {
  NARRATOR_PERSONAS,
  getPersona,
  getAllPersonas,
  selectPersonaForEmotion,
} from './narrator-personas';

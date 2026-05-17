/**
 * Multi-language narration support.
 * Provides a catalog of supported languages with ISO codes and
 * corresponding ElevenLabs model IDs, plus GPT-4o-powered cinematic
 * translation of narration scripts.
 */

import OpenAI from 'openai';

export interface LanguageConfig {
  /** BCP-47 / ISO 639-1 language code */
  code: string;
  /** Human-readable English name */
  name: string;
  /** Native language name */
  nativeName: string;
  /** ElevenLabs model ID that supports this language */
  elevenLabsModelId: string;
  /** ISO 3166-1 alpha-2 region code for display purposes */
  regionCode: string;
}

/**
 * Ten supported languages with their ElevenLabs model identifiers.
 * `eleven_multilingual_v2` covers all listed languages.
 * Language-specific Turbo models are listed where available.
 */
export const SUPPORTED_LANGUAGES: LanguageConfig[] = [
  {
    code: 'en',
    name: 'English',
    nativeName: 'English',
    elevenLabsModelId: 'eleven_turbo_v2',
    regionCode: 'US',
  },
  {
    code: 'es',
    name: 'Spanish',
    nativeName: 'Español',
    elevenLabsModelId: 'eleven_multilingual_v2',
    regionCode: 'ES',
  },
  {
    code: 'fr',
    name: 'French',
    nativeName: 'Français',
    elevenLabsModelId: 'eleven_multilingual_v2',
    regionCode: 'FR',
  },
  {
    code: 'de',
    name: 'German',
    nativeName: 'Deutsch',
    elevenLabsModelId: 'eleven_multilingual_v2',
    regionCode: 'DE',
  },
  {
    code: 'ja',
    name: 'Japanese',
    nativeName: '日本語',
    elevenLabsModelId: 'eleven_multilingual_v2',
    regionCode: 'JP',
  },
  {
    code: 'ko',
    name: 'Korean',
    nativeName: '한국어',
    elevenLabsModelId: 'eleven_multilingual_v2',
    regionCode: 'KR',
  },
  {
    code: 'pt',
    name: 'Portuguese',
    nativeName: 'Português',
    elevenLabsModelId: 'eleven_multilingual_v2',
    regionCode: 'PT',
  },
  {
    code: 'it',
    name: 'Italian',
    nativeName: 'Italiano',
    elevenLabsModelId: 'eleven_multilingual_v2',
    regionCode: 'IT',
  },
  {
    code: 'zh',
    name: 'Chinese (Simplified)',
    nativeName: '中文',
    elevenLabsModelId: 'eleven_multilingual_v2',
    regionCode: 'CN',
  },
  {
    code: 'ar',
    name: 'Arabic',
    nativeName: 'العربية',
    elevenLabsModelId: 'eleven_multilingual_v2',
    regionCode: 'SA',
  },
];

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Returns the LanguageConfig for the given language code, or undefined
 * if the language is not in the supported catalog.
 */
export function getLanguageConfig(languageCode: string): LanguageConfig | undefined {
  return SUPPORTED_LANGUAGES.find((l) => l.code === languageCode);
}

/**
 * Translates a narration script into the target language using GPT-4o.
 * The translation preserves cinematic tone and the one-line-per-scene structure.
 *
 * @param script - Array of narration lines (one per scene)
 * @param targetLanguage - BCP-47 / ISO 639-1 language code (must be in SUPPORTED_LANGUAGES)
 * @returns Translated lines in the same order as the input
 */
export async function translateNarrationScript(
  script: string[],
  targetLanguage: string,
): Promise<string[]> {
  const langConfig = getLanguageConfig(targetLanguage);
  if (!langConfig) {
    throw new Error(
      `Language "${targetLanguage}" is not supported. Supported codes: ${SUPPORTED_LANGUAGES.map((l) => l.code).join(', ')}`,
    );
  }

  if (script.length === 0) {
    return [];
  }

  const systemPrompt = `You are an expert cinematic translator specializing in film narration.
Translate the provided narration lines into ${langConfig.name} (${langConfig.nativeName}).
Preserve the cinematic, evocative tone of each line. Maintain emotional resonance and poetic quality.
Return ONLY a JSON object with a "lines" key containing an array of translated strings.
Preserve the exact number of lines — one translated line for each input line. No markdown, no extra text.`;

  const userPrompt = `Translate these ${script.length} narration line(s) into ${langConfig.name}:
${JSON.stringify(script)}`;

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    response_format: { type: 'json_object' },
    temperature: 0.6,
  });

  const raw = completion.choices[0]?.message?.content ?? '{}';

  let parsed: { lines?: unknown };
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(`Failed to parse GPT-4o translation response: ${raw}`);
  }

  if (!Array.isArray(parsed.lines)) {
    throw new Error(`GPT-4o translation response missing "lines" array: ${raw}`);
  }

  const translated: string[] = parsed.lines.map((l: unknown) => String(l));

  // Ensure output length matches input
  while (translated.length < script.length) translated.push('');
  const finalLines = translated.slice(0, script.length);

  console.log(
    JSON.stringify({
      level: 'info',
      msg: 'narration_translated',
      targetLanguage,
      lineCount: finalLines.length,
    }),
  );

  return finalLines;
}

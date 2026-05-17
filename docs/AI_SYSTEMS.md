# AI Systems

## Pipeline Overview

```
Memory Input
    ↓
[1] Emotion Classifier (GPT-4o)
    → dominant_emotion, emotion_scores{}
    ↓
[2] Privacy Classifier (GPT-4o)
    → privacy_level: public | friends | private
    ↓
[3] Entity Tagger (GPT-4o function calling)
    → tags: [{type: person|place|date|object, value, confidence}]
    ↓
[4] Embedding Generator (text-embedding-3-small)
    → stored in pgvector for deduplication + similarity
    ↓
[5] Scene Decomposer (GPT-4o)
    → 5-7 scenes with visual descriptions, emotional beats
    ↓
[6] Image Generator (Replicate SDXL)
    → one generated image per scene → stored in R2
    ↓
[7] Narration Script (GPT-4o)
    → voiceover script matched to style preset
    ↓
[8] Voice Synthesis (ElevenLabs)
    → audio file → stored in R2
    ↓
[9] Music Selection
    → emotion-matched track from licensed library
    ↓
[10] FFmpeg Render (Vercel Workflow)
    → final MP4 → stored in R2
```

## Model Selection Rationale

| Task | Model | Reason |
|------|-------|--------|
| Emotion classification | GPT-4o | Nuanced emotional understanding; structured JSON output |
| Scene decomposition | GPT-4o | Creative writing + visual imagination; complex JSON |
| Entity extraction | GPT-4o function calling | Structured output reliability |
| Image generation | Replicate SDXL | Cost-effective; cinematic output quality |
| Voice synthesis | ElevenLabs v3 | Most emotionally expressive TTS available |
| Embeddings | text-embedding-3-small | Cost-efficient; sufficient for deduplication |

## Prompt Engineering Patterns

### Emotion Classifier
```
System: You are an expert emotional analyst specializing in human memory and nostalgia.
        Analyze the provided memory and classify its emotional content.
        Return JSON: { dominant: EmotionType, scores: Record<EmotionType, 0-1> }
        Emotions: joy | melancholy | nostalgia | anticipation | grief | wonder | love

User: [memory text + metadata]
```

### Scene Decomposer
```
System: You are a cinematic director and screenwriter.
        Transform this memory into [N] cinematic scenes.
        Each scene: { visualDescription, emotionalBeat, cameraAngle, colorPalette, musicMood }
        Style: [cinematic style name]
        Format: JSON array of Scene objects

User: [memory text + emotion scores + tags]
```

### Narration Script Styles
- **Poetic (trailer)**: Lyrical, evocative, short punchy sentences
- **Journalistic (documentary)**: Clear, measured, narrative arc
- **Intimate (personal)**: First-person, warm, conversational

## Cost Model

| Operation | Model | Estimated Cost |
|-----------|-------|---------------|
| Emotion classification | GPT-4o | ~$0.01 |
| Scene decomposition (7 scenes) | GPT-4o | ~$0.05 |
| Image generation (7 images) | Replicate SDXL | ~$0.35 |
| Narration script | GPT-4o | ~$0.03 |
| Voice synthesis (60s) | ElevenLabs | ~$0.15 |
| **Total per render (trailer)** | | **~$0.59** |
| **Total per render (documentary)** | | **~$1.20** |

### Tier Limits
- **Free**: 2 renders/month
- **Plus ($9.99/mo)**: 10 renders/month
- **Pro ($24.99/mo)**: Unlimited renders

## Rate Limiting

All AI API calls are tracked per user per month in `ai_usage_logs`. When a user approaches their limit:
1. Warning shown at 80% usage
2. Hard block at 100% with upgrade CTA
3. Admin can override limits per user

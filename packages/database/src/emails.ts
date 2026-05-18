/* eslint-disable */
/**
 * Onboarding email sequence template constants.
 *
 * Defines 5 emails sent to new users during their first 14 days.
 * These templates are used by the email service (e.g. Resend / SendGrid)
 * and referenced in the email queue / scheduled task system.
 */

export interface EmailTemplate {
  /** Unique identifier used to reference this email in the queue */
  id: string
  /** Delay in hours after sign-up before sending this email */
  sendAfterHours: number
  subject: string
  previewText: string
  /** Markdown body — convert to HTML before sending */
  body: string
}

/**
 * Onboarding email sequence — 5 emails over 14 days.
 */
export const ONBOARDING_EMAIL_SEQUENCE: EmailTemplate[] = [
  // -------------------------------------------------------------------------
  // Email 1 – Welcome (send immediately on sign-up)
  // -------------------------------------------------------------------------
  {
    id: 'onboarding_welcome',
    sendAfterHours: 0,
    subject: 'Welcome to Memory Cinema 🎬',
    previewText: 'Your cinematic journey starts here.',
    body: `
# Welcome to Memory Cinema, {{first_name}}!

We're so glad you're here.

Memory Cinema transforms your everyday photos and videos into beautiful cinematic films you'll treasure for a lifetime.

**Here's how to get started:**

1. **Upload a memory** — a photo, video, or batch of files
2. **Let our AI work its magic** — we'll craft a cinematic render with music and narration
3. **Share it** — send a beautiful link to the people you love

[**Add your first memory →**]({{app_url}}/memories/new)

If you have any questions, just reply to this email. We read every message.

— The Memory Cinema team
`.trim(),
  },

  // -------------------------------------------------------------------------
  // Email 2 – Tips (24 hours after sign-up)
  // -------------------------------------------------------------------------
  {
    id: 'onboarding_tips',
    sendAfterHours: 24,
    subject: 'Get the most out of Memory Cinema',
    previewText: '3 tips for stunning cinematic memories.',
    body: `
# 3 tips for stunning memories, {{first_name}}

**1. Use high-resolution photos and videos**
The higher the quality of your source material, the more cinematic your render will be.

**2. Add context with captions**
When you upload a memory, add a short caption describing the moment. Our AI uses this to craft a personalised narration.

**3. Group related moments together**
Upload photos from the same event as a collection. Our AI will weave them into a cohesive story.

[**Try it now →**]({{app_url}}/memories/new)

— The Memory Cinema team
`.trim(),
  },

  // -------------------------------------------------------------------------
  // Email 3 – First render nudge (72 hours, only if no render created)
  // -------------------------------------------------------------------------
  {
    id: 'onboarding_first_render_nudge',
    sendAfterHours: 72,
    subject: 'Your first cinematic memory is waiting',
    previewText: 'It only takes 30 seconds to create your first render.',
    body: `
# Ready to see the magic, {{first_name}}?

You haven't created your first render yet — and we think you're going to love it.

Upload any photo or video from your camera roll and watch our AI transform it into something truly special.

**Renders include:**
- ✨ Cinematic colour grading
- 🎵 AI-curated background music
- 🎙️ Personalised voice narration
- 📽️ Smooth scene transitions

[**Create your first render →**]({{app_url}}/memories/new)

It takes less than 30 seconds to upload, and your render will be ready in minutes.

— The Memory Cinema team
`.trim(),
  },

  // -------------------------------------------------------------------------
  // Email 4 – Social proof / inspiration (7 days after sign-up)
  // -------------------------------------------------------------------------
  {
    id: 'onboarding_inspiration',
    sendAfterHours: 168, // 7 days
    subject: 'See how others use Memory Cinema',
    previewText: 'Stories from the Memory Cinema community.',
    body: `
# How others are using Memory Cinema, {{first_name}}

Every week, thousands of people use Memory Cinema to preserve the moments that matter most.

**Some of our favourite use cases:**

🎂 **Birthday tributes** — a year of moments compiled into a tearjerker film
✈️ **Travel diaries** — holidays brought to life with music and narration
👶 **Baby milestones** — first steps, first words, first everything
💍 **Wedding memories** — the full day, beautifully rendered

**Ready to create yours?**

[**Open Memory Cinema →**]({{app_url}}/memories)

— The Memory Cinema team
`.trim(),
  },

  // -------------------------------------------------------------------------
  // Email 5 – Upgrade nudge (14 days after sign-up)
  // -------------------------------------------------------------------------
  {
    id: 'onboarding_upgrade',
    sendAfterHours: 336, // 14 days
    subject: 'Unlock the full Memory Cinema experience',
    previewText: 'Go Pro for unlimited renders and 4K quality.',
    body: `
# Take your memories to the next level, {{first_name}}

You've been with us for two weeks — and we'd love to help you do even more.

**Memory Cinema Plus and Pro unlock:**

- 🎬 **Unlimited renders** (Free plan: 3/month)
- 📺 **4K export quality**
- 🗣️ **Custom voice cloning** — render with your own voice
- 📅 **Future memories** — schedule a memory to be delivered in the future
- 🎁 **Gift renders** — send a cinematic memory as a gift

[**See plans & pricing →**]({{app_url}}/billing/plans)

As a thank you for joining, use code **WELCOME20** for 20% off your first month.

— The Memory Cinema team
`.trim(),
  },
]

/**
 * Look up an email template by ID.
 */
export function getEmailTemplate(id: string): EmailTemplate | undefined {
  return ONBOARDING_EMAIL_SEQUENCE.find((e) => e.id === id)
}

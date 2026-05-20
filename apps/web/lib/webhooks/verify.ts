/* eslint-disable */
import Stripe from 'stripe'

/**
 * Verifies a Stripe webhook signature and returns the parsed event.
 * Throws if the signature is invalid or the secret is missing.
 */
export async function verifyStripeWebhook(request: Request): Promise<Stripe.Event> {
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!secret) {
    throw new Error('STRIPE_WEBHOOK_SECRET is not configured')
  }

  const signature = request.headers.get('stripe-signature')
  if (!signature) {
    throw new Error('Missing stripe-signature header')
  }

  const body = await request.text()
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2026-04-22.dahlia' })

  try {
    return stripe.webhooks.constructEvent(body, signature, secret)
  } catch (err) {
    throw new Error(
      `Stripe webhook signature verification failed: ${err instanceof Error ? err.message : String(err)}`,
    )
  }
}

/**
 * Generic HMAC-SHA256 signature verifier for other webhook providers
 * (e.g. Supabase realtime hooks, custom services).
 *
 * @param payload   Raw request body string
 * @param signature Hex-encoded signature from the provider header
 * @param secret    Shared secret
 */
export async function verifyHmacSignature(
  payload: string,
  signature: string,
  secret: string,
): Promise<boolean> {
  const encoder = new TextEncoder()
  const keyData = encoder.encode(secret)
  const messageData = encoder.encode(payload)

  const key = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )

  const signatureBuffer = await crypto.subtle.sign('HMAC', key, messageData)
  const expectedHex = Array.from(new Uint8Array(signatureBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')

  // Constant-time comparison to prevent timing attacks
  if (expectedHex.length !== signature.length) return false
  let mismatch = 0
  for (let i = 0; i < expectedHex.length; i++) {
    mismatch |= expectedHex.charCodeAt(i) ^ signature.charCodeAt(i)
  }
  return mismatch === 0
}

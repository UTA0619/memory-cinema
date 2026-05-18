/* eslint-disable */
/**
 * Supabase Edge Function: payment-failure-recovery
 *
 * Triggered by invoice.payment_failed Stripe webhook events (via the
 * apps/web POST /api/webhooks/stripe handler which calls this function,
 * or directly via Supabase scheduled invocation).
 *
 * Responsibilities:
 * 1. Mark the user account as past_due in subscriptions + user_profiles
 * 2. Send a dunning email with a payment retry link (Stripe hosted invoice URL)
 * 3. Record the dunning attempt in a payment_dunning_attempts table
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const log = (msg: string, data?: Record<string, unknown>) =>
  console.log(
    JSON.stringify({
      ts: new Date().toISOString(),
      fn: 'payment-failure-recovery',
      msg,
      ...data,
    }),
  )

interface PaymentFailedPayload {
  invoiceId: string
  subscriptionId: string
  customerId: string
  amountDue: number
  currency: string
  hostedInvoiceUrl: string
  attemptCount: number
  nextPaymentAttempt: number | null
}

serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 })
  }

  // Validate internal secret to prevent unauthorized calls
  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')}`) {
    return new Response('Unauthorized', { status: 401 })
  }

  let payload: PaymentFailedPayload
  try {
    payload = await req.json()
  } catch {
    return new Response('Invalid JSON body', { status: 400 })
  }

  const {
    invoiceId,
    subscriptionId,
    customerId,
    amountDue,
    currency,
    hostedInvoiceUrl,
    attemptCount,
    nextPaymentAttempt,
  } = payload

  const supabaseUrl = Deno.env.get('SUPABASE_URL')!
  const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const db = createClient(supabaseUrl, supabaseKey)

  // Look up the subscription and user
  const { data: sub, error: subError } = await db
    .from('subscriptions')
    .select('user_id, tier')
    .eq('stripe_subscription_id', subscriptionId)
    .single()

  if (subError || !sub) {
    log('subscription not found', { subscriptionId, invoiceId })
    return new Response(JSON.stringify({ error: 'Subscription not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const { user_id: userId, tier } = sub

  // Mark as past_due
  await db
    .from('subscriptions')
    .update({ status: 'past_due', updated_at: new Date().toISOString() })
    .eq('stripe_subscription_id', subscriptionId)

  await db
    .from('user_profiles')
    .update({ subscription_status: 'past_due', updated_at: new Date().toISOString() })
    .eq('id', userId)

  log('account marked past_due', { userId, subscriptionId })

  // Look up user email
  const { data: profile } = await db
    .from('user_profiles')
    .select('email, display_name')
    .eq('id', userId)
    .single()

  const userEmail = profile?.email
  const displayName = profile?.display_name ?? 'Valued Customer'

  // Record dunning attempt
  await db.from('payment_dunning_attempts').insert({
    user_id: userId,
    stripe_invoice_id: invoiceId,
    stripe_subscription_id: subscriptionId,
    stripe_customer_id: customerId,
    attempt_count: attemptCount,
    amount_due: amountDue,
    currency,
    hosted_invoice_url: hostedInvoiceUrl,
    next_payment_attempt_at: nextPaymentAttempt
      ? new Date(nextPaymentAttempt * 1000).toISOString()
      : null,
    email_sent: false,
    created_at: new Date().toISOString(),
  })

  // Send dunning email via Resend (or any email provider configured via env)
  const resendApiKey = Deno.env.get('RESEND_API_KEY')
  let emailSent = false

  if (resendApiKey && userEmail) {
    const amountDisplay = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency.toUpperCase(),
    }).format(amountDue / 100)

    const emailBody = {
      from: Deno.env.get('EMAIL_FROM') ?? 'billing@memory-cinema.com',
      to: userEmail,
      subject: `Action required: Payment failed for your Memory Cinema ${tier} subscription`,
      html: `
        <p>Hi ${displayName},</p>
        <p>We were unable to process your payment of <strong>${amountDisplay}</strong>
        for your Memory Cinema ${tier} plan.</p>
        <p>To keep your account active, please update your payment details:</p>
        <p style="margin: 24px 0;">
          <a href="${hostedInvoiceUrl}"
             style="background:#6366f1;color:#fff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold;">
            Pay Now
          </a>
        </p>
        ${
          nextPaymentAttempt
            ? `<p>We'll automatically retry on ${new Date(nextPaymentAttempt * 1000).toLocaleDateString()}.</p>`
            : '<p>This is our final retry attempt. Please update your payment method to avoid service interruption.</p>'
        }
        <p>If you have questions, reply to this email or visit our billing portal.</p>
        <p>— The Memory Cinema Team</p>
      `,
    }

    try {
      const emailRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(emailBody),
      })

      if (emailRes.ok) {
        emailSent = true
        log('dunning email sent', { userId, userEmail, invoiceId, attemptCount })
      } else {
        const errorText = await emailRes.text()
        log('email send failed', { userId, invoiceId, status: emailRes.status, error: errorText })
      }
    } catch (emailErr) {
      log('email send error', {
        userId,
        invoiceId,
        error: emailErr instanceof Error ? emailErr.message : String(emailErr),
      })
    }
  } else {
    log('email skipped — no RESEND_API_KEY or user email', { userId, invoiceId })
  }

  // Update dunning attempt with email status
  await db
    .from('payment_dunning_attempts')
    .update({ email_sent: emailSent, updated_at: new Date().toISOString() })
    .eq('stripe_invoice_id', invoiceId)
    .eq('attempt_count', attemptCount)

  return new Response(JSON.stringify({ ok: true, userId, emailSent }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
})

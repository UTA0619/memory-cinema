/* eslint-disable */
/**
 * Supabase Edge Function: send-push-notification
 * Receives { userId, title, body, data } and sends an Expo push notification
 * to all registered tokens for the user.
 */

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

interface PushPayload {
  userId: string
  title: string
  body: string
  data?: Record<string, unknown>
}

interface ExpoMessage {
  to: string
  title: string
  body: string
  data?: Record<string, unknown>
  sound?: 'default'
  priority?: 'default' | 'normal' | 'high'
}

const EXPO_PUSH_API = 'https://exp.host/--/api/v2/push/send'

Deno.serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  let payload: PushPayload
  try {
    payload = await req.json()
  } catch {
    return new Response(JSON.stringify({ error: 'Invalid JSON body' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const { userId, title, body, data } = payload
  if (!userId || !title || !body) {
    return new Response(JSON.stringify({ error: 'userId, title, and body are required' }), {
      status: 422,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )

  // Fetch all push tokens for this user
  const { data: tokens, error: tokensError } = await supabase
    .from('push_tokens')
    .select('token')
    .eq('user_id', userId)

  if (tokensError) {
    console.error(
      JSON.stringify({
        level: 'error',
        msg: 'fetch_tokens_failed',
        userId,
        err: tokensError.message,
      }),
    )
    return new Response(JSON.stringify({ error: 'Failed to fetch push tokens' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  if (!tokens || tokens.length === 0) {
    console.log(JSON.stringify({ level: 'info', msg: 'no_tokens_for_user', userId }))
    return new Response(JSON.stringify({ sent: 0 }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })
  }

  // Build Expo push messages (batch up to 100)
  const messages: ExpoMessage[] = tokens.map((t: { token: string }) => ({
    to: t.token,
    title,
    body,
    data,
    sound: 'default',
    priority: 'high',
  }))

  const BATCH_SIZE = 100
  let sent = 0

  for (let i = 0; i < messages.length; i += BATCH_SIZE) {
    const batch = messages.slice(i, i + BATCH_SIZE)
    const resp = await fetch(EXPO_PUSH_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Accept-Encoding': 'gzip, deflate',
      },
      body: JSON.stringify(batch),
    })

    if (!resp.ok) {
      const errText = await resp.text()
      console.error(
        JSON.stringify({
          level: 'error',
          msg: 'expo_push_failed',
          status: resp.status,
          body: errText,
        }),
      )
    } else {
      sent += batch.length
      console.log(JSON.stringify({ level: 'info', msg: 'expo_push_sent', batchSize: batch.length }))
    }
  }

  return new Response(JSON.stringify({ sent }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  })
})

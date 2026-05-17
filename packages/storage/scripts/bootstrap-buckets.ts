import { bootstrapBuckets } from '../src/client'

const config = {
  accountId: process.env.CLOUDFLARE_ACCOUNT_ID ?? '',
  accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_KEY_ID ?? '',
  secretAccessKey: process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY ?? '',
  publicUrl: process.env.NEXT_PUBLIC_CLOUDFLARE_R2_PUBLIC_URL ?? '',
}

if (!config.accountId || !config.accessKeyId || !config.secretAccessKey) {
  console.error(
    'Missing required env vars: CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_R2_ACCESS_KEY_ID, CLOUDFLARE_R2_SECRET_ACCESS_KEY',
  )
  process.exit(1)
}

await bootstrapBuckets(config)
console.log('All buckets ready.')

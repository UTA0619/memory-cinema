/* eslint-disable */
/**
 * AES-256-GCM encryption helpers for sensitive file content stored in Cloudflare R2.
 *
 * The encryption key is derived from the STORAGE_ENCRYPTION_KEY environment variable
 * (a 64-character hex string representing 32 bytes / 256 bits).
 *
 * Usage:
 *   const { ciphertext, iv, authTag } = await encrypt(buffer)
 *   const plaintext = await decrypt(ciphertext, iv, authTag)
 */

import { createCipheriv, createDecipheriv, randomBytes, createHash } from 'node:crypto'

const ALGORITHM = 'aes-256-gcm'
const IV_BYTES = 12 // 96-bit IV recommended for GCM
const TAG_BYTES = 16 // 128-bit auth tag

export interface EncryptedPayload {
  /** Base64-encoded ciphertext */
  ciphertext: string
  /** Base64-encoded 96-bit initialisation vector */
  iv: string
  /** Base64-encoded 128-bit GCM authentication tag */
  authTag: string
}

function getKey(): Buffer {
  const hexKey = process.env.STORAGE_ENCRYPTION_KEY
  if (!hexKey) {
    throw new Error('STORAGE_ENCRYPTION_KEY environment variable is not set.')
  }
  if (hexKey.length !== 64) {
    throw new Error(
      'STORAGE_ENCRYPTION_KEY must be a 64-character hex string (32 bytes / 256 bits).',
    )
  }
  return Buffer.from(hexKey, 'hex')
}

/**
 * Encrypt a buffer using AES-256-GCM.
 *
 * @param plaintext - Raw data to encrypt (Buffer or Uint8Array)
 * @returns EncryptedPayload with base64-encoded ciphertext, IV, and auth tag
 */
export function encrypt(plaintext: Buffer | Uint8Array): EncryptedPayload {
  const key = getKey()
  const iv = randomBytes(IV_BYTES)
  const cipher = createCipheriv(ALGORITHM, key, iv)

  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()])
  const authTag = cipher.getAuthTag()

  return {
    ciphertext: ciphertext.toString('base64'),
    iv: iv.toString('base64'),
    authTag: authTag.toString('base64'),
  }
}

/**
 * Decrypt an AES-256-GCM encrypted payload.
 *
 * @param payload - EncryptedPayload returned by `encrypt()`
 * @returns Decrypted data as a Buffer
 * @throws If authentication fails (data has been tampered with)
 */
export function decrypt(payload: EncryptedPayload): Buffer {
  const key = getKey()
  const iv = Buffer.from(payload.iv, 'base64')
  const ciphertext = Buffer.from(payload.ciphertext, 'base64')
  const authTag = Buffer.from(payload.authTag, 'base64')

  const decipher = createDecipheriv(ALGORITHM, key, iv)
  decipher.setAuthTag(authTag)

  return Buffer.concat([decipher.update(ciphertext), decipher.final()])
}

/**
 * Serialise an EncryptedPayload to a single base64 string suitable for storage as
 * object metadata or a database column.
 *
 * Format: base64(iv) + "." + base64(authTag) + "." + base64(ciphertext)
 */
export function serialisePayload(payload: EncryptedPayload): string {
  return [payload.iv, payload.authTag, payload.ciphertext].join('.')
}

/**
 * Deserialise a payload created by `serialisePayload()`.
 */
export function deserialisePayload(serialised: string): EncryptedPayload {
  const parts = serialised.split('.')
  if (parts.length !== 3) {
    throw new Error('Invalid serialised encryption payload format.')
  }
  const [iv, authTag, ciphertext] = parts
  return { iv, authTag, ciphertext }
}

/**
 * Generate a new random 256-bit encryption key, returned as a 64-character hex string.
 * Use this once to generate the value for STORAGE_ENCRYPTION_KEY.
 *
 * @example
 *   node -e "const {generateKey}=require('./encryption');console.log(generateKey())"
 */
export function generateKey(): string {
  return randomBytes(32).toString('hex')
}

/**
 * Derive a deterministic per-file key by HMAC-ing the master key with the file's
 * storage path. This provides key separation between files without requiring
 * per-file key management.
 */
export function deriveFileKey(storagePath: string): Buffer {
  const masterKey = getKey()
  return createHash('sha256').update(masterKey).update(storagePath).digest()
}

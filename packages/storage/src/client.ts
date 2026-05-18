import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import type { StorageClient } from './types'

interface R2Config {
  accountId: string
  accessKeyId: string
  secretAccessKey: string
  publicUrl: string
}

export function createStorageClient(config: R2Config): StorageClient {
  const s3 = new S3Client({
    region: 'auto',
    endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
  })

  return {
    async upload(bucket, key, body, contentType) {
      const command = new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
      })
      await s3.send(command)
      return {
        key,
        url: `${config.publicUrl}/${bucket}/${key}`,
        bucket,
        sizeBytes: body.byteLength,
      }
    },

    async getSignedUrl(bucket, key, expiresInSeconds = 3600) {
      const command = new GetObjectCommand({ Bucket: bucket, Key: key })
      return getSignedUrl(s3, command, { expiresIn: expiresInSeconds })
    },

    getPublicUrl(bucket, key) {
      return `${config.publicUrl}/${bucket}/${key}`
    },

    async delete(bucket, key) {
      const command = new DeleteObjectCommand({ Bucket: bucket, Key: key })
      await s3.send(command)
    },

    async exists(bucket, key) {
      try {
        const command = new HeadObjectCommand({ Bucket: bucket, Key: key })
        await s3.send(command)
        return true
      } catch {
        return false
      }
    },
  }
}

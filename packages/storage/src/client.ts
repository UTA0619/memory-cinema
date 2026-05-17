import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
  GetObjectCommand,
  CreateBucketCommand,
  PutBucketCorsCommand,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import type { StorageClient, PresignedUploadResult } from './types'
import { BUCKETS } from './types'

interface R2Config {
  accountId: string
  accessKeyId: string
  secretAccessKey: string
  publicUrl: string
}

const CORS_RULES = {
  CORSRules: [
    {
      AllowedHeaders: ['*'],
      AllowedMethods: ['GET', 'PUT', 'POST', 'DELETE', 'HEAD'],
      AllowedOrigins: [
        'http://localhost:3000',
        'http://localhost:3001',
        'https://memorycinema.com',
        'https://*.memorycinema.com',
      ],
      ExposeHeaders: ['ETag', 'Content-Length'],
      MaxAgeSeconds: 3600,
    },
  ],
}

function makeS3(config: R2Config) {
  return new S3Client({
    region: 'auto',
    endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
  })
}

export function createStorageClient(config: R2Config): StorageClient {
  const s3 = makeS3(config)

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

    async createPresignedUploadUrl(
      bucket,
      key,
      contentType,
      expiresInSeconds = 3600,
    ): Promise<PresignedUploadResult> {
      const command = new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        ContentType: contentType,
      })
      const uploadUrl = await getSignedUrl(s3, command, { expiresIn: expiresInSeconds })
      return {
        uploadUrl,
        publicUrl: `${config.publicUrl}/${bucket}/${key}`,
        key,
        expiresAt: Date.now() + expiresInSeconds * 1000,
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

export async function bootstrapBuckets(config: R2Config): Promise<void> {
  const s3 = makeS3(config)

  for (const bucket of BUCKETS) {
    try {
      await s3.send(new CreateBucketCommand({ Bucket: bucket }))
      console.log(`Created bucket: ${bucket}`)
    } catch (err: unknown) {
      const awsErr = err as { name?: string }
      if (awsErr.name !== 'BucketAlreadyOwnedByYou' && awsErr.name !== 'BucketAlreadyExists') {
        throw err
      }
    }

    await s3.send(
      new PutBucketCorsCommand({
        Bucket: bucket,
        CORSConfiguration: CORS_RULES,
      }),
    )
    console.log(`CORS configured: ${bucket}`)
  }
}

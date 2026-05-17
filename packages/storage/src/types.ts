export type Bucket = 'raw-memories' | 'rendered-videos' | 'thumbnails'

export const BUCKETS: Bucket[] = ['raw-memories', 'rendered-videos', 'thumbnails']

export interface UploadResult {
  key: string
  url: string
  bucket: Bucket
  sizeBytes: number
}

export interface PresignedUploadResult {
  uploadUrl: string
  publicUrl: string
  key: string
  expiresAt: number
}

export interface StorageClient {
  upload(bucket: Bucket, key: string, body: Uint8Array, contentType: string): Promise<UploadResult>
  createPresignedUploadUrl(
    bucket: Bucket,
    key: string,
    contentType: string,
    expiresInSeconds?: number,
  ): Promise<PresignedUploadResult>
  getSignedUrl(bucket: Bucket, key: string, expiresInSeconds?: number): Promise<string>
  getPublicUrl(bucket: Bucket, key: string): string
  delete(bucket: Bucket, key: string): Promise<void>
  exists(bucket: Bucket, key: string): Promise<boolean>
}

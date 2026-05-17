export type Bucket = 'raw-memories' | 'rendered-videos' | 'thumbnails'

export interface UploadResult {
  key: string
  url: string
  bucket: Bucket
  sizeBytes: number
}

export interface StorageClient {
  upload(bucket: Bucket, key: string, body: Uint8Array, contentType: string): Promise<UploadResult>
  getSignedUrl(bucket: Bucket, key: string, expiresInSeconds?: number): Promise<string>
  getPublicUrl(bucket: Bucket, key: string): string
  delete(bucket: Bucket, key: string): Promise<void>
  exists(bucket: Bucket, key: string): Promise<boolean>
}

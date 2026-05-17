import { z } from 'zod';

export const EmotionTypeSchema = z.enum([
  'joy',
  'melancholy',
  'nostalgia',
  'anticipation',
  'grief',
  'wonder',
  'love',
]);

export type EmotionTypeZ = z.infer<typeof EmotionTypeSchema>;

// ── emotion_aggregations row ────────────────────────────────────────────────
export const EmotionAggregationSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD'),
  emotion: EmotionTypeSchema,
  score: z.number().min(0).max(1),
  memoryCount: z.number().int().min(0),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type EmotionAggregation = z.infer<typeof EmotionAggregationSchema>;

export const UpsertEmotionAggregationSchema = EmotionAggregationSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type UpsertEmotionAggregation = z.infer<typeof UpsertEmotionAggregationSchema>;

// ── life_chapters row ───────────────────────────────────────────────────────
export const LifeChapterSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  name: z.string().min(1).max(255),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  dominantEmotion: EmotionTypeSchema,
  memoryCount: z.number().int().min(0),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type LifeChapter = z.infer<typeof LifeChapterSchema>;

export const CreateLifeChapterSchema = LifeChapterSchema.omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type CreateLifeChapter = z.infer<typeof CreateLifeChapterSchema>;

// ── timeline export job ─────────────────────────────────────────────────────
export const ExportJobStatusSchema = z.enum(['pending', 'processing', 'complete', 'failed']);
export const ExportFormatSchema = z.enum(['pdf', 'csv', 'json']);

export const TimelineExportJobSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  status: ExportJobStatusSchema,
  format: ExportFormatSchema,
  outputUrl: z.string().url().nullable(),
  error: z.string().nullable(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type TimelineExportJob = z.infer<typeof TimelineExportJobSchema>;

export const CreateExportJobSchema = z.object({
  format: ExportFormatSchema.default('pdf'),
});

export type CreateExportJob = z.infer<typeof CreateExportJobSchema>;

// ── print order ─────────────────────────────────────────────────────────────
export const PrintOrderStatusSchema = z.enum(['pending', 'processing', 'shipped', 'cancelled']);

export const ShippingAddressSchema = z.object({
  name: z.string().min(1),
  line1: z.string().min(1),
  line2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().optional(),
  postalCode: z.string().min(1),
  country: z.string().length(2),
});

export type ShippingAddress = z.infer<typeof ShippingAddressSchema>;

export const PrintOrderSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  exportJobId: z.string().uuid().nullable(),
  status: PrintOrderStatusSchema,
  shippingAddress: ShippingAddressSchema.nullable(),
  productType: z.string().default('photobook'),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
});

export type PrintOrder = z.infer<typeof PrintOrderSchema>;

export const CreatePrintOrderSchema = z.object({
  exportJobId: z.string().uuid().optional(),
  shippingAddress: ShippingAddressSchema,
  productType: z.string().default('photobook'),
});

export type CreatePrintOrder = z.infer<typeof CreatePrintOrderSchema>;

// ── API response shapes ─────────────────────────────────────────────────────
export const EmotionalTimelineResponseSchema = z.object({
  userId: z.string().uuid(),
  aggregations: z.array(EmotionAggregationSchema),
  lifeChapters: z.array(LifeChapterSchema),
  lastComputedAt: z.string().datetime(),
});

export type EmotionalTimelineResponse = z.infer<typeof EmotionalTimelineResponseSchema>;

// ── EmotionalTimelineData (spec alias) ──────────────────────────────────────
// Alias for EmotionalTimelineResponse, used by the timeline UI component.
export const EmotionalTimelineDataSchema = EmotionalTimelineResponseSchema;
export type EmotionalTimelineData = EmotionalTimelineResponse;

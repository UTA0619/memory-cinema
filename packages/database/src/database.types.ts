// Auto-generated shape — run `supabase gen types typescript --local > src/database.types.ts` to regenerate from live DB

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type EmotionType =
  | 'joy'
  | 'melancholy'
  | 'nostalgia'
  | 'anticipation'
  | 'grief'
  | 'wonder'
  | 'love'
export type PrivacyLevel = 'public' | 'friends' | 'private'
export type CinematicStyle =
  | 'vintage'
  | 'noir'
  | 'epic'
  | 'documentary'
  | 'dreamlike'
  | 'thriller'
  | 'romance'
  | 'comedy'
export type RenderFormat = 'movie_trailer' | 'documentary' | 'emotional_timeline' | 'future_memory'
export type RenderJobStatus = 'queued' | 'processing' | 'completed' | 'failed' | 'cancelled'
export type SubscriptionTier = 'free' | 'plus' | 'pro'
export type SubscriptionStatus = 'active' | 'past_due' | 'cancelled' | 'trialing' | 'paused'

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          display_name: string | null
          avatar_url: string | null
          subscription_tier: SubscriptionTier
          onboarding_completed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          display_name?: string | null
          avatar_url?: string | null
          subscription_tier?: SubscriptionTier
          onboarding_completed_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          display_name?: string | null
          avatar_url?: string | null
          subscription_tier?: SubscriptionTier
          onboarding_completed_at?: string | null
          updated_at?: string
        }
      }
      memories: {
        Row: {
          id: string
          user_id: string
          title: string
          content: string
          memory_date: string | null
          location: string | null
          privacy_level: PrivacyLevel
          dominant_emotion: EmotionType | null
          emotion_scores: Json | null
          emotion_confidence: number | null
          embedding: string | null
          tags: string[]
          is_future_memory: boolean
          future_unlock_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          content: string
          memory_date?: string | null
          location?: string | null
          privacy_level?: PrivacyLevel
          dominant_emotion?: EmotionType | null
          emotion_scores?: Json | null
          emotion_confidence?: number | null
          tags?: string[]
          is_future_memory?: boolean
          future_unlock_at?: string | null
        }
        Update: {
          title?: string
          content?: string
          memory_date?: string | null
          location?: string | null
          privacy_level?: PrivacyLevel
          dominant_emotion?: EmotionType | null
          emotion_scores?: Json | null
          emotion_confidence?: number | null
          tags?: string[]
          is_future_memory?: boolean
          future_unlock_at?: string | null
        }
      }
      scenes: {
        Row: {
          id: string
          memory_id: string
          user_id: string
          scene_order: number
          visual_description: string
          emotional_beat: EmotionType
          camera_angle: string
          color_palette: string[]
          music_mood: string
          duration_seconds: number
          generated_image_url: string | null
          image_prompt: string | null
          created_at: string
        }
        Insert: {
          id?: string
          memory_id: string
          user_id: string
          scene_order: number
          visual_description: string
          emotional_beat: EmotionType
          camera_angle: string
          color_palette: string[]
          music_mood: string
          duration_seconds: number
          generated_image_url?: string | null
          image_prompt?: string | null
        }
        Update: {
          scene_order?: number
          visual_description?: string
          emotional_beat?: EmotionType
          camera_angle?: string
          color_palette?: string[]
          music_mood?: string
          duration_seconds?: number
          generated_image_url?: string | null
          image_prompt?: string | null
        }
      }
      render_jobs: {
        Row: {
          id: string
          memory_id: string
          user_id: string
          status: RenderJobStatus
          format: RenderFormat
          style: CinematicStyle
          output_url: string | null
          thumbnail_url: string | null
          duration_seconds: number | null
          file_size_bytes: number | null
          error_message: string | null
          progress_pct: number
          started_at: string | null
          completed_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          memory_id: string
          user_id: string
          status?: RenderJobStatus
          format: RenderFormat
          style?: CinematicStyle
          progress_pct?: number
        }
        Update: {
          status?: RenderJobStatus
          output_url?: string | null
          thumbnail_url?: string | null
          duration_seconds?: number | null
          file_size_bytes?: number | null
          error_message?: string | null
          progress_pct?: number
          started_at?: string | null
          completed_at?: string | null
        }
      }
      subscriptions: {
        Row: {
          id: string
          user_id: string
          tier: SubscriptionTier
          status: SubscriptionStatus
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          current_period_start: string | null
          current_period_end: string | null
          cancel_at_period_end: boolean
          cancelled_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          tier: SubscriptionTier
          status: SubscriptionStatus
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          current_period_start?: string | null
          current_period_end?: string | null
          cancel_at_period_end?: boolean
          cancelled_at?: string | null
        }
        Update: {
          tier?: SubscriptionTier
          status?: SubscriptionStatus
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          current_period_start?: string | null
          current_period_end?: string | null
          cancel_at_period_end?: boolean
          cancelled_at?: string | null
        }
      }
      share_links: {
        Row: {
          id: string
          render_job_id: string
          user_id: string
          slug: string
          view_count: number
          expires_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          render_job_id: string
          user_id: string
          slug: string
          view_count?: number
          expires_at?: string | null
        }
        Update: {
          view_count?: number
          expires_at?: string | null
        }
      }
      audit_logs: {
        Row: {
          id: number
          user_id: string | null
          action: string
          table_name: string
          record_id: string | null
          metadata: Json | null
          ip_address: string | null
          created_at: string
        }
        Insert: {
          user_id?: string | null
          action: string
          table_name: string
          record_id?: string | null
          metadata?: Json | null
          ip_address?: string | null
        }
        Update: Record<string, never>
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: {
      emotion_type: EmotionType
      privacy_level: PrivacyLevel
      cinematic_style: CinematicStyle
      render_format: RenderFormat
      render_job_status: RenderJobStatus
      subscription_tier: SubscriptionTier
      subscription_status: SubscriptionStatus
    }
  }
}

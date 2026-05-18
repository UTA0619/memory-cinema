'use client'
/* eslint-disable */

/**
 * Issue #144 – In-app NPS Survey
 * Shown to users at the 30-day mark. Captures score 0–10 and optional comment.
 */

import { useState, useEffect } from 'react'
import { capture } from '@/lib/analytics/posthog'
import { EVT_NPS_SURVEY_SHOWN, EVT_NPS_SCORE_SUBMITTED } from '@/lib/analytics/events'

const NPS_DISMISSED_KEY = 'mc_nps_dismissed'
const NPS_SUBMITTED_KEY = 'mc_nps_submitted'
const NPS_SHOWN_AT_KEY = 'mc_nps_shown_at'

interface NpsSurveyProps {
  /** ISO date string of when the user signed up */
  userCreatedAt: string
  /** Days after signup to show the survey (default: 30) */
  showAfterDays?: number
}

const SCORE_LABELS: Record<number, string> = {
  0: 'Not at all',
  1: '',
  2: '',
  3: '',
  4: '',
  5: 'Neutral',
  6: '',
  7: '',
  8: '',
  9: '',
  10: 'Extremely likely',
}

function getScoreColor(score: number): string {
  if (score <= 6) return '#EF4444'
  if (score <= 8) return '#F59E0B'
  return '#10B981'
}

export function NpsSurvey({ userCreatedAt, showAfterDays = 30 }: NpsSurveyProps) {
  const [visible, setVisible] = useState(false)
  const [score, setScore] = useState<number | null>(null)
  const [comment, setComment] = useState('')
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (localStorage.getItem(NPS_DISMISSED_KEY) || localStorage.getItem(NPS_SUBMITTED_KEY)) return

    const daysSinceSignup = (Date.now() - new Date(userCreatedAt).getTime()) / (1000 * 60 * 60 * 24)

    if (daysSinceSignup >= showAfterDays) {
      setVisible(true)
      if (!localStorage.getItem(NPS_SHOWN_AT_KEY)) {
        localStorage.setItem(NPS_SHOWN_AT_KEY, new Date().toISOString())
        capture(EVT_NPS_SURVEY_SHOWN, {
          days_since_signup: Math.floor(daysSinceSignup),
        })
      }
    }
  }, [userCreatedAt, showAfterDays])

  function handleDismiss() {
    localStorage.setItem(NPS_DISMISSED_KEY, 'true')
    setVisible(false)
  }

  function handleSubmit() {
    if (score === null) return
    capture(EVT_NPS_SCORE_SUBMITTED, {
      score,
      comment: comment.trim() || undefined,
      days_since_signup: Math.floor(
        (Date.now() - new Date(userCreatedAt).getTime()) / (1000 * 60 * 60 * 24),
      ),
    })
    localStorage.setItem(NPS_SUBMITTED_KEY, 'true')
    setSubmitted(true)
    setTimeout(() => setVisible(false), 2000)
  }

  if (!visible) return null

  const OVERLAY: React.CSSProperties = {
    position: 'fixed',
    bottom: 24,
    right: 24,
    zIndex: 9999,
    background: '#111',
    border: '1px solid #2a2a2a',
    borderRadius: 16,
    padding: '24px',
    width: 360,
    boxShadow: '0 20px 60px rgba(0,0,0,0.8)',
  }

  if (submitted) {
    return (
      <div style={OVERLAY}>
        <div style={{ textAlign: 'center', padding: '16px 0' }}>
          <div style={{ fontSize: 32, marginBottom: 8 }}>🎬</div>
          <div style={{ fontWeight: 700, fontSize: 16, color: '#F9FAFB', marginBottom: 4 }}>
            Thank you!
          </div>
          <div style={{ color: '#6B7280', fontSize: 13 }}>
            Your feedback helps us make Memory Cinema better.
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={OVERLAY}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: 16,
        }}
      >
        <div>
          <div style={{ fontWeight: 700, fontSize: 15, color: '#F9FAFB', marginBottom: 4 }}>
            How likely are you to recommend Memory Cinema?
          </div>
          <div style={{ fontSize: 12, color: '#6B7280' }}>
            0 = Not at all &nbsp;·&nbsp; 10 = Extremely likely
          </div>
        </div>
        <button
          onClick={handleDismiss}
          aria-label="Dismiss survey"
          style={{
            background: 'none',
            border: 'none',
            color: '#4B5563',
            cursor: 'pointer',
            fontSize: 18,
            lineHeight: 1,
            padding: 4,
          }}
        >
          ×
        </button>
      </div>

      {/* Score buttons */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 16, flexWrap: 'wrap' }}>
        {Array.from({ length: 11 }, (_, i) => (
          <button
            key={i}
            onClick={() => setScore(i)}
            aria-label={`Score ${i}`}
            style={{
              width: 30,
              height: 30,
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 600,
              cursor: 'pointer',
              border: 'none',
              background: score === i ? getScoreColor(i) : '#1F2937',
              color: score === i ? 'white' : '#9CA3AF',
              transition: 'all 0.1s',
            }}
          >
            {i}
          </button>
        ))}
      </div>

      {score !== null && (
        <div
          style={{ fontSize: 12, color: getScoreColor(score), marginBottom: 12, fontWeight: 500 }}
        >
          {SCORE_LABELS[score] || ''}
        </div>
      )}

      {/* Comment */}
      <textarea
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="What's the main reason for your score? (optional)"
        rows={2}
        style={{
          width: '100%',
          boxSizing: 'border-box',
          background: '#1a1a1a',
          border: '1px solid #2a2a2a',
          borderRadius: 8,
          color: '#D1D5DB',
          fontSize: 13,
          padding: '8px 12px',
          resize: 'vertical',
          marginBottom: 12,
          outline: 'none',
          fontFamily: 'inherit',
        }}
      />

      <button
        onClick={handleSubmit}
        disabled={score === null}
        style={{
          width: '100%',
          padding: '10px',
          borderRadius: 8,
          fontSize: 13,
          fontWeight: 600,
          cursor: score === null ? 'not-allowed' : 'pointer',
          background: score === null ? '#1F2937' : '#8B5CF6',
          color: score === null ? '#4B5563' : 'white',
          border: 'none',
          transition: 'background 0.2s',
        }}
      >
        Submit Feedback
      </button>
    </div>
  )
}

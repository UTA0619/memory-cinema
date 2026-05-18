'use client'
/* eslint-disable */

/**
 * Issue #123 – Emotional Score Card
 * SVG infographic component displaying emotion scores for a memory render.
 */

interface EmotionScore {
  label: string
  value: number // 0–100
  color: string
}

interface EmotionScoreCardProps {
  title: string
  date?: string
  scores: EmotionScore[]
  /** Overall emotional resonance score 0–100 */
  overallScore: number
  renderThumbnailUrl?: string
  brandingText?: string
}

const DEFAULT_SCORES: EmotionScore[] = [
  { label: 'Joy', value: 82, color: '#F59E0B' },
  { label: 'Nostalgia', value: 91, color: '#8B5CF6' },
  { label: 'Love', value: 76, color: '#EC4899' },
  { label: 'Wonder', value: 64, color: '#06B6D4' },
  { label: 'Peace', value: 58, color: '#10B981' },
]

const BAR_HEIGHT = 12
const BAR_GAP = 28
const BAR_MAX_WIDTH = 180
const LEFT_LABEL_W = 72

export function EmotionScoreCard({
  title,
  date,
  scores = DEFAULT_SCORES,
  overallScore,
  brandingText = 'MemoryCinema',
}: EmotionScoreCardProps) {
  const cardWidth = 360
  const headerHeight = 80
  const barsHeight = scores.length * BAR_GAP + 16
  const footerHeight = 48
  const cardHeight = headerHeight + barsHeight + footerHeight

  const circumference = 2 * Math.PI * 20
  const dashOffset = circumference - (overallScore / 100) * circumference

  return (
    <svg
      width={cardWidth}
      height={cardHeight}
      viewBox={`0 0 ${cardWidth} ${cardHeight}`}
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={`Emotion score card for ${title}`}
    >
      {/* Background */}
      <rect width={cardWidth} height={cardHeight} rx={16} fill="#0F0F0F" />
      <rect width={cardWidth} height={cardHeight} rx={16} fill="url(#cardGrad)" opacity={0.6} />

      <defs>
        <linearGradient id="cardGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1a1a2e" />
          <stop offset="100%" stopColor="#0d0d1a" />
        </linearGradient>
      </defs>

      {/* Header */}
      <text
        x={20}
        y={32}
        fill="white"
        fontSize={15}
        fontWeight="700"
        fontFamily="system-ui, sans-serif"
      >
        {title.length > 28 ? title.slice(0, 26) + '…' : title}
      </text>
      {date && (
        <text x={20} y={52} fill="#9CA3AF" fontSize={11} fontFamily="system-ui, sans-serif">
          {date}
        </text>
      )}

      {/* Overall score ring */}
      <circle cx={cardWidth - 44} cy={44} r={24} fill="none" stroke="#1F2937" strokeWidth={6} />
      <circle
        cx={cardWidth - 44}
        cy={44}
        r={20}
        fill="none"
        stroke="#8B5CF6"
        strokeWidth={4}
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
        strokeLinecap="round"
        transform={`rotate(-90 ${cardWidth - 44} 44)`}
      />
      <text
        x={cardWidth - 44}
        y={48}
        textAnchor="middle"
        fill="white"
        fontSize={13}
        fontWeight="700"
        fontFamily="system-ui, sans-serif"
      >
        {overallScore}
      </text>

      {/* Divider */}
      <line
        x1={16}
        y1={headerHeight}
        x2={cardWidth - 16}
        y2={headerHeight}
        stroke="#1F2937"
        strokeWidth={1}
      />

      {/* Emotion bars */}
      {scores.map((score, i) => {
        const barY = headerHeight + 14 + i * BAR_GAP
        const barWidth = (score.value / 100) * BAR_MAX_WIDTH

        return (
          <g key={score.label}>
            <text
              x={LEFT_LABEL_W - 8}
              y={barY + BAR_HEIGHT - 1}
              textAnchor="end"
              fill="#D1D5DB"
              fontSize={11}
              fontFamily="system-ui, sans-serif"
            >
              {score.label}
            </text>
            {/* Track */}
            <rect
              x={LEFT_LABEL_W}
              y={barY}
              width={BAR_MAX_WIDTH}
              height={BAR_HEIGHT}
              rx={BAR_HEIGHT / 2}
              fill="#1F2937"
            />
            {/* Fill */}
            <rect
              x={LEFT_LABEL_W}
              y={barY}
              width={barWidth}
              height={BAR_HEIGHT}
              rx={BAR_HEIGHT / 2}
              fill={score.color}
              opacity={0.9}
            />
            {/* Value */}
            <text
              x={LEFT_LABEL_W + BAR_MAX_WIDTH + 8}
              y={barY + BAR_HEIGHT - 1}
              fill={score.color}
              fontSize={11}
              fontWeight="600"
              fontFamily="system-ui, sans-serif"
            >
              {score.value}
            </text>
          </g>
        )
      })}

      {/* Footer branding */}
      <line
        x1={16}
        y1={cardHeight - footerHeight}
        x2={cardWidth - 16}
        y2={cardHeight - footerHeight}
        stroke="#1F2937"
        strokeWidth={1}
      />
      <text
        x={cardWidth / 2}
        y={cardHeight - footerHeight + 28}
        textAnchor="middle"
        fill="#6B7280"
        fontSize={11}
        fontFamily="system-ui, sans-serif"
        letterSpacing="0.08em"
      >
        {brandingText.toUpperCase()}
      </text>
    </svg>
  )
}

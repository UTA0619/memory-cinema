'use client';

/**
 * EmotionalTimeline — SVG-based horizontal scroll timeline
 * Renders emotion_aggregations as colored circles on a time axis.
 * Uses windowed rendering to only draw points within the visible range.
 */

import React, { useCallback, useMemo, useRef, useState } from 'react';
import type { EmotionAggregation } from '@memory-cinema/types';

// ── Emotion colors ────────────────────────────────────────────────────────────

export const EMOTION_COLORS: Record<string, string> = {
  joy: '#FFD700',
  melancholy: '#6B8CAE',
  nostalgia: '#D4A574',
  anticipation: '#FF8C42',
  grief: '#4A4A6A',
  wonder: '#9B59B6',
  love: '#E74C3C',
};

// ── Layout constants ──────────────────────────────────────────────────────────

const ROW_HEIGHT = 48;
const CIRCLE_RADIUS = 8;
const LEFT_PADDING = 24;
const RIGHT_PADDING = 24;
const EMOTION_ORDER = ['joy', 'love', 'wonder', 'anticipation', 'nostalgia', 'melancholy', 'grief'];
const PIXELS_PER_DAY = 12;

// ── Types ─────────────────────────────────────────────────────────────────────

export interface VisibleRange {
  startPx: number;
  endPx: number;
}

export interface EmotionalTimelineProps {
  data: EmotionAggregation[];
  width: number;
  height?: number;
  /** Only render points within viewport ±50px — passed by scroll container */
  visibleRange?: VisibleRange;
  onPointClick?: (point: EmotionAggregation) => void;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function dateToX(dateStr: string, minDate: Date): number {
  const d = new Date(dateStr);
  const diffDays = (d.getTime() - minDate.getTime()) / (1000 * 60 * 60 * 24);
  return LEFT_PADDING + diffDays * PIXELS_PER_DAY;
}

function emotionToY(emotion: string): number {
  const idx = EMOTION_ORDER.indexOf(emotion);
  const safeIdx = idx >= 0 ? idx : EMOTION_ORDER.length;
  return (safeIdx + 0.5) * ROW_HEIGHT;
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function EmotionalTimeline({
  data,
  width,
  height,
  visibleRange,
  onPointClick,
}: EmotionalTimelineProps) {
  const [tooltip, setTooltip] = useState<{ x: number; y: number; point: EmotionAggregation } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const svgHeight = height ?? EMOTION_ORDER.length * ROW_HEIGHT + ROW_HEIGHT;

  // Compute date extent
  const { minDate, totalWidth } = useMemo(() => {
    if (data.length === 0) {
      return { minDate: new Date(), totalWidth: width };
    }
    const dates = data.map((d) => new Date(d.date));
    const min = new Date(Math.min(...dates.map((d) => d.getTime())));
    const max = new Date(Math.max(...dates.map((d) => d.getTime())));
    const days = (max.getTime() - min.getTime()) / (1000 * 60 * 60 * 24);
    const tw = LEFT_PADDING + days * PIXELS_PER_DAY + RIGHT_PADDING;
    return { minDate: min, totalWidth: Math.max(tw, width) };
  }, [data, width]);

  // Filter to visible range (viewport ±50px window)
  const visiblePoints = useMemo(() => {
    if (!visibleRange) return data;
    const lo = visibleRange.startPx - 50;
    const hi = visibleRange.endPx + 50;
    return data.filter((point) => {
      const x = dateToX(point.date, minDate);
      return x >= lo && x <= hi;
    });
  }, [data, visibleRange, minDate]);

  // Build month tick marks for x-axis
  const monthTicks = useMemo(() => {
    if (data.length === 0) return [];
    const ticks: { x: number; label: string }[] = [];
    const d = new Date(minDate);
    d.setDate(1);
    const maxDate = new Date(minDate.getTime() + (totalWidth / PIXELS_PER_DAY) * 86400000);

    while (d <= maxDate) {
      ticks.push({
        x: dateToX(d.toISOString().slice(0, 10), minDate),
        label: d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }),
      });
      d.setMonth(d.getMonth() + 1);
    }
    return ticks;
  }, [data, minDate, totalWidth]);

  const handlePointClick = useCallback(
    (point: EmotionAggregation, e: React.MouseEvent) => {
      e.stopPropagation();
      onPointClick?.(point);
    },
    [onPointClick],
  );

  const handlePointHover = useCallback(
    (point: EmotionAggregation, x: number, y: number) => {
      setTooltip({ x, y, point });
    },
    [],
  );

  const handleMouseLeave = useCallback(() => setTooltip(null), []);

  return (
    <div
      style={{ overflowX: 'auto', overflowY: 'hidden', cursor: 'default', position: 'relative' }}
      className="scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent"
    >
      <svg
        ref={svgRef}
        width={totalWidth}
        height={svgHeight}
        style={{ display: 'block' }}
        onClick={() => setTooltip(null)}
      >
        {/* Background */}
        <rect width={totalWidth} height={svgHeight} fill="#0a0a0a" />

        {/* Emotion row backgrounds */}
        {EMOTION_ORDER.map((emotion, i) => (
          <rect
            key={emotion}
            x={0}
            y={i * ROW_HEIGHT}
            width={totalWidth}
            height={ROW_HEIGHT}
            fill={i % 2 === 0 ? 'rgba(255,255,255,0.02)' : 'transparent'}
          />
        ))}

        {/* Month tick lines */}
        {monthTicks.map((tick) => (
          <g key={tick.label + tick.x}>
            <line
              x1={tick.x}
              y1={0}
              x2={tick.x}
              y2={svgHeight - ROW_HEIGHT}
              stroke="rgba(255,255,255,0.06)"
              strokeDasharray="4 4"
            />
            <text
              x={tick.x + 4}
              y={svgHeight - ROW_HEIGHT / 2}
              fill="rgba(255,255,255,0.3)"
              fontSize={10}
              fontFamily="sans-serif"
            >
              {tick.label}
            </text>
          </g>
        ))}

        {/* Emotion row labels (left side) */}
        {EMOTION_ORDER.map((emotion) => (
          <text
            key={`label-${emotion}`}
            x={4}
            y={emotionToY(emotion) + 4}
            fill={EMOTION_COLORS[emotion] ?? '#888'}
            fontSize={9}
            fontFamily="sans-serif"
            textAnchor="start"
            style={{ textTransform: 'capitalize', pointerEvents: 'none' }}
          >
            {emotion}
          </text>
        ))}

        {/* Data points (windowed) */}
        {visiblePoints.map((point) => {
          const x = dateToX(point.date, minDate);
          const y = emotionToY(point.emotion);
          const color = EMOTION_COLORS[point.emotion] ?? '#888';
          // Scale radius by score (min 4px, max CIRCLE_RADIUS+4)
          const r = 4 + point.score * CIRCLE_RADIUS;

          return (
            <circle
              key={`${point.userId ?? ''}-${point.date}-${point.emotion}`}
              cx={x}
              cy={y}
              r={r}
              fill={color}
              fillOpacity={0.7 + point.score * 0.3}
              stroke={color}
              strokeWidth={1}
              strokeOpacity={0.9}
              style={{ cursor: onPointClick ? 'pointer' : 'default', transition: 'r 0.15s' }}
              onClick={(e) => handlePointClick(point, e)}
              onMouseEnter={() => handlePointHover(point, x, y)}
              onMouseLeave={handleMouseLeave}
            >
              <title>
                {`${point.emotion} — ${formatDate(point.date)}\nScore: ${(point.score * 100).toFixed(0)}%, ${point.memoryCount} memories`}
              </title>
            </circle>
          );
        })}
      </svg>

      {/* Tooltip */}
      {tooltip && (
        <div
          style={{
            position: 'absolute',
            left: tooltip.x + 12,
            top: tooltip.y - 24,
            background: 'rgba(0,0,0,0.85)',
            border: `1px solid ${EMOTION_COLORS[tooltip.point.emotion] ?? '#888'}`,
            borderRadius: 6,
            padding: '6px 10px',
            color: '#fff',
            fontSize: 12,
            pointerEvents: 'none',
            whiteSpace: 'nowrap',
            zIndex: 10,
          }}
        >
          <div style={{ fontWeight: 600, color: EMOTION_COLORS[tooltip.point.emotion] }}>
            {tooltip.point.emotion}
          </div>
          <div>{formatDate(tooltip.point.date)}</div>
          <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11 }}>
            Score: {(tooltip.point.score * 100).toFixed(0)}% · {tooltip.point.memoryCount} memories
          </div>
        </div>
      )}
    </div>
  );
}

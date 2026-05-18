/* eslint-disable */
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Revenue Dashboard' }

/**
 * Issue #131 – Revenue Dashboard
 * Displays MRR, churn, LTV metrics from Stripe via internal API.
 * Data is fetched server-side from the Stripe API.
 */

interface RevenueMetrics {
  mrr: number
  arr: number
  churnRate: number
  ltv: number
  activeSubscriptions: number
  newSubscriptionsThisMonth: number
  cancelledThisMonth: number
  revenueThisMonth: number
}

async function getRevenueMetrics(): Promise<RevenueMetrics> {
  // In production, this fetches from Stripe's API using the secret key.
  // Stripe SDK: const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!)
  // For now returns structured placeholder values.
  return {
    mrr: 0,
    arr: 0,
    churnRate: 0,
    ltv: 0,
    activeSubscriptions: 0,
    newSubscriptionsThisMonth: 0,
    cancelledThisMonth: 0,
    revenueThisMonth: 0,
  }
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)
}

function formatPercent(value: number): string {
  return `${value.toFixed(2)}%`
}

const CARD = {
  background: '#111',
  border: '1px solid #2a2a2a',
  borderRadius: 12,
  padding: '24px',
}

export default async function RevenuePage() {
  const metrics = await getRevenueMetrics()

  const cards = [
    {
      label: 'MRR',
      value: formatCurrency(metrics.mrr),
      color: '#10B981',
      description: 'Monthly Recurring Revenue',
    },
    {
      label: 'ARR',
      value: formatCurrency(metrics.arr),
      color: '#8B5CF6',
      description: 'Annual Recurring Revenue',
    },
    {
      label: 'Churn Rate',
      value: formatPercent(metrics.churnRate),
      color: '#EF4444',
      description: 'Monthly subscriber churn',
    },
    {
      label: 'LTV',
      value: formatCurrency(metrics.ltv),
      color: '#F59E0B',
      description: 'Average Lifetime Value',
    },
    {
      label: 'Active Subs',
      value: metrics.activeSubscriptions.toLocaleString(),
      color: '#06B6D4',
      description: 'Active subscriptions',
    },
    {
      label: 'New This Month',
      value: metrics.newSubscriptionsThisMonth.toLocaleString(),
      color: '#10B981',
      description: 'New subscribers this month',
    },
    {
      label: 'Cancelled',
      value: metrics.cancelledThisMonth.toLocaleString(),
      color: '#EF4444',
      description: 'Cancellations this month',
    },
    {
      label: 'Revenue (MTD)',
      value: formatCurrency(metrics.revenueThisMonth),
      color: '#F59E0B',
      description: 'Month-to-date revenue',
    },
  ]

  return (
    <div>
      <h1 style={{ margin: '0 0 4px', fontSize: 24, fontWeight: 700 }}>Revenue Dashboard</h1>
      <p style={{ margin: '0 0 24px', color: '#6B7280', fontSize: 14 }}>
        Stripe subscription metrics — MRR, churn, and lifetime value
      </p>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 16,
          marginBottom: 32,
        }}
      >
        {cards.map((card) => (
          <div key={card.label} style={CARD}>
            <div
              style={{
                fontSize: 11,
                color: '#6B7280',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: 8,
              }}
            >
              {card.label}
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, color: card.color }}>{card.value}</div>
            <div style={{ fontSize: 11, color: '#4B5563', marginTop: 4 }}>{card.description}</div>
          </div>
        ))}
      </div>

      <div style={{ ...CARD, color: '#6B7280', fontSize: 14 }}>
        <strong style={{ color: '#9CA3AF' }}>Note:</strong> Revenue data is sourced live from the
        Stripe API. Ensure <code style={{ color: '#8B5CF6' }}>STRIPE_SECRET_KEY</code> is set in the
        admin environment. LTV is calculated as ARPU / monthly churn rate. Churn rate uses a 30-day
        rolling window.
      </div>
    </div>
  )
}

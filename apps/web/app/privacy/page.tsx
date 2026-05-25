import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Privacy Policy — Memory Cinema',
  description:
    'Privacy Policy for Memory Cinema. Learn how we collect, use, and protect your personal data.',
}

const LAST_UPDATED = 'May 25, 2025'
const CONTACT_EMAIL = 'privacy@memorycinema.app'
const APP_NAME = 'Memory Cinema'
const COMPANY = 'Memory Cinema Inc.'

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#0A0A0F] text-[#F5F0E8]">
      {/* Header */}
      <div className="border-b border-white/5">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-6">
          <Link href="/" className="text-lg font-semibold tracking-wide text-[#C9A84C]">
            {APP_NAME}
          </Link>
          <Link
            href="/terms"
            className="text-sm text-white/40 transition-colors hover:text-white/70"
          >
            Terms of Service →
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-3xl px-6 py-16">
        <h1
          className="mb-3 text-4xl font-bold text-[#C9A84C]"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          Privacy Policy
        </h1>
        <p className="mb-12 text-sm text-white/40">Last updated: {LAST_UPDATED}</p>

        <Section title="1. Introduction">
          <p>
            Welcome to {APP_NAME}. We are committed to protecting your personal information and your
            right to privacy. This Privacy Policy explains how {COMPANY} (&ldquo;we&rdquo;,
            &ldquo;us&rdquo;, or &ldquo;our&rdquo;) collects, uses, and shares information about you
            when you use our mobile application and related services (collectively, the
            &ldquo;Service&rdquo;).
          </p>
          <p className="mt-4">
            By using {APP_NAME}, you agree to the collection and use of information in accordance
            with this policy. If you do not agree with our policies, please do not use our Service.
          </p>
        </Section>

        <Section title="2. Information We Collect">
          <Subsection title="Information You Provide">
            <ul className="list-disc space-y-2 pl-5 text-white/70">
              <li>
                <strong className="text-white/90">Account Information:</strong> Email address,
                display name, and password when you register.
              </li>
              <li>
                <strong className="text-white/90">Memory Content:</strong> Text descriptions,
                photos, and audio recordings you voluntarily submit to create memories.
              </li>
              <li>
                <strong className="text-white/90">Profile Information:</strong> Optional profile
                details you choose to provide.
              </li>
              <li>
                <strong className="text-white/90">Payment Information:</strong> Billing details
                processed securely by our payment provider (Stripe). We do not store full card
                numbers.
              </li>
            </ul>
          </Subsection>
          <Subsection title="Information Collected Automatically">
            <ul className="list-disc space-y-2 pl-5 text-white/70">
              <li>
                <strong className="text-white/90">Device Information:</strong> Device type,
                operating system, and unique device identifiers.
              </li>
              <li>
                <strong className="text-white/90">Usage Data:</strong> Features you use, pages you
                visit, and time spent in the app.
              </li>
              <li>
                <strong className="text-white/90">Log Data:</strong> IP address, browser type,
                referring URLs, and error reports.
              </li>
              <li>
                <strong className="text-white/90">Analytics:</strong> Aggregated, anonymized data
                about how you interact with the Service.
              </li>
            </ul>
          </Subsection>
        </Section>

        <Section title="3. How We Use Your Information">
          <p>We use the information we collect to:</p>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-white/70">
            <li>Provide, maintain, and improve the {APP_NAME} Service</li>
            <li>Process your memories using AI to generate cinematic videos</li>
            <li>Authenticate your identity and manage your account</li>
            <li>Process subscription payments and send billing-related communications</li>
            <li>
              Send push notifications for render completions and memory reminders (with your
              consent)
            </li>
            <li>Analyze usage patterns to improve features and user experience</li>
            <li>Respond to your support requests and inquiries</li>
            <li>Comply with legal obligations</li>
            <li>Detect and prevent fraudulent activity or abuse</li>
          </ul>
        </Section>

        <Section title="4. AI Processing of Your Memories">
          <p>
            {APP_NAME} uses artificial intelligence to process your memory content, including text
            descriptions and photos, to generate cinematic video experiences. This processing is
            performed by our AI providers (including OpenAI and Replicate) under data processing
            agreements that prohibit the use of your content to train their models.
          </p>
          <p className="mt-4">
            Your memory content is processed solely to provide you with the Service and is not used
            for advertising profiling or sold to third parties.
          </p>
        </Section>

        <Section title="5. Sharing of Information">
          <p>We do not sell your personal data. We may share your information with:</p>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-white/70">
            <li>
              <strong className="text-white/90">Service Providers:</strong> Third-party vendors who
              assist us in operating the Service (cloud storage, payment processing, AI processing,
              analytics).
            </li>
            <li>
              <strong className="text-white/90">Legal Requirements:</strong> When required by law,
              court order, or governmental authority.
            </li>
            <li>
              <strong className="text-white/90">Business Transfers:</strong> In connection with a
              merger, acquisition, or sale of assets.
            </li>
            <li>
              <strong className="text-white/90">With Your Consent:</strong> For any other purpose
              with your explicit consent.
            </li>
          </ul>
        </Section>

        <Section title="6. Data Retention">
          <p>
            We retain your account information and memory content for as long as your account
            remains active. If you delete your account, we will delete your personal data within 30
            days, except where we are required to retain it for legal purposes.
          </p>
          <p className="mt-4">
            Rendered videos are stored for 90 days on the Free plan and 1 year on paid plans.
          </p>
        </Section>

        <Section title="7. Your Rights">
          <p>Depending on your location, you may have the following rights:</p>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-white/70">
            <li>
              <strong className="text-white/90">Access:</strong> Request a copy of the personal data
              we hold about you.
            </li>
            <li>
              <strong className="text-white/90">Correction:</strong> Request correction of
              inaccurate or incomplete data.
            </li>
            <li>
              <strong className="text-white/90">Deletion:</strong> Request deletion of your personal
              data (&ldquo;right to be forgotten&rdquo;).
            </li>
            <li>
              <strong className="text-white/90">Portability:</strong> Receive your data in a
              structured, machine-readable format.
            </li>
            <li>
              <strong className="text-white/90">Objection:</strong> Object to processing based on
              legitimate interests.
            </li>
            <li>
              <strong className="text-white/90">Restriction:</strong> Request restriction of
              processing in certain circumstances.
            </li>
          </ul>
          <p className="mt-4">
            To exercise these rights, please contact us at{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#C9A84C] hover:underline">
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </Section>

        <Section title="8. App Tracking Transparency (iOS)">
          <p>
            On iOS 14.5 and later, we request your permission before tracking your activity across
            other companies&apos; apps and websites. If you grant permission, this tracking is used
            to personalize your experience and measure advertising effectiveness. You can change
            this permission at any time in your iOS Settings &rarr; Privacy &amp; Security &rarr;
            Tracking.
          </p>
        </Section>

        <Section title="9. Push Notifications">
          <p>
            We may send push notifications to your device for render completion updates, memory
            capsule delivery, and app reminders. You can opt out of push notifications in your
            device settings at any time.
          </p>
        </Section>

        <Section title="10. Security">
          <p>
            We implement industry-standard security measures to protect your data, including
            encryption in transit (TLS) and at rest. However, no method of transmission over the
            Internet is 100% secure. We cannot guarantee absolute security but are committed to
            protecting your information.
          </p>
        </Section>

        <Section title="11. Children's Privacy">
          <p>
            {APP_NAME} is not directed to children under the age of 13. We do not knowingly collect
            personal information from children under 13. If you believe we have inadvertently
            collected such information, please contact us immediately at{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#C9A84C] hover:underline">
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </Section>

        <Section title="12. Changes to This Policy">
          <p>
            We may update this Privacy Policy from time to time. We will notify you of any changes
            by posting the new policy on this page and updating the &ldquo;Last updated&rdquo; date.
            For significant changes, we will provide additional notice via email or in-app
            notification.
          </p>
        </Section>

        <Section title="13. Contact Us">
          <p>
            If you have questions about this Privacy Policy or our data practices, please contact
            us:
          </p>
          <div className="mt-4 space-y-1 rounded-xl border border-white/[0.06] bg-white/[0.03] p-4 text-white/70">
            <p>
              <strong className="text-white/90">{COMPANY}</strong>
            </p>
            <p>
              Email:{' '}
              <a href={`mailto:${CONTACT_EMAIL}`} className="text-[#C9A84C] hover:underline">
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>
        </Section>
      </div>

      {/* Footer */}
      <div className="border-t border-white/5 py-8">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-4 px-6">
          <p className="text-sm text-white/30">
            © {new Date().getFullYear()} {COMPANY}. All rights reserved.
          </p>
          <div className="flex gap-6">
            <Link
              href="/privacy"
              className="text-sm text-[#C9A84C]/70 transition-colors hover:text-[#C9A84C]"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="text-sm text-white/40 transition-colors hover:text-white/70"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="mb-4 text-xl font-bold text-white">{title}</h2>
      <div className="space-y-2 leading-relaxed text-white/70">{children}</div>
    </section>
  )
}

function Subsection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <h3 className="mb-2 text-base font-semibold text-white/90">{title}</h3>
      {children}
    </div>
  )
}

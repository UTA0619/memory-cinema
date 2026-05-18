/* eslint-disable */
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy Policy – Memory Cinema',
  description:
    'Memory Cinema Privacy Policy – how we collect, use, and protect your personal information.',
}

export default function PrivacyPage() {
  return (
    <main className="prose prose-invert mx-auto max-w-3xl px-6 py-16">
      <h1>Privacy Policy</h1>
      <p>
        <strong>Last updated:</strong> May 18, 2026
      </p>

      <p>
        Memory Cinema (&quot;we,&quot; &quot;our,&quot; or &quot;us&quot;) is committed to
        protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and
        safeguard your information when you use our mobile application and website (collectively,
        the &quot;Service&quot;).
      </p>

      <h2>1. Information We Collect</h2>
      <h3>Information You Provide</h3>
      <ul>
        <li>Account registration details (name, email address)</li>
        <li>Photos, videos, and audio you upload to create memory films</li>
        <li>Voice narrations and captions</li>
        <li>Payment information (processed securely by Stripe)</li>
      </ul>

      <h3>Information We Collect Automatically</h3>
      <ul>
        <li>Device identifiers and operating system version</li>
        <li>App usage analytics and crash reports</li>
        <li>IP address and approximate location (country/region)</li>
        <li>Advertising identifier (IDFA/GAID) if you grant permission via the ATT prompt</li>
      </ul>

      <h2>2. How We Use Your Information</h2>
      <ul>
        <li>Render and deliver your memory films</li>
        <li>Personalize your experience and recommendations</li>
        <li>Send transactional and marketing communications (with your consent)</li>
        <li>Detect fraud and ensure platform security</li>
        <li>Improve the Service through aggregated analytics</li>
        <li>Comply with legal obligations</li>
      </ul>

      <h2>3. Sharing Your Information</h2>
      <p>We do not sell your personal data. We may share information with:</p>
      <ul>
        <li>
          <strong>Service providers</strong> – cloud infrastructure (Supabase, AWS), payment
          processing (Stripe), analytics (PostHog), and email delivery (Resend)
        </li>
        <li>
          <strong>Law enforcement</strong> – when required by applicable law or valid legal process
        </li>
        <li>
          <strong>Business transfers</strong> – in connection with a merger, acquisition, or sale of
          assets
        </li>
      </ul>

      <h2>4. Data Retention</h2>
      <p>
        We retain your account data and uploaded media for as long as your account is active. You
        may delete your account and all associated data at any time from the app settings. Render
        outputs are stored for 90 days on free plans and indefinitely on paid plans.
      </p>

      <h2>5. Your Rights</h2>
      <p>
        Depending on your jurisdiction (GDPR, CCPA, etc.) you may have the right to access, correct,
        delete, or export your personal data. Submit requests to{' '}
        <a href="mailto:privacy@memorycinema.app">privacy@memorycinema.app</a>.
      </p>

      <h2>6. Children&apos;s Privacy</h2>
      <p>
        The Service is not directed at children under 13. We do not knowingly collect personal
        information from children under 13. If you believe we have inadvertently collected such
        data, please contact us immediately.
      </p>

      <h2>7. Tracking &amp; Advertising</h2>
      <p>
        On iOS, we request permission to track via Apple&apos;s App Tracking Transparency (ATT)
        framework before accessing your advertising identifier. You may opt out at any time in iOS
        Settings &rarr; Privacy &amp; Security &rarr; Tracking.
      </p>

      <h2>8. Changes to This Policy</h2>
      <p>
        We may update this Privacy Policy from time to time. We will notify you of material changes
        via email or an in-app notice at least 30 days before they take effect.
      </p>

      <h2>9. Contact Us</h2>
      <p>
        Memory Cinema, Inc.
        <br />
        Email: <a href="mailto:privacy@memorycinema.app">privacy@memorycinema.app</a>
        <br />
        Website: <a href="https://memorycinema.app">https://memorycinema.app</a>
      </p>
    </main>
  )
}

/* eslint-disable */
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Terms of Service – Memory Cinema',
  description: 'Memory Cinema Terms of Service – the rules that govern your use of our platform.',
}

export default function TermsPage() {
  return (
    <main className="prose prose-invert mx-auto max-w-3xl px-6 py-16">
      <h1>Terms of Service</h1>
      <p>
        <strong>Last updated:</strong> May 18, 2026
      </p>

      <p>
        Please read these Terms of Service (&quot;Terms&quot;) carefully before using Memory Cinema
        (&quot;the Service&quot;) operated by Memory Cinema, Inc. (&quot;we,&quot; &quot;us,&quot;
        or &quot;our&quot;). By accessing or using the Service, you agree to be bound by these
        Terms.
      </p>

      <h2>1. Acceptance of Terms</h2>
      <p>
        By creating an account or using the Service in any way, you represent that you are at least
        13 years old, have read and understood these Terms, and agree to be bound by them. If you
        are under 18, you represent that your parent or guardian has reviewed and agreed to these
        Terms on your behalf.
      </p>

      <h2>2. Description of Service</h2>
      <p>
        Memory Cinema is an AI-powered platform that transforms your photos, videos, and audio
        recordings into cinematic memory films. The Service includes web and mobile applications,
        render infrastructure, and associated APIs.
      </p>

      <h2>3. User Accounts</h2>
      <ul>
        <li>
          You are responsible for maintaining the confidentiality of your account credentials.
        </li>
        <li>You are responsible for all activity that occurs under your account.</li>
        <li>You must notify us immediately of any unauthorized use of your account.</li>
        <li>We reserve the right to terminate accounts that violate these Terms.</li>
      </ul>

      <h2>4. User Content</h2>
      <h3>Your Ownership</h3>
      <p>
        You retain all ownership rights to the photos, videos, audio, and other content you upload
        (&quot;User Content&quot;). By uploading User Content, you grant us a limited, worldwide,
        non-exclusive, royalty-free license to process, store, and deliver your User Content solely
        to provide the Service.
      </p>
      <h3>Your Responsibilities</h3>
      <p>You represent and warrant that:</p>
      <ul>
        <li>You own or have the rights to upload all User Content.</li>
        <li>Your User Content does not violate any third-party rights.</li>
        <li>Your User Content does not contain illegal material.</li>
      </ul>

      <h2>5. Prohibited Uses</h2>
      <p>You may not use the Service to:</p>
      <ul>
        <li>Upload content that is illegal, harmful, threatening, or abusive</li>
        <li>Infringe any intellectual property rights</li>
        <li>Attempt to reverse-engineer, decompile, or extract our AI models</li>
        <li>Scrape, crawl, or data-mine the Service without permission</li>
        <li>Circumvent usage limits or access controls</li>
        <li>Use the Service for spam or unsolicited communications</li>
      </ul>

      <h2>6. Subscription and Billing</h2>
      <p>
        Certain features require a paid subscription. Subscriptions are billed in advance on a
        monthly or annual basis. All fees are non-refundable except as required by law or as
        described in our refund policy. We reserve the right to change pricing with 30 days&apos;
        notice.
      </p>

      <h2>7. Intellectual Property</h2>
      <p>
        The Service, including its design, AI models, software, and branding, is owned by Memory
        Cinema, Inc. and protected by copyright, trademark, and other intellectual property laws.
        You may not use our trademarks without prior written consent.
      </p>

      <h2>8. Disclaimer of Warranties</h2>
      <p>
        THE SERVICE IS PROVIDED &quot;AS IS&quot; WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR
        IMPLIED, INCLUDING WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND
        NON-INFRINGEMENT. WE DO NOT WARRANT THAT THE SERVICE WILL BE UNINTERRUPTED, ERROR-FREE, OR
        SECURE.
      </p>

      <h2>9. Limitation of Liability</h2>
      <p>
        TO THE MAXIMUM EXTENT PERMITTED BY LAW, MEMORY CINEMA, INC. SHALL NOT BE LIABLE FOR ANY
        INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES ARISING FROM YOUR USE OF
        OR INABILITY TO USE THE SERVICE.
      </p>

      <h2>10. Governing Law</h2>
      <p>
        These Terms are governed by the laws of the State of Delaware, USA, without regard to
        conflict-of-law principles. Any disputes shall be resolved in the courts of Delaware.
      </p>

      <h2>11. Changes to Terms</h2>
      <p>
        We may modify these Terms at any time. We will provide at least 30 days&apos; notice of
        material changes via email or in-app notification. Continued use of the Service after
        changes take effect constitutes acceptance of the revised Terms.
      </p>

      <h2>12. Contact Us</h2>
      <p>
        Memory Cinema, Inc.
        <br />
        Email: <a href="mailto:legal@memorycinema.app">legal@memorycinema.app</a>
        <br />
        Website: <a href="https://memorycinema.app">https://memorycinema.app</a>
      </p>
    </main>
  )
}

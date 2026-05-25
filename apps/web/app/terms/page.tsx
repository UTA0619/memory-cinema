import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Terms of Service — Memory Cinema',
  description: 'Terms of Service for Memory Cinema. Read our terms before using the app.',
}

const LAST_UPDATED = 'May 25, 2025'
const CONTACT_EMAIL = 'legal@memorycinema.app'
const APP_NAME = 'Memory Cinema'
const COMPANY = 'Memory Cinema Inc.'

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-[#0A0A0F] text-[#F5F0E8]">
      {/* Header */}
      <div className="border-b border-white/5">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-6">
          <Link href="/" className="text-lg font-semibold tracking-wide text-[#C9A84C]">
            {APP_NAME}
          </Link>
          <Link
            href="/privacy"
            className="text-sm text-white/40 transition-colors hover:text-white/70"
          >
            Privacy Policy →
          </Link>
        </div>
      </div>

      {/* Content */}
      <div className="mx-auto max-w-3xl px-6 py-16">
        <h1
          className="mb-3 text-4xl font-bold text-[#C9A84C]"
          style={{ fontFamily: 'Georgia, serif' }}
        >
          Terms of Service
        </h1>
        <p className="mb-12 text-sm text-white/40">Last updated: {LAST_UPDATED}</p>

        <Section title="1. Acceptance of Terms">
          <p>
            By downloading, installing, or using {APP_NAME} (&ldquo;the Service&rdquo;), you agree
            to be bound by these Terms of Service (&ldquo;Terms&rdquo;). If you do not agree to
            these Terms, do not use the Service. These Terms constitute a legally binding agreement
            between you and {COMPANY}
            (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;).
          </p>
        </Section>

        <Section title="2. Description of Service">
          <p>
            {APP_NAME} is an AI-powered platform that transforms your personal memories into
            cinematic video experiences, including movie trailers, documentaries, and emotional
            timelines. The Service includes our mobile applications, web application, and all
            related features and content.
          </p>
        </Section>

        <Section title="3. Eligibility">
          <p>
            You must be at least 13 years of age to use {APP_NAME}. By using the Service, you
            represent and warrant that you meet this requirement and that you have the legal
            capacity to enter into these Terms. If you are under 18, you represent that your parent
            or legal guardian has reviewed and agreed to these Terms.
          </p>
        </Section>

        <Section title="4. Account Registration">
          <p>To access most features of {APP_NAME}, you must create an account. You agree to:</p>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-white/70">
            <li>Provide accurate, current, and complete information during registration</li>
            <li>Maintain and update your account information</li>
            <li>Keep your password secure and confidential</li>
            <li>Notify us immediately of any unauthorized use of your account</li>
            <li>Accept responsibility for all activities that occur under your account</li>
          </ul>
        </Section>

        <Section title="5. Subscription Plans and Payments">
          <Subsection title="Free Plan">
            <p className="text-white/70">
              The Free plan provides limited access to {APP_NAME} features including a restricted
              number of renders per month, standard export quality, and Memory Cinema watermarked
              exports.
            </p>
          </Subsection>
          <Subsection title="Paid Plans">
            <p className="text-white/70">
              Paid subscription plans (Plus and Pro) provide additional features including unlimited
              renders, higher quality exports, watermark removal, and priority processing.
              Subscription fees are billed in advance on a monthly or annual basis.
            </p>
          </Subsection>
          <Subsection title="Billing">
            <ul className="list-disc space-y-2 pl-5 text-white/70">
              <li>
                Payments are processed by Stripe. By subscribing, you authorize recurring charges.
              </li>
              <li>Subscriptions auto-renew unless cancelled before the renewal date.</li>
              <li>We do not offer refunds for partial billing periods.</li>
              <li>We reserve the right to change pricing with 30 days notice.</li>
              <li>
                In-app purchases on mobile are subject to Apple App Store or Google Play Store
                terms.
              </li>
            </ul>
          </Subsection>
        </Section>

        <Section title="6. User Content">
          <Subsection title="Ownership">
            <p className="text-white/70">
              You retain full ownership of the memory content you submit to {APP_NAME} (photos,
              text, audio). You grant us a limited, non-exclusive license to process your content
              solely to provide the Service to you.
            </p>
          </Subsection>
          <Subsection title="License to Us">
            <p className="text-white/70">
              By submitting content, you grant {COMPANY} a worldwide, royalty-free license to host,
              store, process, and reproduce your content solely for the purpose of operating and
              improving the Service. We will not sell your content or use it for advertising.
            </p>
          </Subsection>
          <Subsection title="Content Standards">
            <p className="text-white/70">You agree not to submit content that:</p>
            <ul className="mt-2 list-disc space-y-2 pl-5 text-white/70">
              <li>Violates any applicable law or regulation</li>
              <li>Infringes the intellectual property rights of others</li>
              <li>Contains sexually explicit material, hate speech, or violent content</li>
              <li>Depicts or facilitates harm to minors</li>
              <li>Is defamatory, fraudulent, or deceptive</li>
              <li>Contains malware, viruses, or other harmful code</li>
            </ul>
          </Subsection>
        </Section>

        <Section title="7. AI-Generated Content">
          <p>
            Videos, narrations, and other content generated by our AI systems are derivative works
            based on your inputs. You own the AI-generated content created from your memories,
            subject to these Terms and the licenses of our AI model providers. We make no warranty
            that AI-generated content will be accurate, complete, or suitable for any particular
            purpose.
          </p>
        </Section>

        <Section title="8. Prohibited Uses">
          <p>You agree not to:</p>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-white/70">
            <li>Use the Service for any unlawful purpose or in violation of these Terms</li>
            <li>Attempt to reverse-engineer, decompile, or disassemble the Service</li>
            <li>Use automated scripts or bots to access the Service</li>
            <li>Circumvent any technical limitations or security measures</li>
            <li>Resell or sublicense access to the Service without our written consent</li>
            <li>
              Use the Service to generate content that impersonates real people without consent
            </li>
            <li>Overload or disrupt the infrastructure of the Service</li>
          </ul>
        </Section>

        <Section title="9. Intellectual Property">
          <p>
            {APP_NAME}, its logo, design, software, and all related intellectual property are owned
            by
            {COMPANY} and protected by copyright, trademark, and other laws. Nothing in these Terms
            grants you any right to use our trademarks, logos, or trade names without our prior
            written consent.
          </p>
        </Section>

        <Section title="10. Termination">
          <p>
            You may terminate your account at any time by contacting us or using the account
            deletion feature in the app. We may suspend or terminate your account if we believe you
            have violated these Terms, with or without notice.
          </p>
          <p className="mt-4">
            Upon termination, your right to use the Service ceases immediately. Your content will be
            deleted within 30 days of account termination.
          </p>
        </Section>

        <Section title="11. Disclaimer of Warranties">
          <p>
            THE SERVICE IS PROVIDED &ldquo;AS IS&rdquo; AND &ldquo;AS AVAILABLE&rdquo; WITHOUT
            WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED. TO THE FULLEST EXTENT PERMITTED BY LAW, WE
            DISCLAIM ALL WARRANTIES, INCLUDING IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A
            PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
          </p>
        </Section>

        <Section title="12. Limitation of Liability">
          <p>
            TO THE MAXIMUM EXTENT PERMITTED BY LAW, {COMPANY.toUpperCase()} SHALL NOT BE LIABLE FOR
            ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, INCLUDING LOSS OF
            DATA, REVENUE, OR PROFITS, ARISING FROM YOUR USE OF OR INABILITY TO USE THE SERVICE. OUR
            TOTAL LIABILITY SHALL NOT EXCEED THE AMOUNT YOU PAID US IN THE 12 MONTHS PRECEDING THE
            CLAIM.
          </p>
        </Section>

        <Section title="13. Governing Law">
          <p>
            These Terms are governed by the laws of the State of California, United States, without
            regard to conflict of law principles. Any dispute arising from these Terms shall be
            resolved in the courts of San Francisco County, California.
          </p>
        </Section>

        <Section title="14. Changes to Terms">
          <p>
            We reserve the right to modify these Terms at any time. We will provide notice of
            material changes via email or in-app notification at least 14 days before the changes
            take effect. Continued use of the Service after changes take effect constitutes
            acceptance of the new Terms.
          </p>
        </Section>

        <Section title="15. Contact">
          <p>For questions about these Terms, please contact:</p>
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
              className="text-sm text-white/40 transition-colors hover:text-white/70"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="text-sm text-[#C9A84C]/70 transition-colors hover:text-[#C9A84C]"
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

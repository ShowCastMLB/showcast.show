/**
 * LegalModal — tabbed modal for Terms of Service and Refund Policy.
 * Opened from the site footer. Content is written in ShowCast brand voice.
 */
import { useState } from 'react';
import { X } from 'lucide-react';

type Tab = 'tos' | 'refund';

export function LegalModal({ initialTab = 'tos', onClose }: { initialTab?: Tab; onClose: () => void }) {
  const [tab, setTab] = useState<Tab>(initialTab);

  const CONTACT = 'showcastmlbtheshow@gmail.com';

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="relative flex h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#06090f] shadow-2xl">

          {/* Diamond shimmer top edge */}
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-400/40 to-transparent" />

          <button
            onClick={onClose}
            className="absolute right-4 top-4 z-10 rounded-full p-1.5 text-white/30 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Tabs */}
          <div className="flex shrink-0 border-b border-white/[0.07] px-6 pt-6">
            {(['tos', 'refund'] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`mr-1 rounded-t-lg px-4 py-2.5 text-[11px] font-black uppercase tracking-[0.18em] transition-colors ${
                  tab === t
                    ? 'bg-white/[0.07] text-white'
                    : 'text-white/30 hover:text-white/60'
                }`}
              >
                {t === 'tos' ? 'Terms of Service' : 'Refund Policy'}
              </button>
            ))}
          </div>

          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto px-7 py-6 text-[13px] leading-relaxed text-white/55">
            {tab === 'tos' ? <TosContent contact={CONTACT} /> : <RefundContent contact={CONTACT} />}
          </div>

          <div className="shrink-0 border-t border-white/[0.06] px-7 py-4 text-center text-[11px] text-white/20">
            Questions? Reach us at{' '}
            <a href={`mailto:${CONTACT}`} className="text-sky-400 hover:underline">
              {CONTACT}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-7">
      <h3 className="mb-2 text-[11px] font-black uppercase tracking-[0.18em] text-white/40">{title}</h3>
      <div className="space-y-2 text-white/55">{children}</div>
    </div>
  );
}

function TosContent({ contact }: { contact: string }) {
  return (
    <div>
      <p className="mb-6 text-[11px] text-white/30">Last updated: July 2026</p>

      <Section title="1 · Acceptance">
        <p>
          By using ShowCast you agree to these Terms. If you don't agree, please don't use the site.
          We may update these terms from time to time — continued use after an update means you accept
          the revised version.
        </p>
      </Section>

      <Section title="2 · What ShowCast Is (and Isn't)">
        <p>
          ShowCast is an independent analysis tool for the MLB The Show virtual card market. We are{' '}
          <strong className="text-white/75">not affiliated with, endorsed by, or sponsored by</strong> Sony
          Interactive Entertainment, San Diego Studio, Major League Baseball, or any of their subsidiaries.
          "MLB The Show" is a registered trademark of Sony Interactive Entertainment LLC. All team names,
          logos, and player likenesses belong to their respective owners — we reference them for
          informational and educational purposes only.
        </p>
        <p>
          ShowCast is an entertainment and educational platform. Nothing here is financial advice.
        </p>
      </Section>

      <Section title="3 · No Guarantees — Read This">
        <p>
          We will never promise "guaranteed stubs," "risk-free flips," or any form of assured profit in the game.
          The virtual card market moves fast and can't be predicted with certainty. Our projections are
          data-driven estimates — they are <strong className="text-white/75">not guarantees of any in-game
          outcome</strong>. You assume full responsibility for any trades or purchases you make based on
          information from ShowCast.
        </p>
      </Section>

      <Section title="4 · Age Requirement">
        <p>
          You must be at least 13 years old to create an account. If you're under 18, you need a parent or
          guardian's permission — and they take responsibility for any purchases made on the account.
        </p>
      </Section>

      <Section title="5 · Your Account">
        <p>Keep your login credentials private. You're responsible for all activity on your account.
        If you think someone else has accessed it, contact us immediately at{' '}
        <a href={`mailto:${contact}`} className="text-sky-400 hover:underline">{contact}</a>.</p>
      </Section>

      <Section title="6 · Memberships & Billing">
        <p>
          Paid memberships (Gold Monthly, Diamond Season Pass) are billed as described at checkout.
          Monthly plans renew automatically until you cancel. By subscribing you authorize recurring charges.
          We'll give 30 days' notice before any price change. Partial-month refunds are not issued —
          see the Refund Policy tab for full details.
        </p>
      </Section>

      <Section title="7 · Acceptable Use">
        <p>You agree not to share account credentials, scrape or redistribute our data, attempt to
        bypass security, or use ShowCast for anything illegal or abusive. Violations may result in
        account termination without refund.</p>
      </Section>

      <Section title="8 · Copyright & DMCA">
        <p>
          All original ShowCast content — projection models, UI design, written analysis — is our intellectual
          property. If you believe any content on this site infringes your copyright, email us at{' '}
          <a href={`mailto:${contact}`} className="text-sky-400 hover:underline">{contact}</a> with a
          description of the material, its location on the site, and your contact information. We'll
          investigate promptly and remove or disable infringing content where appropriate.
        </p>
      </Section>

      <Section title="9 · Disclaimers & Liability">
        <p>
          ShowCast is provided "as is." We make no warranties about the accuracy of projections, uninterrupted
          uptime, or any specific result from using the service. To the fullest extent permitted by law,
          ShowCast is not liable for indirect, incidental, or consequential damages arising from your use
          of the platform.
        </p>
      </Section>

      <Section title="10 · Termination">
        <p>We may suspend or close your account at any time for violation of these terms or misuse of the platform.</p>
      </Section>
    </div>
  );
}

function RefundContent({ contact }: { contact: string }) {
  return (
    <div>
      <p className="mb-6 text-[11px] text-white/30">Last updated: July 2026</p>

      <Section title="The Short Version">
        <p>
          Because ShowCast delivers digital content immediately upon purchase, subscriptions are
          generally non-refundable. Here's exactly what that means.
        </p>
      </Section>

      <Section title="Monthly Subscriptions (Gold)">
        <p>
          When you cancel, your Gold access stays active until the end of your current billing period —
          you won't be charged again after that. We don't issue refunds for partial months or unused time
          remaining on a billing cycle.
        </p>
      </Section>

      <Section title="Season Pass (Diamond)">
        <p>
          The Diamond Season Pass is a one-time purchase for the full 2026 The Show season. It is
          non-refundable once processed, as access to the full projection grid is granted immediately.
        </p>
      </Section>

      <Section title="Offseason & Slower Periods">
        <p>
          ShowCast content is tied to MLB The Show roster updates and market activity. During the offseason
          or quieter stretches in the content cycle, update frequency may be lower. This doesn't qualify
          for a refund or account credit — if you don't want to keep your membership active during slow
          periods, cancel before your next renewal date.
        </p>
      </Section>

      <Section title="Tier Downgrades">
        <p>
          Downgrading from Diamond to Gold (or Gold to free) takes effect at the start of your next billing
          cycle. No refund is issued for the remaining time on your current tier.
        </p>
      </Section>

      <Section title="Exceptions We'll Actually Consider">
        <p>We'll review refund requests in three situations:</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>A confirmed technical outage on our end that prevented you from accessing the service for an extended period</li>
          <li>A duplicate charge (you were billed twice for the same subscription)</li>
          <li>An unauthorized charge you didn't make</li>
        </ul>
        <p className="mt-2">
          To request a review, email{' '}
          <a href={`mailto:${contact}`} className="text-sky-400 hover:underline">{contact}</a> within
          48 hours of the charge. Include your account email, the charge date, and a brief description.
          We'll respond within 5–7 business days.
        </p>
      </Section>

      <Section title="If a Refund Is Approved">
        <p>
          Approved refunds go back to your original payment method within 5–10 business days. Your account
          will be downgraded to the free tier upon issuance.
        </p>
      </Section>
    </div>
  );
}

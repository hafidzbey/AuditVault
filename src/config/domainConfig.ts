/**
 * AuditVault — Domain configuration
 *
 * Central, immutable branding & product-domain constants for the AuditVault
 * data room application. Imported once in `src/App.tsx` and reused across
 * UI copy so the product identity never drifts from this single source.
 */
export const domainConfig = {
  /** Product / brand name rendered in the top navigation & hero. */
  appName: 'AuditVault',

  /** One-line product promise shown in the hero & README. */
  tagline: 'Enterprise data room, financial audit analytics & AI PDF assistant',

  /** Unique reverse-DNS style domain identifier (routing / analytics scope). */
  domain: 'data-room-audit',

  /** Semantic accent color token consumed by the M3 design system. */
  accent: 'var(--m3-primary)',

  /** Domain feature flags surfaced in the UI & README capability matrix. */
  features: ['S3 data room', 'Approval flow', 'Audit analytics', 'AI PDF'],

  /** M3 radius variants: pill-less buttons (rounded-lg), cards (rounded-xl). */
  radius: {
    button: '0.5rem', // rounded-lg
    card: '0.75rem', // rounded-xl
  },
} as const;

export type DomainConfig = typeof domainConfig;

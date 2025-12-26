export const FAQ_KNOWLEDGE = {
  shipping:
    "We ship worldwide via standard mail (3-7 days to USA/EU). Free shipping over $50 USD. Tracking provided via email.",
  returns:
    "30-day return policy for unopened items. Full refund within 14 days of return receipt. Contact support for return label.",
  hours:
    "Customer support available Mon-Fri, 9AM-5PM EST. Emails answered within 24 hours on business days.",
  payment:
    "We accept all major credit cards via Stripe, PayPal, and Apple Pay. Secure checkout guaranteed.",
} as const;

export type FAQKnowledge = typeof FAQ_KNOWLEDGE;

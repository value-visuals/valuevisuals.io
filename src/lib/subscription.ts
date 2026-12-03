export const SUBSCRIPTION_INTERESTS = [
  { id: "technology", label: "Technology updates" },
  { id: "newsletter", label: "Newsletter" },
  { id: "financial_alerts", label: "Financial alerts" },
] as const;
export type SubscriptionInterest = typeof SUBSCRIPTION_INTERESTS[number]["id"];
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const DISCOUNT_TIERS = [
  { threshold: 2000, percent: 15 },
  { threshold: 1000, percent: 10 },
  { threshold: 500, percent: 5 },
];

export const Discount = {
  getPercentFor(subtotal) {
    const tier = DISCOUNT_TIERS.find((t) => subtotal >= t.threshold);
    return tier ? tier.percent : 0;
  },

  getNextTierMessage(subtotal) {
    const next = [...DISCOUNT_TIERS]
      .sort((a, b) => a.threshold - b.threshold)
      .find((t) => subtotal < t.threshold);
    if (!next) return null;
    const remaining = (next.threshold - subtotal).toFixed(2);
    return `Add ₹${remaining} more to unlock ${next.percent}% off`;
  },
};

/**
 * rewardsCalculator.js
 * Utility functions for computing per-card rewards breakdowns
 * and formatting currency values throughout CardMatch.
 */

const SPENDING_CATEGORIES = [
  'dining', 'groceries', 'gas', 'travel', 'shopping', 'subscriptions', 'other',
];

// ─── formatCurrency ───────────────────────────────────────────────────────────

/**
 * Format a number as a USD string with two decimal places.
 * Null, undefined, and NaN all safely return "$0.00".
 *
 * @param   {number|null|undefined} amount
 * @returns {string} e.g. "$1,234.56"
 */
export function formatCurrency(amount) {
  const num = Number(amount);
  if (amount == null || isNaN(num)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style:                 'currency',
    currency:              'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

// ─── calculateRewards ─────────────────────────────────────────────────────────

/**
 * Calculate the full rewards breakdown for a single card against a spending profile.
 *
 * Returns per-category detail plus totals and a net-value assessment. All dollar
 * amounts are rounded to 2 decimal places. Negative or missing spend values are
 * clamped to 0 so bad input doesn't corrupt the calculation.
 *
 * @param {object} spending - Monthly spend per category (keys: dining, groceries,
 *                            gas, travel, shopping, subscriptions, other)
 * @param {object} card     - A card object from cards.json
 * @returns {{
 *   breakdown:           object,  // per-category detail
 *   totalMonthlyRewards: number,
 *   totalAnnualRewards:  number,
 *   netAnnualValue:      number,  // totalAnnualRewards minus annualFee
 *   isWorthIt:           boolean  // true if netAnnualValue > 0
 * }}
 */
export function calculateRewards(spending = {}, card) {
  // Guard: return a zero-state object if the card or its reward rates are absent
  if (!card || !card.rewardRates) {
    return {
      breakdown:           {},
      totalMonthlyRewards: 0,
      totalAnnualRewards:  0,
      netAnnualValue:      card != null ? -(card.annualFee ?? 0) : 0,
      isWorthIt:           false,
    };
  }

  let totalMonthlyRewards = 0;
  const breakdown = {};

  for (const category of SPENDING_CATEGORIES) {
    const monthlySpend   = Math.max(0, spending[category] ?? 0); // clamp negatives
    const rewardRate     = card.rewardRates[category] ?? 0;
    const monthlyRewards = monthlySpend * (rewardRate / 100);
    const annualRewards  = monthlyRewards * 12;

    breakdown[category] = {
      monthlySpend,
      rewardRate,
      monthlyRewards: Math.round(monthlyRewards * 100) / 100,
      annualRewards:  Math.round(annualRewards  * 100) / 100,
    };

    totalMonthlyRewards += monthlyRewards;
  }

  const totalAnnualRewards = totalMonthlyRewards * 12;
  const netAnnualValue     = totalAnnualRewards - (card.annualFee ?? 0);

  return {
    breakdown,
    totalMonthlyRewards: Math.round(totalMonthlyRewards * 100) / 100,
    totalAnnualRewards:  Math.round(totalAnnualRewards  * 100) / 100,
    netAnnualValue:      Math.round(netAnnualValue      * 100) / 100,
    isWorthIt:           netAnnualValue > 0,
  };
}

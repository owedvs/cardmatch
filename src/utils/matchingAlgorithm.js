/**
 * matchingAlgorithm.js
 * Scores and ranks credit cards against a user's quiz answers.
 * Scoring is out of 100 across six weighted criteria.
 */

const SPENDING_CATEGORIES = [
  'dining', 'groceries', 'gas', 'travel', 'shopping', 'subscriptions', 'other',
];

// Ordinal mapping: used to compare user credit score against card requirements.
// "unknown" is treated optimistically as excellent for eligibility purposes.
const CREDIT_LEVEL = { poor: 0, fair: 1, good: 2, excellent: 3, unknown: 3 };

// ─── Helpers ──────────────────────────────────────────────────────────────────

function isEligible(userScore, cardRequirement) {
  const user     = CREDIT_LEVEL[userScore]      ?? 3;
  const required = CREDIT_LEVEL[cardRequirement] ?? 0;
  return user >= required;
}

// Returns how comfortably the user clears the card's credit bar,
// not merely whether they clear it.
function getApprovalOdds(userScore, cardRequirement) {
  if (userScore === 'unknown') return 'medium'; // real score is unknown
  const diff = (CREDIT_LEVEL[userScore] ?? 3) - (CREDIT_LEVEL[cardRequirement] ?? 0);
  if (diff >= 2) return 'high';
  if (diff >= 1) return 'medium';
  return 'low'; // meets the requirement exactly — approved but competitive
}

// Annual rewards = Σ (monthly spend × reward rate%) × 12 across all categories
function calcAnnualRewards(spending, card) {
  return SPENDING_CATEGORIES.reduce((total, cat) => {
    const monthly = Math.max(0, spending[cat] ?? 0);
    const rate    = card.rewardRates?.[cat] ?? 0;
    return total + monthly * (rate / 100) * 12;
  }, 0);
}

// ─── Scoring Criteria ─────────────────────────────────────────────────────────

// Step 2 — Goal Alignment (max 30 pts)
// Each matching goal contributes 15 pts. "apr" goal is special: it looks for
// introAPR rather than a bestFor tag, since any intro APR satisfies the goal.
function scoreGoalAlignment(goals, card) {
  let points = 0;
  for (const goal of goals) {
    if (goal === 'apr') {
      if (card.introAPR !== null) points += 15;
    } else if (card.bestFor.includes(goal)) {
      points += 15;
    }
  }
  return Math.min(points, 30);
}

// Step 3 — Rewards Value (max 30 pts)
// Normalised against the highest-earning eligible card so the relative
// spread of rewards is reflected, not an absolute dollar threshold.
function scoreRewardsValue(annualRewards, maxRewards) {
  if (maxRewards <= 0) return 0;
  return Math.round((annualRewards / maxRewards) * 30);
}

// Step 4 — Annual Fee vs Value (max 20 pts)
// Three tiers: positive net value (scaled), no-fee break-even (flat 10),
// fee card that doesn't pay for itself (0–5 based on coverage ratio).
function scoreFeeVsValue(annualRewards, card, maxPositiveNetValue) {
  const net = annualRewards - card.annualFee;

  if (net > 0) {
    if (maxPositiveNetValue <= 0) return 20;
    return Math.round((net / maxPositiveNetValue) * 20);
  }
  if (card.annualFee === 0) return 10; // free card; no risk even if rewards are low

  // Fee card whose rewards don't cover cost — partial credit proportional to coverage
  if (annualRewards > 0) {
    return Math.round(Math.min(annualRewards / card.annualFee, 1) * 5);
  }
  return 0;
}

// Step 5 — Signup Bonus Achievability (max 10 pts)
// Cards with no spend requirement (e.g. Discover first-year match) score 10 automatically.
function scoreSignupBonus(spending, card) {
  if (card.signupBonusSpend === 0) return 10;

  const threeMonthTotal = SPENDING_CATEGORIES.reduce(
    (sum, cat) => sum + Math.max(0, spending[cat] ?? 0),
    0
  ) * 3;

  const required = card.signupBonusSpend;
  if (threeMonthTotal >= required)         return 10;
  if (threeMonthTotal >= required * 0.75)  return 7;
  if (threeMonthTotal >= required * 0.50)  return 4;
  return 1;
}

// Step 6 — Upcoming Purchase Bonus (max 10 pts)
// No upcoming purchase is neutral (+5). A large planned purchase rewards cards
// with intro APR (+10) and penalises those without it (+0).
function scoreUpcomingPurchase(upcomingPurchase, card) {
  if (upcomingPurchase == null) return 5;
  return card.introAPR !== null ? 10 : 0;
}

// ─── Why It Fits You ──────────────────────────────────────────────────────────

// Generates 2–3 short, personalised strings that explain why this card scored
// well for this specific user — avoids generic copy where possible.
function generateWhyItFitsYou(quizAnswers, card, annualRewards) {
  const { spending = {}, goals = [], balanceHabit } = quizAnswers;
  const netValue      = Math.round(annualRewards - card.annualFee);
  const roundedRewards = Math.round(annualRewards);
  const reasons = [];

  // 1. The category where this card earns the most for THIS user's spending
  let topAnnual = 0;
  let topCat    = null;
  for (const cat of SPENDING_CATEGORIES) {
    const monthly = spending[cat] ?? 0;
    const rate    = card.rewardRates?.[cat] ?? 0;
    const annual  = monthly * (rate / 100) * 12;
    if (annual > topAnnual) { topAnnual = annual; topCat = { cat, rate, monthly }; }
  }
  if (topCat && topAnnual > 0) {
    reasons.push(
      `${topCat.rate}% back on ${topCat.cat} — your top spend at $${topCat.monthly}/mo earns ~$${Math.round(topAnnual)}/yr`
    );
  }

  // 2. Goal-specific insight (one reason per matching goal, up to the 3-reason cap)
  for (const goal of goals) {
    if (reasons.length >= 3) break;
    switch (goal) {
      case 'apr':
        if (card.introAPR) {
          reasons.push(`${card.introAPR} — finance a big purchase or pay down debt interest-free`);
        }
        break;
      case 'travel':
        if (card.bestFor.includes('travel')) {
          reasons.push(
            card.foreignTransactionFee === false
              ? `Travel rewards + no foreign transaction fees — built for spending abroad`
              : `${card.rewardRates.travel}x points on travel bookings matches your travel goal`
          );
        }
        break;
      case 'cashback':
        if (card.bestFor.includes('cashback')) {
          reasons.push(`Cash back optimised — estimated $${roundedRewards}/yr from your spending pattern`);
        }
        break;
      case 'credit_building':
        if (card.bestFor.includes('credit_building')) {
          reasons.push(`Reports to all three major credit bureaus monthly — essential for rebuilding credit`);
        }
        break;
      case 'low_fee':
        if (card.annualFee === 0) {
          reasons.push(`No annual fee — every cent of rewards is pure profit`);
        }
        break;
      case 'business':
        if (card.bestFor.includes('business')) {
          reasons.push(`Business perks: free employee cards and bonus categories for common business expenses`);
        }
        break;
    }
  }

  // 3. Balance habit alignment with intro APR
  if (reasons.length < 3 && (balanceHabit === 'always' || balanceHabit === 'sometimes') && card.introAPR) {
    reasons.push(`Intro APR (${card.introAPR}) suits your habit of occasionally carrying a balance`);
  }

  // 4. Net value summary — anchored to this user's actual spending numbers
  if (reasons.length < 3) {
    if (netValue > 0) {
      reasons.push(`~$${netValue}/yr net value after the $${card.annualFee} annual fee based on your spending`);
    } else if (card.annualFee === 0 && roundedRewards > 0) {
      reasons.push(`No annual fee means ~$${roundedRewards}/yr in rewards with nothing to offset`);
    }
  }

  // 5. Sign-up bonus callout (only worth mentioning if it's substantial)
  if (reasons.length < 3 && card.signupBonusValue >= 150) {
    reasons.push(`$${card.signupBonusValue} welcome bonus significantly boosts first-year returns`);
  }

  // Fallbacks — guarantee at least 2 reasons regardless of spending/goal pattern
  if (reasons.length < 2) {
    reasons.push(
      card.annualFee === 0
        ? `No annual fee makes this a risk-free card to keep in your wallet`
        : `$${card.annualFee}/yr fee paired with ${card.issuer}'s rewards ecosystem`
    );
  }
  if (reasons.length < 2) {
    reasons.push(`Issued by ${card.issuer} — widely accepted with a strong track record`);
  }

  return reasons.slice(0, 3);
}

// ─── Main Export ──────────────────────────────────────────────────────────────

/**
 * Score and rank credit cards against a user's quiz answers.
 *
 * @param {object} quizAnswers - User answers from the CardMatch quiz
 * @param {Array}  cards       - Full card array from cards.json
 * @returns {Array} Top 10 eligible cards sorted by matchScore descending,
 *                  each enriched with matchScore, estimatedAnnualRewards,
 *                  netAnnualValue, whyItFitsYou, and approvalOdds.
 */
export function getCardMatches(quizAnswers, cards) {
  const {
    creditScore      = 'unknown',
    spending         = {},
    goals            = [],
    upcomingPurchase = null,
  } = quizAnswers;

  // Step 1: Eligibility filter — exclude cards the user cannot qualify for
  const eligible = cards.filter(card => isEligible(creditScore, card.creditScoreRequired));
  if (eligible.length === 0) return [];

  // Pre-compute annual rewards for every eligible card (used in steps 3 and 4)
  const rewardsMap = new Map(
    eligible.map(card => [card.id, calcAnnualRewards(spending, card)])
  );

  // Normalisation anchors needed before scoring begins
  const maxRewards = Math.max(...rewardsMap.values(), 0);
  const maxPositiveNetValue = Math.max(
    ...eligible.map(card => rewardsMap.get(card.id) - card.annualFee).filter(v => v > 0),
    0
  );

  const scored = eligible.map(card => {
    const annualRewards = rewardsMap.get(card.id);

    const goalScore     = scoreGoalAlignment(goals, card);                           // max 30
    const rewardsScore  = scoreRewardsValue(annualRewards, maxRewards);              // max 30
    const feeScore      = scoreFeeVsValue(annualRewards, card, maxPositiveNetValue); // max 20
    const bonusScore    = scoreSignupBonus(spending, card);                          // max 10
    const purchaseScore = scoreUpcomingPurchase(upcomingPurchase, card);             // max 10

    const matchScore    = Math.min(100, goalScore + rewardsScore + feeScore + bonusScore + purchaseScore);
    const netAnnualValue = annualRewards - card.annualFee;

    return {
      ...card,
      matchScore:             Math.round(matchScore),
      estimatedAnnualRewards: Math.round(annualRewards * 100) / 100,
      netAnnualValue:         Math.round(netAnnualValue * 100) / 100,
      whyItFitsYou:           generateWhyItFitsYou(quizAnswers, card, annualRewards),
      approvalOdds:           getApprovalOdds(creditScore, card.creditScoreRequired),
    };
  });

  return scored
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 10);
}

export default getCardMatches;

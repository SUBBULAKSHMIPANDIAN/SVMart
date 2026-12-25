const evidenceLibrary = [
    {
        id: 'KB-01',
        title: 'Promotional language and repetition',
        text: 'Repeated superlatives, imperative purchase language, and duplicated phrasing can indicate coordinated or templated content. Language alone is weak evidence and should be combined with account signals.',
        keys: ['perfect', 'best', 'must buy', 'amazing', 'excellent', 'incredible', 'repeat', 'duplicated', '!!!']
    },
    {
        id: 'KB-02',
        title: 'Reviewer history and purchase provenance',
        text: 'A new account or missing verified-purchase status raises uncertainty. These signals should lower confidence rather than determine a label on their own.',
        keys: ['account', 'new', 'verified', 'purchase', 'buyer', 'history', 'unverified']
    },
    {
        id: 'KB-03',
        title: 'Posting cadence and review bursts',
        text: 'A high number of reviews from one account within a short time window can be a burst indicator. A burst is a coordination cue, not proof of fraud.',
        keys: ['burst', 'reviews', 'posted', 'day', 'cadence', 'activity', 'volume']
    },
    {
        id: 'KB-04',
        title: 'Rating and narrative consistency',
        text: 'A rating that strongly conflicts with the review narrative deserves a second look. Sarcasm, mixed experiences, and product variation can create legitimate mismatches.',
        keys: ['rating', 'stars', 'negative', 'positive', 'failed', 'broken', 'recommend']
    }
];

const positiveWords = ['great', 'excellent', 'perfect', 'love', 'amazing', 'good', 'works', 'recommend', 'best', 'smooth', 'quality'];
const negativeWords = ['bad', 'broken', 'failed', 'poor', 'stopped', 'refund', 'waste', 'not recommend', 'disappointed', 'issue', 'problem'];
const hypeWords = ['perfect', 'best ever', 'must buy', 'amazing', 'incredible', 'unbelievable', 'life changing', 'five stars'];

function countMatches(text, terms) {
    return terms.reduce((count, term) => count + (text.includes(term) ? 1 : 0), 0);
}

function retrieveEvidence(query) {
    const normalized = query.toLowerCase();
    return evidenceLibrary
        .map(item => ({ ...item, matchCount: countMatches(normalized, item.keys) }))
        .filter(item => item.matchCount > 0)
        .sort((a, b) => b.matchCount - a.matchCount)
        .slice(0, 3)
        .map(({ id, title, text, matchCount }) => ({ id, title, text, relevance: Math.min(98, 54 + matchCount * 11) }));
}

function analyzeReview(input) {
    const reviewText = String(input.reviewText || '').trim();
    const normalized = reviewText.toLowerCase();
    const rating = Number(input.rating || 3);
    const accountAgeDays = Math.max(0, Number(input.accountAgeDays || 0));
    const reviewsLast24h = Math.max(0, Number(input.reviewsLast24h || 0));
    const verifiedPurchase = Boolean(input.verifiedPurchase);
    const words = normalized.match(/[a-z0-9']+/g) || [];
    const repeatedRun = /\b([a-z]{3,})(?:\s+\1\b)+/i.test(normalized);
    const upperLetters = (reviewText.match(/[A-Z]/g) || []).length;
    const letters = (reviewText.match(/[A-Za-z]/g) || []).length || 1;
    const exclamations = (reviewText.match(/!/g) || []).length;
    const hypeCount = countMatches(normalized, hypeWords);
    const positiveCount = countMatches(normalized, positiveWords);
    const negativeCount = countMatches(normalized, negativeWords);

    const languageRisk = Math.min(100,
        (words.length < 8 ? 26 : words.length < 16 ? 12 : 0)
        + Math.min(32, hypeCount * 11)
        + (repeatedRun ? 25 : 0)
        + (upperLetters / letters > 0.28 ? 15 : 0)
        + (exclamations >= 3 ? 14 : exclamations === 2 ? 6 : 0));
    const reviewerRisk = Math.min(100,
        (verifiedPurchase ? 5 : 45)
        + (accountAgeDays < 7 ? 35 : accountAgeDays < 30 ? 22 : accountAgeDays < 90 ? 10 : 0));
    const temporalRisk = reviewsLast24h >= 15 ? 92 : reviewsLast24h >= 10 ? 76 : reviewsLast24h >= 5 ? 52 : reviewsLast24h >= 3 ? 29 : 8;
    const mismatch = (rating >= 4 && negativeCount >= positiveCount + 2) || (rating <= 2 && positiveCount >= negativeCount + 2);
    const ratingRisk = mismatch ? 82 : positiveCount > 0 && negativeCount > 0 ? 16 : 8;
    const riskScore = Math.round(languageRisk * 0.35 + reviewerRisk * 0.25 + temporalRisk * 0.20 + ratingRisk * 0.20);
    const trustScore = 100 - riskScore;
    const level = trustScore >= 72 ? 'High trust' : trustScore >= 45 ? 'Review needed' : 'Low trust';
    const query = `${reviewText} ${verifiedPurchase ? 'verified purchase' : 'unverified purchase'} account ${accountAgeDays} days reviews posted ${reviewsLast24h} in one day rating ${rating} stars`;
    const evidence = retrieveEvidence(query);
    const summaryBase = level === 'High trust'
        ? 'The available signals are broadly consistent with an authentic customer review.'
        : level === 'Review needed'
            ? 'Some signals warrant a closer look. Review the evidence and original context before taking action.'
            : 'Several independent signals point to elevated risk. This result is a screening cue, not a final fraud determination.';
    const retrievalContext = evidence[0]
        ? ` Retrieved note “${evidence[0].title}” is included as context, not as proof.`
        : ' No local evidence note matched this review.';
    const factors = [
        { id: 'language', name: 'Language pattern', weight: 35, risk: Math.round(languageRisk), note: repeatedRun ? 'Repeated phrase pattern detected in the text.' : hypeCount ? `${hypeCount} promotional phrase signal${hypeCount === 1 ? '' : 's'} found.` : 'No strong repetition or promotional language pattern found.' },
        { id: 'reviewer', name: 'Reviewer integrity', weight: 25, risk: Math.round(reviewerRisk), note: !verifiedPurchase ? 'Purchase is not verified; reviewer history is also considered.' : accountAgeDays < 30 ? 'Purchase is verified, but the account is relatively new.' : 'Verified purchase and established account reduce this risk.' },
        { id: 'temporal', name: 'Posting cadence', weight: 20, risk: Math.round(temporalRisk), note: `${reviewsLast24h} reviews attributed to this account in the last 24 hours.` },
        { id: 'alignment', name: 'Rating alignment', weight: 20, risk: Math.round(ratingRisk), note: mismatch ? 'Star rating conflicts with the sentiment expressed in the text.' : 'Rating and review wording show no strong conflict.' }
    ];

    return {
        riskScore,
        trustScore,
        level,
        factors,
        evidence,
        summary: `${summaryBase}${retrievalContext}`,
        method: 'Explainable baseline · lexical retrieval + template synthesis',
        analyzedAt: new Date().toISOString()
    };
}

module.exports = { analyzeReview };

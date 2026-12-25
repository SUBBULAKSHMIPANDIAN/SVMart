const mongoose = require('mongoose');
const Review = require('../models/Review');
const Product = require('../models/Product');
const AIReviewSummary = require('../models/AIReviewSummary');
const axios = require('axios');

// In-Memory Storage Fallback when MongoDB is disconnected
const memoryReviews = [
    {
        _id: 'mem_rev_1',
        productId: 1,
        userId: 'user_seed_1',
        userName: 'Arun Kumar',
        userEmail: 'arun@example.com',
        rating: 5,
        title: 'Excellent switch quality',
        comment: 'Very smooth click and durable plastic build quality. Easy to install on standard modular switchboard.',
        images: ['/Images_SVH/1 Way Switch.jpg'],
        verifiedPurchase: true,
        helpfulCount: 18,
        helpfulVotes: ['user_seed_2', 'user_seed_3'],
        createdAt: new Date()
    },
    {
        _id: 'mem_rev_2',
        productId: 1,
        userId: 'user_seed_2',
        userName: 'Priya Sharma',
        userEmail: 'priya@example.com',
        rating: 5,
        title: 'Great value for money',
        comment: 'Installed 10 of these in my new house. Good brightness indicator and flame-retardant material.',
        images: [],
        verifiedPurchase: true,
        helpfulCount: 12,
        helpfulVotes: ['user_seed_1'],
        createdAt: new Date()
    },
    {
        _id: 'mem_rev_3',
        productId: 1,
        userId: 'user_seed_3',
        userName: 'Ramesh V.',
        userEmail: 'ramesh@example.com',
        rating: 4,
        title: 'Good performance, packaging had minor dent',
        comment: 'The switch functions perfectly and easy to wire. Packaging box was slightly compressed during shipping, but item was undamaged.',
        images: [],
        verifiedPurchase: true,
        helpfulCount: 7,
        helpfulVotes: [],
        createdAt: new Date()
    },
    {
        _id: 'mem_rev_4',
        productId: 5,
        userId: 'user_seed_4',
        userName: 'Karthik Raja',
        userEmail: 'karthik@example.com',
        rating: 5,
        title: 'Silent and smooth speed control',
        comment: 'No humming noise on any step setting! Highly energy efficient fan regulator.',
        images: ['/Images_SVH/2 Step Fan Regulator.jpg'],
        verifiedPurchase: true,
        helpfulCount: 24,
        helpfulVotes: ['user_seed_1'],
        createdAt: new Date()
    },
    {
        _id: 'mem_rev_5',
        productId: 201,
        userId: 'user_seed_5',
        userName: 'Vikram Mehta',
        userEmail: 'vikram@example.com',
        rating: 5,
        title: 'Unbelievable A17 Pro performance & lightweight titanium',
        comment: 'Upgraded from 12 Pro. The Grade 5 titanium body feels noticeably lighter in hand. Camera portraits and 5x zoom are crisp.',
        images: ['https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&auto=format&fit=crop&q=80'],
        verifiedPurchase: true,
        helpfulCount: 35,
        helpfulVotes: ['user_seed_1', 'user_seed_2'],
        createdAt: new Date()
    },
    {
        _id: 'mem_rev_6',
        productId: 201,
        userId: 'user_seed_6',
        userName: 'Ananya Roy',
        userEmail: 'ananya@example.com',
        rating: 4,
        title: 'Superb camera, battery lasts full day',
        comment: 'Action button is super useful for quick camera access. Gets slightly warm during 4K video recording, but battery life easily lasts all day.',
        images: [],
        verifiedPurchase: true,
        helpfulCount: 14,
        helpfulVotes: ['user_seed_3'],
        createdAt: new Date()
    },
    {
        _id: 'mem_rev_7',
        productId: 202,
        userId: 'user_seed_7',
        userName: 'Siddharth Nair',
        userEmail: 'siddharth@example.com',
        rating: 5,
        title: 'Best Noise Cancellation in the market',
        comment: 'Used on long flights. Cuts out airplane cabin noise completely. Extremely light and comfortable pads for 8+ hours listening.',
        images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'],
        verifiedPurchase: true,
        helpfulCount: 42,
        helpfulVotes: ['user_seed_5'],
        createdAt: new Date()
    },
    {
        _id: 'mem_rev_8',
        productId: 208,
        userId: 'user_seed_8',
        userName: 'Deepa Krishnan',
        userEmail: 'deepa@example.com',
        rating: 5,
        title: 'Crispy fries with zero oil guilt!',
        comment: 'Made french fries, chicken wings, and roasted vegetables. 5.5L capacity easily fits dinner for a family of 4.',
        images: ['https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=600&auto=format&fit=crop&q=80'],
        verifiedPurchase: true,
        helpfulCount: 29,
        helpfulVotes: ['user_seed_6'],
        createdAt: new Date()
    }
];

const memorySummaries = {};

function isMongoConnected() {
    return mongoose.connection && mongoose.connection.readyState === 1;
}

// Tool 1: getVerifiedReviews
async function getVerifiedReviews(productId) {
    if (isMongoConnected()) {
        try {
            return await Review.find({ productId, verifiedPurchase: true }).sort({ createdAt: -1 }).lean();
        } catch (e) {
            console.warn('Mongo query failed, using in-memory reviews fallback');
        }
    }
    return memoryReviews.filter(r => r.productId === Number(productId) && r.verifiedPurchase);
}

// Tool 2: getReviewStatistics
async function getReviewStatistics(productId) {
    const reviews = await getVerifiedReviews(productId);
    const totalCount = reviews.length;
    
    if (totalCount === 0) {
        return {
            totalCount: 0,
            averageRating: 0,
            distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
        };
    }

    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let sum = 0;

    reviews.forEach(r => {
        const star = Math.min(5, Math.max(1, Math.round(r.rating)));
        distribution[star] = (distribution[star] || 0) + 1;
        sum += r.rating;
    });

    const averageRating = Number((sum / totalCount).toFixed(1));

    return {
        totalCount,
        averageRating,
        distribution
    };
}

// Tool 3: analyzeReviewThemes
function analyzeReviewThemes(reviews) {
    if (!reviews || reviews.length === 0) {
        return { positiveThemes: [], negativeThemes: [], commonThemes: [] };
    }

    const positiveKeywords = {
        'quality': 'Good build quality and material',
        'easy': 'Easy to install & operate',
        'value': 'Excellent value for money',
        'bright': 'Great brightness & illumination',
        'durable': 'Durable and long lasting',
        'fast': 'Fast performance / quick heating',
        'quiet': 'Smooth & silent operation',
        'design': 'Sleek and attractive design'
    };

    const negativeKeywords = {
        'packaging': 'Some reports of packaging damage during transit',
        'damage': 'Occasional physical damage on arrival',
        'noise': 'A few customers noted slight noise during high speed',
        'fit': 'Installation fitment requires extra care',
        'wire': 'Wire length could be longer',
        'plastic': 'Plastic finish could feel more premium'
    };

    const posCounts = {};
    const negCounts = {};

    reviews.forEach(r => {
        const text = (r.comment + ' ' + (r.title || '')).toLowerCase();
        
        Object.entries(positiveKeywords).forEach(([kw, theme]) => {
            if (text.includes(kw)) {
                posCounts[theme] = (posCounts[theme] || 0) + 1;
            }
        });

        Object.entries(negativeKeywords).forEach(([kw, theme]) => {
            if (text.includes(kw)) {
                negCounts[theme] = (negCounts[theme] || 0) + 1;
            }
        });
    });

    const sortedPos = Object.entries(posCounts).sort((a, b) => b[1] - a[1]).map(e => e[0]);
    const sortedNeg = Object.entries(negCounts).sort((a, b) => b[1] - a[1]).map(e => e[0]);

    // Fallbacks if text didn't trigger keyword matches
    if (sortedPos.length === 0) {
        const avg = reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length;
        if (avg >= 4.0) sortedPos.push('Reliable performance and good user satisfaction');
        else if (avg >= 3.0) sortedPos.push('Fulfills basic functionality as expected');
    }

    if (sortedNeg.length === 0 && reviews.some(r => r.rating <= 3)) {
        sortedNeg.push('Minor variance in individual customer preferences');
    }

    return {
        positiveThemes: sortedPos.slice(0, 4),
        negativeThemes: sortedNeg.slice(0, 3),
        commonThemes: [...sortedPos.slice(0, 2), ...sortedNeg.slice(0, 2)]
    };
}

// Tool 4: generateReviewSummary
async function generateReviewSummary(productId) {
    let product = null;
    if (isMongoConnected()) {
        try {
            product = await Product.findOne({ id: productId });
        } catch (e) {}
    }
    const reviews = await getVerifiedReviews(productId);
    const stats = await getReviewStatistics(productId);

    if (stats.totalCount === 0) {
        return {
            productId,
            reviewCount: 0,
            averageRating: 0,
            ratingDistribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
            overallSentiment: 'No Verified Reviews Yet',
            positivePoints: ['No customer feedback available yet'],
            negativePoints: [],
            commonThemes: [],
            customerTakeaway: 'This product has not received any verified customer reviews yet. Be the first verified customer to share your experience!',
            confidence: 'None',
            transparencyNote: 'No reviews exist in database.',
            modelVersion: 'SmartReview-Agent-v1.0',
            generatedAt: new Date()
        };
    }

    const themes = analyzeReviewThemes(reviews);
    
    // Overall Sentiment Determination
    let overallSentiment = 'Mostly Positive';
    if (stats.averageRating >= 4.5) overallSentiment = 'Overwhelmingly Positive';
    else if (stats.averageRating >= 3.8) overallSentiment = 'Mostly Positive';
    else if (stats.averageRating >= 3.0) overallSentiment = 'Mixed Customer Opinions';
    else overallSentiment = 'Needs Improvement';

    // Rule 8: Low review count threshold check (< 10 reviews)
    let confidence = 'High';
    let transparencyNote = '';

    if (stats.totalCount < 10) {
        confidence = 'Preliminary (Low Count)';
        transparencyNote = `Only ${stats.totalCount} verified customer review${stats.totalCount > 1 ? 's are' : ' is'} currently available. This summary may not represent the experience of all future buyers.`;
    } else {
        transparencyNote = `Based on analysis of ${stats.totalCount.toLocaleString()} verified customer purchases.`;
    }

    // Customer Takeaway Synthesis (Honesty Rules 1-10)
    let takeaway = '';
    const topPos = themes.positiveThemes[0] || 'good overall quality';
    const topNeg = themes.negativeThemes[0] ? ` Some customers noted: ${themes.negativeThemes[0].toLowerCase()}.` : '';

    if (stats.averageRating >= 4.0) {
        takeaway = `Most verified buyers are satisfied with this product, particularly highlighting its ${topPos.toLowerCase()}.${topNeg} Highly recommended for buyers prioritizing reliable everyday performance.`;
    } else if (stats.averageRating >= 3.0) {
        takeaway = `Verified customers report mixed experiences with this item. While many appreciate its ${topPos.toLowerCase()},${topNeg} Prospective buyers should evaluate these points before making a purchase.`;
    } else {
        takeaway = `Verified customer feedback indicates several areas needing improvement.${topNeg} Customers looking for long-term durability may wish to review detailed buyer experiences below.`;
    }

    // Optional LLM enhancement if OPENAI_API_KEY is configured
    if (process.env.OPENAI_API_KEY) {
        try {
            const prompt = `You are SmartReview Agent, an unbiased AI customer review analyst.
Product: ${product ? product.name : 'Item'}
Total Verified Reviews: ${stats.totalCount}
Average Rating: ${stats.averageRating}/5
Star Distribution: 5-Star: ${stats.distribution[5]}, 4-Star: ${stats.distribution[4]}, 3-Star: ${stats.distribution[3]}, 2-Star: ${stats.distribution[2]}, 1-Star: ${stats.distribution[1]}
Sample Customer Review Texts:
${reviews.slice(0, 15).map((r, i) => `${i+1}. [${r.rating}★] "${r.comment}"`).join('\n')}

Strict Rules:
1. Do NOT invent fake quotes or fake stats. Use EXACT count ${stats.totalCount} and rating ${stats.averageRating}.
2. Output JSON with fields: overallSentiment, positivePoints (array), negativePoints (array), customerTakeaway (1 sentence synthesis).`;

            const aiRes = await axios.post('https://api.openai.com/v1/chat/completions', {
                model: 'gpt-3.5-turbo',
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.2
            }, {
                headers: { 'Authorization': `Bearer ${process.env.OPENAI_API_KEY}` }
            });

            const content = aiRes.data?.choices?.[0]?.message?.content;
            if (content) {
                const parsed = JSON.parse(content);
                if (parsed.overallSentiment) overallSentiment = parsed.overallSentiment;
                if (parsed.positivePoints && Array.isArray(parsed.positivePoints)) themes.positiveThemes = parsed.positivePoints;
                if (parsed.negativePoints && Array.isArray(parsed.negativePoints)) themes.negativeThemes = parsed.negativePoints;
                if (parsed.customerTakeaway) takeaway = parsed.customerTakeaway;
            }
        } catch (llmErr) {
            console.warn('LLM API call skipped or failed, using deterministic SmartReview synthesis engine:', llmErr.message);
        }
    }

    const summaryObj = {
        productId,
        reviewCount: stats.totalCount,
        averageRating: stats.averageRating,
        ratingDistribution: stats.distribution,
        overallSentiment,
        positivePoints: themes.positiveThemes,
        negativePoints: themes.negativeThemes,
        commonThemes: themes.commonThemes,
        customerTakeaway: takeaway,
        confidence,
        transparencyNote,
        modelVersion: 'SmartReview-Agent-v1.0',
        generatedAt: new Date()
    };

    // Tool 5: validateSummary
    validateSummary(summaryObj, stats);

    // Tool 6: saveReviewSummary
    await saveReviewSummary(productId, summaryObj);

    return summaryObj;
}

// Tool 5: validateSummary
function validateSummary(summary, stats) {
    if (summary.reviewCount !== stats.totalCount) {
        throw new Error(`Validation error: Summary review count (${summary.reviewCount}) does not match DB stats (${stats.totalCount})`);
    }
    if (summary.averageRating !== stats.averageRating) {
        throw new Error(`Validation error: Summary rating (${summary.averageRating}) does not match DB rating (${stats.averageRating})`);
    }
    return true;
}

// Tool 6: saveReviewSummary
async function saveReviewSummary(productId, summaryData) {
    if (isMongoConnected()) {
        try {
            return await AIReviewSummary.findOneAndUpdate(
                { productId },
                summaryData,
                { upsert: true, new: true }
            );
        } catch (e) {
            console.warn('Mongo save summary failed, storing in memory');
        }
    }
    memorySummaries[productId] = summaryData;
    return summaryData;
}

// Helper: check if refresh threshold reached
async function shouldRefreshSummary(productId, threshold = 3) {
    let existing = null;
    let currentReviewsCount = 0;

    if (isMongoConnected()) {
        try {
            existing = await AIReviewSummary.findOne({ productId });
            currentReviewsCount = await Review.countDocuments({ productId, verifiedPurchase: true });
        } catch (e) {}
    }

    if (!existing) existing = memorySummaries[productId];
    if (!currentReviewsCount) currentReviewsCount = (await getVerifiedReviews(productId)).length;

    if (!existing) return true;
    return (currentReviewsCount - existing.reviewCount) >= threshold;
}

module.exports = {
    getVerifiedReviews,
    getReviewStatistics,
    analyzeReviewThemes,
    generateReviewSummary,
    validateSummary,
    saveReviewSummary,
    shouldRefreshSummary
};

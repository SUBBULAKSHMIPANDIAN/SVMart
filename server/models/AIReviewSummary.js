const mongoose = require('mongoose');

const aiReviewSummarySchema = new mongoose.Schema({
    productId: { type: Number, required: true, unique: true, index: true },
    reviewCount: { type: Number, default: 0 },
    averageRating: { type: Number, default: 0 },
    ratingDistribution: {
        5: { type: Number, default: 0 },
        4: { type: Number, default: 0 },
        3: { type: Number, default: 0 },
        2: { type: Number, default: 0 },
        1: { type: Number, default: 0 }
    },
    overallSentiment: { type: String, default: 'Neutral' }, // e.g. 'Overwhelmingly Positive', 'Mostly Positive', 'Mixed', 'Needs Improvement'
    positivePoints: [{ type: String }],
    negativePoints: [{ type: String }],
    commonThemes: [{ type: String }],
    customerTakeaway: { type: String, required: true },
    confidence: { type: String, default: 'High' }, // 'High', 'Moderate', 'Preliminary (Low Count)'
    transparencyNote: { type: String },
    modelVersion: { type: String, default: 'SmartReview-Agent-v1.0' },
    generatedAt: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('AIReviewSummary', aiReviewSummarySchema);

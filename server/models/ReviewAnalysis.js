const mongoose = require('mongoose');

const reviewAnalysisSchema = new mongoose.Schema({
    reviewText: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    verifiedPurchase: { type: Boolean, default: false },
    accountAgeDays: { type: Number, default: 0, min: 0 },
    reviewsLast24h: { type: Number, default: 0, min: 0 },
    riskScore: { type: Number, required: true, min: 0, max: 100 },
    trustScore: { type: Number, required: true, min: 0, max: 100 },
    level: { type: String, required: true, enum: ['High trust', 'Review needed', 'Low trust'] },
    factors: [{
        id: String,
        name: String,
        weight: Number,
        risk: Number,
        note: String
    }],
    evidence: [{
        id: String,
        title: String,
        text: String,
        relevance: Number
    }],
    summary: { type: String, required: true },
    method: { type: String, required: true }
}, { timestamps: true, collection: 'review_analysis_runs' });

module.exports = mongoose.models.ReviewAnalysis || mongoose.model('ReviewAnalysis', reviewAnalysisSchema);

const express = require('express');
const mongoose = require('mongoose');
const { analyzeReview } = require('../agent/reviewTrustAnalyzer');
const ReviewAnalysis = require('../models/ReviewAnalysis');

const router = express.Router();

router.post('/analyze', async (req, res) => {
    const { reviewText, rating, accountAgeDays, reviewsLast24h } = req.body || {};
    if (typeof reviewText !== 'string' || reviewText.trim().length < 8) {
        return res.status(400).json({ error: 'Review text must contain at least 8 characters.' });
    }
    if (!Number.isFinite(Number(rating)) || Number(rating) < 1 || Number(rating) > 5) {
        return res.status(400).json({ error: 'Rating must be a number from 1 to 5.' });
    }
    if (!Number.isFinite(Number(accountAgeDays)) || Number(accountAgeDays) < 0 || !Number.isFinite(Number(reviewsLast24h)) || Number(reviewsLast24h) < 0) {
        return res.status(400).json({ error: 'Reviewer context values must be non-negative numbers.' });
    }
    const result = analyzeReview(req.body);
    if (mongoose.connection.readyState !== 1) {
        return res.json({ ...result, savedToDatabase: false });
    }
    try {
        const saved = await ReviewAnalysis.create({
            reviewText: reviewText.trim(),
            rating: Number(rating),
            verifiedPurchase: Boolean(req.body.verifiedPurchase),
            accountAgeDays: Number(accountAgeDays),
            reviewsLast24h: Number(reviewsLast24h),
            ...result
        });
        return res.json({ ...result, analysisId: String(saved._id), savedToDatabase: true });
    } catch (error) {
        console.error('Could not persist review analysis:', error.message);
        return res.json({ ...result, savedToDatabase: false });
    }
});

router.get('/history', async (req, res) => {
    if (mongoose.connection.readyState !== 1) {
        return res.status(503).json({ error: 'MongoDB is not connected.' });
    }
    const requestedLimit = Number(req.query.limit || 20);
    const limit = Number.isFinite(requestedLimit) ? Math.min(100, Math.max(1, requestedLimit)) : 20;
    try {
        const records = await ReviewAnalysis.find().sort({ createdAt: -1 }).limit(limit).lean();
        return res.json({ count: records.length, analyses: records });
    } catch (error) {
        console.error('Could not fetch review analysis history:', error.message);
        return res.status(500).json({ error: 'Failed to fetch analysis history.' });
    }
});

module.exports = router;

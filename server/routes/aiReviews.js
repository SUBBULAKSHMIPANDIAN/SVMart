const express = require('express');
const AIReviewSummary = require('../models/AIReviewSummary');
const { generateReviewSummary, getReviewStatistics } = require('../agent/smartReviewAgent');
const { adminAuth } = require('../middleware/adminAuth');

const router = express.Router();

// GET /api/products/:productId/ai-review-summary
router.get('/products/:productId/ai-review-summary', async (req, res) => {
    try {
        const productId = parseInt(req.params.productId);
        const summary = await generateReviewSummary(productId);
        res.json(summary);
    } catch (err) {
        console.error('Fetch AI summary error:', err);
        res.status(500).json({ error: 'Failed to fetch AI review summary', details: err.message });
    }
});

// POST /api/products/:productId/ai-review-summary/generate
router.post('/products/:productId/ai-review-summary/generate', async (req, res) => {
    try {
        const productId = parseInt(req.params.productId);
        const summary = await generateReviewSummary(productId);
        res.json({ message: 'SmartReview AI Summary generated successfully', summary });
    } catch (err) {
        console.error('Generate AI summary error:', err);
        res.status(500).json({ error: 'Failed to generate AI review summary', details: err.message });
    }
});

module.exports = router;

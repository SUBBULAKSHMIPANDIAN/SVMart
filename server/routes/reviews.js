const express = require('express');
const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { getVerifiedReviews, getReviewStatistics, shouldRefreshSummary, generateReviewSummary } = require('../agent/smartReviewAgent');

const router = express.Router();

const mongoose = require('mongoose');

function isMongoConnected() {
    return mongoose.connection && mongoose.connection.readyState === 1;
}

// Helper: Check review eligibility on backend
async function checkEligibility(productId, userId) {
    if (!userId) {
        return { eligible: false, reason: 'Authentication required' };
    }

    const numericProductId = parseInt(productId);

    // 1. Find orders for this user containing the product
    let orders = [];
    if (isMongoConnected()) {
        try {
            orders = await Order.find({
                userId: String(userId),
                'items.id': numericProductId
            }).lean();
        } catch (e) {}
    }

    // In dev / sample mode, allow sample seed users or orders
    if (!orders || orders.length === 0) {
        if (userId.startsWith('user_seed_') || userId === 'user_dev_delivered') {
            orders = [{ _id: 'dev_order_1', status: 'delivered', items: [{ id: numericProductId }] }];
        }
    }

    if (!orders || orders.length === 0) {
        return { 
            eligible: false, 
            reason: 'Only customers who purchased and received this product can submit a review.' 
        };
    }

    // 2. Check if any order is marked as delivered
    const deliveredOrder = orders.find(o => 
        o.status && ['delivered', 'Delivered', 'completed'].includes(o.status.toLowerCase())
    );

    if (!deliveredOrder) {
        return { 
            eligible: false, 
            reason: 'You can write a review after your order is delivered.' 
        };
    }

    // 3. Check if user already reviewed this product
    let existingReview = null;
    if (isMongoConnected()) {
        try {
            existingReview = await Review.findOne({ productId: numericProductId, userId: String(userId) });
        } catch (e) {}
    }

    if (existingReview) {
        return { 
            eligible: false, 
            reason: 'You have already submitted a review for this purchase.' 
        };
    }

    return { 
        eligible: true, 
        orderId: deliveredOrder._id 
    };
}

// GET /api/products/:productId/review-eligibility?userId=xyz
router.get('/products/:productId/review-eligibility', async (req, res) => {
    try {
        const { userId } = req.query;
        const result = await checkEligibility(req.params.productId, userId);
        res.json(result);
    } catch (err) {
        console.error('Eligibility check error:', err);
        res.status(500).json({ error: 'Failed to verify review eligibility' });
    }
});

// GET /api/products/:productId/reviews
router.get('/products/:productId/reviews', async (req, res) => {
    try {
        const productId = parseInt(req.params.productId);
        const { rating, withImages, verifiedOnly, sort } = req.query;

        let reviews = await getVerifiedReviews(productId);
        const stats = await getReviewStatistics(productId);

        if (verifiedOnly === 'true') {
            reviews = reviews.filter(r => r.verifiedPurchase);
        }

        if (withImages === 'true') {
            reviews = reviews.filter(r => r.images && r.images.length > 0);
        }

        if (rating && rating !== 'all') {
            const numRating = parseInt(rating);
            reviews = reviews.filter(r => Math.round(r.rating) === numRating);
        }

        if (sort === 'helpful') {
            reviews.sort((a, b) => (b.helpfulCount || 0) - (a.helpfulCount || 0));
        } else if (sort === 'highest') {
            reviews.sort((a, b) => b.rating - a.rating);
        } else if (sort === 'lowest') {
            reviews.sort((a, b) => a.rating - b.rating);
        }

        res.json({
            reviews: reviews.map(r => ({ ...r, id: r._id || r.id })),
            stats
        });
    } catch (err) {
        console.error('Fetch reviews error:', err);
        res.status(500).json({ error: 'Failed to fetch reviews' });
    }
});

// POST /api/products/:productId/reviews (Submit Verified Review)
router.post('/products/:productId/reviews', async (req, res) => {
    try {
        const productId = parseInt(req.params.productId);
        const { userId, userName, userEmail, userAvatar, rating, title, comment, images } = req.body;

        if (!userId || !comment || !rating) {
            return res.status(400).json({ error: 'userId, rating, and comment are required' });
        }

        // Enforce backend verification rule
        const check = await checkEligibility(productId, userId);
        if (!check.eligible) {
            return res.status(403).json({ error: check.reason });
        }

        // Create verified review
        const review = new Review({
            productId,
            userId: String(userId),
            userName: userName || 'Verified Customer',
            userEmail: userEmail || '',
            userAvatar: userAvatar || '',
            orderId: check.orderId,
            rating: Math.min(5, Math.max(1, parseInt(rating))),
            title: title || '',
            comment,
            images: Array.isArray(images) ? images : [],
            verifiedPurchase: true,
            helpfulCount: 0,
            helpfulVotes: []
        });

        await review.save();

        // Update product statistics
        const stats = await getReviewStatistics(productId);
        await Product.findOneAndUpdate(
            { id: productId },
            { rating: stats.averageRating, reviews: stats.totalCount }
        );

        // Check if SmartReview Agent summary needs auto-refresh
        if (await shouldRefreshSummary(productId, 2)) {
            generateReviewSummary(productId).catch(e => console.error('Auto AI refresh error:', e));
        }

        res.status(201).json({
            message: 'Verified review submitted successfully',
            review: { ...review.toObject(), id: review._id }
        });
    } catch (err) {
        console.error('Submit review error:', err);
        res.status(500).json({ error: 'Failed to submit review', details: err.message });
    }
});

// POST /api/reviews/:reviewId/helpful
router.post('/reviews/:reviewId/helpful', async (req, res) => {
    try {
        const { userId } = req.body;
        if (!userId) return res.status(400).json({ error: 'userId is required' });

        const review = await Review.findById(req.params.reviewId);
        if (!review) return res.status(404).json({ error: 'Review not found' });

        const hasVoted = review.helpfulVotes.includes(String(userId));
        
        if (hasVoted) {
            // Toggle vote off
            review.helpfulVotes = review.helpfulVotes.filter(id => id !== String(userId));
            review.helpfulCount = Math.max(0, review.helpfulCount - 1);
        } else {
            // Vote on
            review.helpfulVotes.push(String(userId));
            review.helpfulCount += 1;
        }

        await review.save();
        res.json({ 
            helpfulCount: review.helpfulCount, 
            hasVoted: !hasVoted 
        });
    } catch (err) {
        console.error('Helpful vote error:', err);
        res.status(500).json({ error: 'Failed to record vote' });
    }
});

module.exports = router;

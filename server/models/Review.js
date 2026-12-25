const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
    productId: { type: Number, required: true, index: true },
    userId: { type: String, required: true },
    userName: { type: String, required: true },
    userEmail: String,
    userAvatar: String,
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, default: '' },
    comment: { type: String, required: true },
    images: [{ type: String }],
    verifiedPurchase: { type: Boolean, default: true, required: true },
    helpfulCount: { type: Number, default: 0 },
    helpfulVotes: [{ type: String }] // Array of userIds who voted helpful
}, { timestamps: true });

// Prevent duplicate review for the same product per user order
reviewSchema.index({ productId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model('Review', reviewSchema);

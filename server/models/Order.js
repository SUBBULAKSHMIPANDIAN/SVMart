const mongoose = require('mongoose');

const returnRequestSchema = new mongoose.Schema({
    status: { type: String, enum: ['requested', 'approved', 'rejected', 'received'], required: true },
    reason: { type: String, required: true, trim: true, maxlength: 500 },
    requestedAt: { type: Date, default: Date.now },
    reviewedAt: Date,
    adminNote: { type: String, trim: true, maxlength: 500 }
}, { _id: false });

const orderSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    userEmail: String,
    userName: String,
    userPhone: String,
    items: { type: Array, required: true },
    totalAmount: { type: Number, required: true },
    shippingAddress: { type: String, default: 'To be collected' },
    notes: String,
    status: { type: String, default: 'pending' },
    paymentStatus: { type: String, default: 'pending' },
    razorpayOrderId: String,
    razorpayPaymentId: String,
    razorpaySignature: String,
    returnRequest: { type: returnRequestSchema, default: null }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);

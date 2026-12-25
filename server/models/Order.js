const mongoose = require('mongoose');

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
    razorpaySignature: String
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);

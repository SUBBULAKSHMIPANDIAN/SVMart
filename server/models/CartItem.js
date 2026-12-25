const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    productId: { type: Number, required: true },
    name: String,
    price: Number,
    quantity: { type: Number, default: 1 },
    image: String
}, { timestamps: true });

module.exports = mongoose.model('CartItem', cartItemSchema);

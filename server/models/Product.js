const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    id: { type: Number, required: true, unique: true },
    name: { type: String, required: true },
    brand: { type: String, default: 'SmartCart Essentials' },
    price: { type: Number, required: true },
    originalPrice: { type: Number },
    description: { type: String },
    image: { type: String },
    images: [{ type: String }],
    category: { type: String, required: true },
    rating: { type: Number, default: 4.2 },
    reviews: { type: Number, default: 0 },
    verifiedReviewsCount: { type: Number, default: 0 },
    stock: { type: Number, default: 50 },
    specs: { type: Object, default: {} },
    warranty: { type: String, default: '1 Year Warranty' },
    isFeatured: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);

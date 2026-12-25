const express = require('express');
const Product = require('../models/Product');
const { adminAuth } = require('../middleware/adminAuth');
const router = express.Router();

function toNum(p) {
    if (!p) return null;
    let jsonObj = p;
    if (typeof p.toObject === 'function') {
        jsonObj = p.toObject();
    }
    return {
        ...jsonObj,
        _id: jsonObj._id,
        id: jsonObj.id,
        price: parseFloat(jsonObj.price),
        originalPrice: jsonObj.originalPrice != null ? parseFloat(jsonObj.originalPrice) : null,
        rating: jsonObj.rating != null ? parseFloat(jsonObj.rating) : null,
        reviews: jsonObj.reviews != null ? parseInt(jsonObj.reviews) : 0,
        stock: jsonObj.stock != null ? parseInt(jsonObj.stock) : 0,
    };
}

// Get all products (full data for admin)
router.get('/', adminAuth, async (req, res) => {
    try {
        const products = await Product.find().sort({ id: 1 }).lean();
        res.json(products.map(toNum));
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch products' });
    }
});

// Create product
router.post('/', adminAuth, async (req, res) => {
    try {
        const { name, price, originalPrice, description, image, category, rating, reviews, stock } = req.body;
        if (!name || !price) {
            return res.status(400).json({ error: 'name and price are required' });
        }

        const maxProduct = await Product.findOne().sort({ id: -1 });
        const newId = (maxProduct && maxProduct.id) ? maxProduct.id + 1 : 1;

        const product = new Product({
            id: newId,
            name, price, originalPrice, description, image, category, rating, reviews, stock
        });
        await product.save();

        res.status(201).json(toNum(product));
    } catch (err) {
        console.error('Create product error:', err);
        res.status(500).json({ error: 'Failed to create product' });
    }
});

// Update product
router.put('/:id', adminAuth, async (req, res) => {
    try {
        const { name, price, originalPrice, description, image, category, rating, reviews, stock } = req.body;
        
        const product = await Product.findOneAndUpdate(
            { id: parseInt(req.params.id) },
            { name, price, originalPrice, description, image, category, rating, reviews, stock },
            { new: true }
        );

        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }

        res.json(toNum(product));
    } catch (err) {
        res.status(500).json({ error: 'Failed to update product' });
    }
});

// Delete product
router.delete('/:id', adminAuth, async (req, res) => {
    try {
        const product = await Product.findOneAndDelete({ id: parseInt(req.params.id) });
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json({ message: 'Product deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete product' });
    }
});

module.exports = router;

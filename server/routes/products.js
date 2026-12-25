const express = require('express');
const Product = require('../models/Product');
const fs = require('fs');
const path = require('path');
const router = express.Router();

// Load fallback products from JSON
let fallbackProducts = [];
try {
    const productsPath = path.join(__dirname, '../products.json');
    if (fs.existsSync(productsPath)) {
        fallbackProducts = JSON.parse(fs.readFileSync(productsPath, 'utf8'));
    }
} catch (err) {
    console.warn('Could not load fallback products.json:', err.message);
}

// Convert product data to proper format
function toNum(p) {
    return {
        ...p,
        id: typeof p.id === 'string' ? parseInt(p.id) : p.id,
        price: typeof p.price === 'string' ? parseFloat(p.price) : p.price,
        originalPrice: p.originalPrice != null ? (typeof p.originalPrice === 'string' ? parseFloat(p.originalPrice) : p.originalPrice) : null,
        rating: p.rating != null ? (typeof p.rating === 'string' ? parseFloat(p.rating) : p.rating) : 0,
        reviews: p.reviews != null ? (typeof p.reviews === 'string' ? parseInt(p.reviews) : p.reviews) : 0,
        stock: p.stock != null ? (typeof p.stock === 'string' ? parseInt(p.stock) : p.stock) : 50,
    };
}

// Filter and search logic
function filterProducts(products, category, search) {
    let filtered = products;

    if (category && category !== 'all') {
        filtered = filtered.filter(p => p.category === category);
    }

    if (search) {
        const term = search.toLowerCase();
        filtered = filtered.filter(p =>
            (p.name && p.name.toLowerCase().includes(term)) ||
            (p.description && p.description.toLowerCase().includes(term)) ||
            (p.category && p.category.toLowerCase().includes(term))
        );
    }

    return filtered;
}

// Get all products
router.get('/', async (req, res) => {
    try {
        const { category, search } = req.query;

        // Try database first
        let products = [];
        let useDatabase = false;

        try {
            const query = {};
            if (category && category !== 'all') {
                query.category = category;
            }

            if (search) {
                const searchRegex = new RegExp(search, 'i');
                query.$or = [
                    { name: searchRegex },
                    { description: searchRegex },
                    { category: searchRegex }
                ];
            }

            const result = await Product.find(query).sort({ id: 1 }).lean();
            if (result && result.length > 0) {
                products = result.map(toNum);
                useDatabase = true;
            }
        } catch (dbErr) {
            console.warn('Database query failed, falling back to JSON:', dbErr.message);
        }

        // Fallback to JSON if database is empty or failed
        if (!useDatabase) {
            if (fallbackProducts.length > 0) {
                products = filterProducts(fallbackProducts, category, search).map(toNum);
                console.log(`Serving ${products.length} products from JSON fallback`);
            } else {
                console.warn('No fallback products available');
            }
        }

        res.set('X-Catalog-Source', useDatabase ? 'mongodb' : 'json-fallback');
        res.set('X-Catalog-Count', String(products.length));
        res.json(products);
    } catch (err) {
        console.error('GET products error:', err);
        res.status(500).json({ error: 'Failed to fetch products', details: err.message });
    }
});

// Get single product
router.get('/:id', async (req, res) => {
    try {
        const productId = parseInt(req.params.id);
        let product = null;

        // Try database first
        try {
            product = await Product.findOne({ id: productId }).lean();
        } catch (dbErr) {
            console.warn('Database query failed for single product, trying JSON fallback');
        }

        // Fallback to JSON if database doesn't have it
        if (!product && fallbackProducts.length > 0) {
            product = fallbackProducts.find(p => parseInt(p.id) === productId);
        }

        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }

        res.json(toNum(product));
    } catch (err) {
        console.error('GET product error:', err);
        res.status(500).json({ error: 'Failed to fetch product' });
    }
});

module.exports = router;

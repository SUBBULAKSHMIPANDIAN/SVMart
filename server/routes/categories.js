const express = require('express');
const Category = require('../models/Category');
const Product = require('../models/Product');
const { adminAuth } = require('../middleware/adminAuth');

const router = express.Router();

// GET /api/categories
router.get('/', async (req, res) => {
    try {
        let categories = await Category.find().sort({ name: 1 }).lean();
        
        // Dynamic product counts for each category
        const updatedCategories = await Promise.all(categories.map(async (cat) => {
            const count = await Product.countDocuments({ category: cat.id });
            return { ...cat, itemCount: count };
        }));

        res.json(updatedCategories);
    } catch (err) {
        console.error('Fetch categories error:', err);
        res.status(500).json({ error: 'Failed to fetch categories' });
    }
});

// Admin: POST /api/categories
router.post('/', adminAuth, async (req, res) => {
    try {
        const { id, name, icon, image, description } = req.body;
        if (!name) return res.status(400).json({ error: 'Category name is required' });

        const slug = id || name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        
        const category = new Category({
            id: slug,
            name,
            icon: icon || '⚡',
            image: image || '',
            description: description || ''
        });

        await category.save();
        res.status(201).json(category);
    } catch (err) {
        console.error('Create category error:', err);
        res.status(500).json({ error: 'Failed to create category' });
    }
});

// Admin: DELETE /api/categories/:id
router.delete('/:id', adminAuth, async (req, res) => {
    try {
        await Category.findOneAndDelete({ id: req.params.id });
        res.json({ message: 'Category deleted' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete category' });
    }
});

module.exports = router;

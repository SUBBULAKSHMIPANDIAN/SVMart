const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const { adminAuth } = require('../middleware/adminAuth');

const router = express.Router();

// ── Admin Login ───────────────────────────────────────────────────
router.post('/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        if (!username || !password) {
            return res.status(400).json({ error: 'username and password are required' });
        }

        const admin = await Admin.findOne({ username });

        if (!admin) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const passwordMatch = await bcrypt.compare(password, admin.password);
        if (!passwordMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { id: admin._id, username: admin.username, role: 'admin' },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );

        res.json({
            token,
            admin: {
                id: admin._id,
                username: admin.username
            },
        });
    } catch (err) {
        console.error('Admin login error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// ── Admin Profile ──────────────────────────────────────────────────
router.get('/me', adminAuth, async (req, res) => {
    try {
        const admin = await Admin.findById(req.admin.id).lean();
        if (!admin) return res.status(404).json({ error: 'Admin not found' });
        res.json({ id: admin._id, username: admin.username });
    } catch (err) {
        res.status(500).json({ error: 'Internal server error' });
    }
});

// ── Admin Dashboard Statistics ────────────────────────────────────
router.get('/dashboard', adminAuth, async (req, res) => {
    try {
        const [productCount, orderCount, customerCount, revenueObj, recentOrders, lowStockProducts] = await Promise.all([
            Product.countDocuments(),
            Order.countDocuments(),
            User.countDocuments(),
            Order.aggregate([
                { $match: { paymentStatus: 'paid' } }, 
                { $group: { _id: null, total: { $sum: "$totalAmount" } } }
            ]),
            Order.find().sort({ createdAt: -1 }).limit(5).lean(),
            Product.find({ stock: { $lte: 5 } }, 'id name stock category').lean()
        ]);

        const totalRevenue = revenueObj.length > 0 ? revenueObj[0].total : 0;

        res.json({
            productCount: productCount || 0,
            orderCount: orderCount || 0,
            customerCount: customerCount || 0,
            totalRevenue: totalRevenue || 0,
            recentOrders: recentOrders.map(o => ({...o, id: o._id})),
            lowStockProducts: lowStockProducts
        });
    } catch (err) {
        console.error('Dashboard error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Alias stats to dashboard or keep for backward compatibility
router.get('/stats', adminAuth, async (req, res) => {
    try {
        const [productCount, orderCount, customerCount, recentOrders, lowStockProducts] = await Promise.all([
            Product.countDocuments(),
            Order.countDocuments(),
            User.countDocuments(),
            Order.find().sort({ createdAt: -1 }).limit(5).lean(),
            Product.find({ stock: { $lte: 5 } }, 'id name stock category').lean()
        ]);

        res.json({
            productCount, orderCount, customerCount,
            recentOrders: recentOrders.map(o => ({...o, id: o._id})),
            lowStockProducts: lowStockProducts.map(p => ({...p}))
        });
    } catch (err) {
        console.error('Stats error:', err);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router;

const express = require('express');
const crypto = require('crypto');
const Razorpay = require('razorpay');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { adminAuth } = require('../middleware/adminAuth');

const router = express.Router();

// Helper to reduce stock
async function reduceStock(items) {
    for (const item of items) {
        const product = await Product.findOne({ id: item.id });
        if (product) {
            product.stock = Math.max(0, product.stock - (item.quantity || 1));
            await product.save();
        }
    }
}

const razorpayInstance = process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET 
    ? new Razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET,
    })
    : null;

// Create Order (Direct or WhatsApp)
router.post('/', async (req, res) => {
    try {
        const { userId, userEmail, userName, userPhone, items, totalAmount, shippingAddress, notes, isWhatsApp, status, paymentStatus } = req.body;
        if (!userId || !items || !totalAmount) {
            return res.status(400).json({ error: 'userId, items, and totalAmount are required' });
        }

        const order = new Order({
            userId, userEmail, userName, userPhone, items, totalAmount,
            shippingAddress: shippingAddress || 'To be collected',
            notes: notes || (isWhatsApp ? 'WhatsApp Order' : ''),
            status: status || 'pending',
            paymentStatus: paymentStatus || 'pending'
        });
        await order.save();

        if (!isWhatsApp) {
            await reduceStock(items);
        }

        // Add id property correctly mapping to _id for frontend expectations
        const returnedOrder = order.toJSON();
        returnedOrder.id = returnedOrder._id.toString();

        res.status(201).json({ message: 'Order created', order: returnedOrder });
    } catch (err) {
        console.error('Create order error:', err);
        res.status(500).json({ error: 'Failed to place order' });
    }
});

// Create Razorpay Order for Checkout
router.post('/create-payment', async (req, res) => {
    try {
        const { amount, items } = req.body; 
        if (!amount) return res.status(400).json({ error: 'Amount is required' });

        if (!razorpayInstance) {
            return res.status(503).json({ error: 'Payment service not configured. Please contact support.' });
        }

        const options = {
            amount: Math.round(Number(amount) * 100), 
            currency: 'INR',
            receipt: `rcpt_${Date.now()}`
        };

        const razorpayOrder = await razorpayInstance.orders.create(options);
        
        // Return both order details and the Key ID for frontend
        res.json({
            ...razorpayOrder,
            key_id: process.env.RAZORPAY_KEY_ID
        });
    } catch (err) {
        console.error('Create Razorpay order error:', err);
        res.status(500).json({ error: 'Failed to create payment order' });
    }
});

// GET handler for create-payment (returns 405 Method Not Allowed)
router.get('/create-payment', (req, res) => {
    res.status(405).json({ error: 'Method Not Allowed. Please use POST.' });
});

// Public fetch (for payment link)
router.get('/public/:id', async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ error: 'Order not found' });
        
        res.json({
            id: order._id,
            totalAmount: order.totalAmount,
            items: order.items,
            userName: order.userName,
            userEmail: order.userEmail,
            paymentStatus: order.paymentStatus,
            status: order.status
        });
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch order' });
    }
});

// Initiate Link Payment
router.post('/initiate-link-payment', async (req, res) => {
    try {
        const { orderId } = req.body;
        const order = await Order.findById(orderId);
        
        if (!order) return res.status(404).json({ error: 'Order not found' });
        if (order.paymentStatus === 'paid') return res.status(400).json({ error: 'Order already paid' });

        if (!razorpayInstance) {
            return res.status(503).json({ error: 'Payment service not configured. Please contact support.' });
        }

        const amountInPaise = Math.round(Number(order.totalAmount) * 100);
        const options = {
            amount: amountInPaise,
            currency: 'INR',
            receipt: `receipt_link_${order._id}`
        };

        const razorpayOrder = await razorpayInstance.orders.create(options);
        order.razorpayOrderId = razorpayOrder.id;
        await order.save();

        res.json({
            razorpayOrderId: razorpayOrder.id,
            amount: amountInPaise,
            currency: 'INR',
            keyId: process.env.RAZORPAY_KEY_ID
        });
    } catch (err) {
        console.error('Initiate link payment error:', err);
        res.status(500).json({ error: 'Failed to initiate payment' });
    }
});

// Verify Payment and Save Order
router.post('/verify-payment', async (req, res) => {
    try {
        const { 
            razorpay_order_id, 
            razorpay_payment_id, 
            razorpay_signature,
            orderData // items, userId, etc. passed from frontend
        } = req.body;

        // 1. Verify signature
        const body = razorpay_order_id + "|" + razorpay_payment_id;
        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(body.toString())
            .digest('hex');

        if (expectedSignature !== razorpay_signature) {
            return res.status(400).json({ error: 'Invalid signature' });
        }

        // 2. Save or Update Order in Database
        let order;
        if (orderData.id || orderData._id) {
            // Update existing order
            const orderId = orderData.id || orderData._id;
            order = await Order.findByIdAndUpdate(orderId, {
                paymentStatus: 'paid',
                status: 'confirmed',
                razorpayOrderId: razorpay_order_id,
                razorpayPaymentId: razorpay_payment_id,
                razorpaySignature: razorpay_signature
            }, { new: true });
        } else {
            // Insert brand new order
            order = new Order({
                ...orderData,
                shippingAddress: orderData.shippingAddress || 'To be collected',
                paymentStatus: 'paid',
                status: 'confirmed',
                razorpayOrderId: razorpay_order_id,
                razorpayPaymentId: razorpay_payment_id,
                razorpaySignature: razorpay_signature
            });
            await order.save();
        }

        if (!order) return res.status(404).json({ error: 'Order not found' });

        // 3. Increment stock reduction
        await reduceStock(orderData.items);

        res.json({ message: 'Payment verified and order processed', order });
    } catch (err) {
        console.error('Verify payment error:', err);
        res.status(500).json({ error: 'Failed to verify payment and save order' });
    }
});

// GET handler for verify-payment (returns 405 Method Not Allowed)
router.get('/verify-payment', (req, res) => {
    res.status(405).json({ error: 'Method Not Allowed. Please use POST.' });
});

// My Orders
router.get('/my/:userId', async (req, res) => {
    try {
        let orders = await Order.find({ userId: req.params.userId }).sort({ createdAt: -1 }).lean();
        res.json(orders.map(o => ({...o, id: o._id})));
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

// Customer: request a return after delivery
router.post('/:id/return', async (req, res) => {
    try {
        const { userId, reason } = req.body;
        const cleanReason = typeof reason === 'string' ? reason.trim() : '';
        if (!userId || cleanReason.length < 5 || cleanReason.length > 500) {
            return res.status(400).json({ error: 'Choose a return reason between 5 and 500 characters.' });
        }

        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ error: 'Order not found' });
        if (order.userId !== userId) return res.status(403).json({ error: 'You can only request a return for your own order.' });
        if (String(order.status || '').toLowerCase() !== 'delivered') {
            return res.status(409).json({ error: 'A return can be requested after the order is delivered.' });
        }
        if (order.returnRequest && order.returnRequest.status !== 'rejected') {
            return res.status(409).json({ error: 'A return request already exists for this order.' });
        }

        order.returnRequest = { status: 'requested', reason: cleanReason, requestedAt: new Date() };
        await order.save();
        res.status(201).json({ message: 'Return request submitted', returnRequest: order.returnRequest });
    } catch (err) {
        console.error('Return request error:', err);
        res.status(500).json({ error: 'Failed to submit return request' });
    }
});

// Admin: View All
router.get('/', adminAuth, async (req, res) => {
    try {
        let orders = await Order.find().sort({ createdAt: -1 }).lean();
        res.json(orders.map(o => ({...o, id: o._id})));
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

// Admin: Update Status
router.put('/:id/status', adminAuth, async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
        if (!order) return res.status(404).json({ error: 'Order not found' });
        
        const returnedOrder = order.toJSON();
        returnedOrder.id = returnedOrder._id;

        res.json({ message: 'Status updated', order: returnedOrder });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update status' });
    }
});

// Admin: approve or reject a customer return request
router.put('/:id/return', adminAuth, async (req, res) => {
    try {
        const { status, adminNote = '' } = req.body;
        if (!['approved', 'rejected', 'received'].includes(status)) {
            return res.status(400).json({ error: 'Return status must be approved, rejected, or received.' });
        }
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ error: 'Order not found' });
        if (!order.returnRequest) return res.status(404).json({ error: 'No return request exists for this order.' });
        if (status !== 'received' && order.returnRequest.status !== 'requested') {
            return res.status(409).json({ error: 'This return request has already been reviewed.' });
        }
        order.returnRequest.status = status;
        order.returnRequest.reviewedAt = new Date();
        order.returnRequest.adminNote = String(adminNote).trim().slice(0, 500);
        await order.save();
        res.json({ message: `Return request ${status}`, order: { ...order.toJSON(), id: order._id.toString() } });
    } catch (err) {
        console.error('Return review error:', err);
        res.status(500).json({ error: 'Failed to update return request' });
    }
});

// Mock Payment for Dummy Flow
router.post('/:id/pay', async (req, res) => {
    try {
        const order = await Order.findByIdAndUpdate(req.params.id, {
            paymentStatus: 'paid',
            status: 'confirmed'
        }, { new: true });

        if (!order) return res.status(404).json({ error: 'Order not found' });
        
        if (order.items) {
            await reduceStock(order.items);
        }

        const returnedOrder = order.toJSON();
        returnedOrder.id = returnedOrder._id;

        res.json({ message: 'Payment successful', order: returnedOrder });
    } catch (err) {
        res.status(500).json({ error: 'Failed to process payment' });
    }
});

module.exports = router;

const express = require('express');
const CartItem = require('../models/CartItem');
const router = express.Router();

// Returns the user's cart items
router.get('/:userId', async (req, res) => {
    try {
        const items = await CartItem.find({ userId: req.params.userId }).lean();
        const formattedItems = items.map(item => ({ ...item, id: item.productId }));
        res.json({ items: formattedItems });
    } catch (err) {
        console.error('GET cart error:', err);
        res.status(500).json({ error: 'Failed to fetch cart' });
    }
});

// Syncs entire cart from local to server
router.put('/:userId', async (req, res) => {
    try {
        const { items } = req.body;
        const userId = req.params.userId;

        // Start a batch by deleting existing
        await CartItem.deleteMany({ userId });

        if (items && items.length > 0) {
            const itemsToInsert = items
                .filter(item => item.id || item.productId)
                .map(item => ({
                    userId,
                    productId: item.id || item.productId,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity,
                    image: item.image
                }));
            
            if (itemsToInsert.length > 0) {
                await CartItem.insertMany(itemsToInsert);
            }
        }

        const newItems = await CartItem.find({ userId }).lean();
        const formattedItems = newItems.map(item => ({ ...item, id: item.productId }));
        res.json({ items: formattedItems });
    } catch (err) {
        console.error('PUT cart error:', err);
        res.status(500).json({ error: 'Failed to sync cart' });
    }
});

// Clears all items in the user's cart
router.delete('/:userId', async (req, res) => {
    try {
        await CartItem.deleteMany({ userId: req.params.userId });
        res.json({ message: 'Cart cleared' });
    } catch (err) {
        console.error('DELETE cart error:', err);
        res.status(500).json({ error: 'Failed to clear cart' });
    }
});

module.exports = router;

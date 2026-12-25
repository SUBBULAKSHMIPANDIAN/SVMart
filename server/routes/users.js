const express = require('express');
const User = require('../models/User');
const router = express.Router();

// Sync user data after login/signup
router.post('/sync', async (req, res) => {
    try {
        const { clerkId, email, name, profileImageUrl } = req.body;

        if (!clerkId) {
            return res.status(400).json({ message: 'clerkId is required' });
        }

        let user = await User.findOne({ clerkId });

        if (user) {
            // Update existing user
            user.email = email;
            user.name = name;
            user.profileImageUrl = profileImageUrl;
            user.lastLogin = new Date();
            await user.save();
            return res.status(200).json({ message: 'User updated', user });
        } else {
            // Create new user
            user = new User({
                clerkId,
                email,
                name,
                profileImageUrl
            });
            await user.save();
            return res.status(201).json({ message: 'User created', user });
        }
    } catch (error) {
        console.error('Error syncing user:', error);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// Get user profile
router.get('/profile/:clerkId', async (req, res) => {
    try {
        const user = await User.findOne({ clerkId: req.params.clerkId });
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// Update user profile (phone, address, etc.)
router.put('/profile/:clerkId', async (req, res) => {
    try {
        const { phoneNumber, address, name } = req.body;
        const user = await User.findOneAndUpdate(
            { clerkId: req.params.clerkId },
            { phoneNumber, address, name },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ message: 'Profile updated', user });
    } catch (error) {
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

module.exports = router;

const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const Product = require('./models/Product');
const Category = require('./models/Category');
const Review = require('./models/Review');
const Order = require('./models/Order');
const { generateReviewSummary } = require('./agent/smartReviewAgent');

const categoriesData = [
    { id: 'electronics', name: 'Electronics & Tech', icon: '📱', description: 'Smartphones, Laptops, Headphones, Smartwatches, and Accessories' },
    { id: 'fashion', name: 'Fashion & Apparel', icon: '👕', description: 'Men\'s & Women\'s Clothing, Footwear, Leather Goods, and Jewelry' },
    { id: 'home-kitchen', name: 'Home & Kitchen', icon: '🏠', description: 'Air Fryers, Espresso Machines, Furniture, and Cookware' },
    { id: 'beauty', name: 'Beauty & Grooming', icon: '💄', description: 'Skincare Serums, Trimmers, Cleansers, and Cosmetics' },
    { id: 'sports', name: 'Sports & Fitness', icon: '🏋️', description: 'Yoga Mats, Adjustable Dumbbells, Bicycles, and Activewear' },
    { id: 'books', name: 'Books & Office', icon: '📚', description: 'Bestseller Novels, Productivity Books, and Fountain Pens' },
    { id: 'switches', name: 'Switches & Sockets', icon: '🔌', description: 'Modular 1-way, 2-way, curtain switches, and socket plates' },
    { id: 'fans', name: 'Fans & Regulators', icon: '🌀', description: 'High-speed ceiling fans, exhaust fans, and regulators' },
    { id: 'lighting', name: 'LED Bulbs & Lighting', icon: '💡', description: 'Energy-saving LED bulbs, strip lights, and panel lights' },
    { id: 'pipes', name: 'Pipes & Hardware', icon: '🚰', description: 'UPVC pipes, brass elbows, tees, couplers, and fittings' },
    { id: 'pumps', name: 'Pumps & Motors', icon: '🌊', description: 'Submersible pumps, centrifugal pumps, and domestic pumps' },
    { id: 'power', name: 'Batteries & Inverters', icon: '🔋', description: 'Inverter batteries, UPS systems, and power solutions' }
];

async function seed() {
    try {
        const uri = process.env.MONGO_URI;
        if (!uri) {
            console.error('MONGO_URI missing in .env');
            process.exit(1);
        }
        await mongoose.connect(uri);
        console.log('✅ Connected to MongoDB for seeding...');

        // 1. Seed Categories
        console.log('Seeding Categories...');
        for (const cat of categoriesData) {
            await Category.findOneAndUpdate({ id: cat.id }, cat, { upsert: true });
        }
        console.log('✅ Categories seeded');

        // 2. Load Products from server/products.json or src/data/products.js
        const productsJsonPath = path.join(__dirname, 'products.json');
        let products = [];
        if (fs.existsSync(productsJsonPath)) {
            products = JSON.parse(fs.readFileSync(productsJsonPath, 'utf8'));
        }

        console.log(`Seeding ${products.length} Products...`);
        for (const p of products) {
            const numPrice = typeof p.price === 'string' ? parseFloat(p.price) : p.price;
            const numOrig = p.originalPrice ? (typeof p.originalPrice === 'string' ? parseFloat(p.originalPrice) : p.originalPrice) : Math.round(numPrice * 1.2);
            
            await Product.findOneAndUpdate(
                { id: p.id },
                {
                    id: p.id,
                    name: p.name,
                    brand: 'SmartCart Electronics',
                    price: numPrice,
                    originalPrice: numOrig,
                    description: p.description || `High-quality ${p.name} for your electrical and home needs. Verified quality with ISI certification.`,
                    image: p.image,
                    images: [p.image],
                    category: p.category || 'electrical',
                    rating: typeof p.rating === 'string' ? parseFloat(p.rating) : (p.rating || 4.5),
                    reviews: p.reviews || 25,
                    stock: p.stock || 50,
                    specs: {
                        "Material": "Premium Flame-Retardant Grade",
                        "Warranty": "1 Year Replacement Warranty",
                        "Origin": "India",
                        "Certification": "ISI / CE Certified"
                    },
                    warranty: "1 Year Standard Warranty",
                    isFeatured: p.id <= 8
                },
                { upsert: true }
            );
        }
        console.log('✅ Products seeded successfully');

        // 3. Seed Sample Verified Reviews for Product #1 (1 Way Switch) and Product #5 (2 Step Fan Regulator)
        console.log('Seeding sample verified purchase reviews...');

        const sampleCustomerUserIds = [
            'user_seed_1', 'user_seed_2', 'user_seed_3', 'user_seed_4', 'user_seed_5',
            'user_seed_6', 'user_seed_7', 'user_seed_8', 'user_seed_9', 'user_seed_10'
        ];

        // Ensure a dummy delivered order exists for sample customers
        let sampleOrder = await Order.findOne({ userId: 'user_seed_1' });
        if (!sampleOrder) {
            sampleOrder = new Order({
                userId: 'user_seed_1',
                userName: 'Arun Kumar',
                userEmail: 'arun@example.com',
                items: [
                    { id: 1, name: '1 Way Switch', price: 120, quantity: 2 },
                    { id: 5, name: '2 Step Fan Regulator', price: 1720, quantity: 1 }
                ],
                totalAmount: 1960,
                status: 'delivered',
                paymentStatus: 'paid'
            });
            await sampleOrder.save();
        }

        const initialReviews = [
            {
                productId: 1,
                userId: 'user_seed_1',
                userName: 'Arun Kumar',
                userEmail: 'arun@example.com',
                orderId: sampleOrder._id,
                rating: 5,
                title: 'Excellent switch quality',
                comment: 'Very smooth click and durable plastic build quality. Easy to install on standard modular switchboard.',
                images: ['/Images_SVH/1 Way Switch.jpg'],
                verifiedPurchase: true,
                helpfulCount: 18,
                helpfulVotes: ['user_seed_2', 'user_seed_3']
            },
            {
                productId: 1,
                userId: 'user_seed_2',
                userName: 'Priya Sharma',
                userEmail: 'priya@example.com',
                orderId: sampleOrder._id,
                rating: 5,
                title: 'Great value for money',
                comment: 'Installed 10 of these in my new house. Good brightness indicator and flame-retardant material.',
                images: [],
                verifiedPurchase: true,
                helpfulCount: 12,
                helpfulVotes: ['user_seed_1']
            },
            {
                productId: 1,
                userId: 'user_seed_3',
                userName: 'Ramesh V.',
                userEmail: 'ramesh@example.com',
                orderId: sampleOrder._id,
                rating: 4,
                title: 'Good performance, packaging had minor dent',
                comment: 'The switch functions perfectly and easy to wire. Packaging box was slightly compressed during shipping, but item was undamaged.',
                images: [],
                verifiedPurchase: true,
                helpfulCount: 7,
                helpfulVotes: []
            },
            {
                productId: 5,
                userId: 'user_seed_4',
                userName: 'Karthik Raja',
                userEmail: 'karthik@example.com',
                orderId: sampleOrder._id,
                rating: 5,
                title: 'Silent and smooth speed control',
                comment: 'No humming noise on any step setting! Highly energy efficient fan regulator.',
                images: ['/Images_SVH/2 Step Fan Regulator.jpg'],
                verifiedPurchase: true,
                helpfulCount: 24,
                helpfulVotes: ['user_seed_1', 'user_seed_2']
            }
        ];

        for (const rev of initialReviews) {
            await Review.findOneAndUpdate(
                { productId: rev.productId, userId: rev.userId },
                rev,
                { upsert: true }
            );
        }
        console.log('✅ Sample verified purchase reviews seeded');

        // 4. Pre-generate SmartReview AI Summaries for Product #1 and #5
        console.log('Generating SmartReview AI Summaries...');
        await generateReviewSummary(1);
        await generateReviewSummary(5);
        console.log('✅ AI Summaries generated');

        console.log('🚀 All seeding completed successfully!');
        process.exit(0);
    } catch (err) {
        console.error('❌ Seeding error:', err);
        process.exit(1);
    }
}

seed();

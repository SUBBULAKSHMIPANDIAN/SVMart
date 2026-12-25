const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const Product = require('../models/Product');
const Category = require('../models/Category');

const categoryDetails = {
    bathroom: ['Bathroom & Sanitary', '🚿'],
    beauty: ['Beauty & Care', '✨'],
    books: ['Books & Office', '📚'],
    electrical: ['Electrical Essentials', '⚡'],
    electronics: ['Electronics & Tech', '📱'],
    fans: ['Fans & Regulators', '🌀'],
    fashion: ['Fashion & Apparel', '👕'],
    'home-kitchen': ['Home & Kitchen', '🏠'],
    lighting: ['Lighting', '💡'],
    outdoor: ['Outdoor & Garden', '🌿'],
    pipes: ['Pipes & Fittings', '〰️'],
    power: ['Power & Backup', '🔋'],
    pumps: ['Pumps & Motors', '💧'],
    safety: ['Safety Equipment', '🦺'],
    sports: ['Sports & Fitness', '🏃'],
    switches: ['Switches & Sockets', '🔌'],
    tanks: ['Water Tanks', '🛢️'],
    wiring: ['Wires & Cables', '🧵']
};

async function seedCatalog() {
    const productsPath = path.join(__dirname, '../products.json');
    const sourceProducts = JSON.parse(fs.readFileSync(productsPath, 'utf8'));
    const operations = sourceProducts.map((product) => {
        const normalized = {
            ...product,
            id: Number(product.id),
            name: String(product.name || '').trim(),
            brand: product.brand || 'Sree Vinayaka Hardwares',
            price: Number(product.price) || 0,
            originalPrice: Number(product.originalPrice) || Number(product.price) || 0,
            image: product.image || '',
            images: Array.isArray(product.images) && product.images.length ? product.images : (product.image ? [product.image] : []),
            category: String(product.category || 'electrical'),
            rating: Number(product.rating) || 0,
            reviews: Number(product.reviews) || 0,
            stock: Number.isFinite(Number(product.stock)) ? Number(product.stock) : 50,
            specs: product.specs && typeof product.specs === 'object' ? product.specs : {},
            warranty: product.warranty || '1 Year Warranty',
            isFeatured: Boolean(product.isFeatured)
        };
        return { updateOne: { filter: { id: normalized.id }, update: { $set: normalized }, upsert: true } };
    });

    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
    const productResult = await Product.bulkWrite(operations, { ordered: false });
    const counts = sourceProducts.reduce((map, product) => {
        map[product.category || 'electrical'] = (map[product.category || 'electrical'] || 0) + 1;
        return map;
    }, {});

    const categoryOperations = Object.entries(counts).map(([id, itemCount]) => {
        const [name, icon] = categoryDetails[id] || [id.replace(/[-_]/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()), '🛍️'];
        return { updateOne: { filter: { id }, update: { $set: { id, name, icon, itemCount, description: `Browse ${name.toLowerCase()} from the Sree Vinayaka Hardwares catalog.` } }, upsert: true } };
    });
    const categoryResult = await Category.bulkWrite(categoryOperations, { ordered: false });

    console.log(`Catalog sync complete: ${sourceProducts.length} products, ${Object.keys(counts).length} categories.`);
    console.log(`Product upserts: ${productResult.upsertedCount + productResult.modifiedCount}; category upserts: ${categoryResult.upsertedCount + categoryResult.modifiedCount}.`);
    await mongoose.disconnect();
}

seedCatalog().catch(async (error) => {
    console.error('Catalog sync failed:', error.message);
    if (mongoose.connection.readyState) await mongoose.disconnect();
    process.exitCode = 1;
});

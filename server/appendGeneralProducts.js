const fs = require('fs');
const path = require('path');

const generalProducts = [
    // Electronics & Tech
    {
        id: 201,
        name: "Apple iPhone 15 Pro 256GB (Natural Titanium)",
        price: 134900,
        originalPrice: 144900,
        description: "Forged in titanium with A17 Pro chip, customizable Action button, and versatile 48MP main camera system.",
        image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=600&auto=format&fit=crop&q=80",
        category: "electronics",
        rating: 4.8,
        reviews: 1420,
        stock: 25,
        specs: { "Display": "6.1\" Super Retina XDR OLED 120Hz", "Processor": "A17 Pro", "Camera": "48MP Main + 12MP Ultra Wide", "Material": "Grade 5 Titanium" },
        brand: "Apple",
        isFeatured: true
    },
    {
        id: 202,
        name: "Sony WH-1000XM5 Wireless Noise Canceling Headphones",
        price: 29990,
        originalPrice: 34990,
        description: "Industry-leading noise canceling with two processors and 8 microphones. Magnificent sound quality engineered with Auto NC Optimizer.",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80",
        category: "electronics",
        rating: 4.7,
        reviews: 890,
        stock: 40,
        specs: { "Battery": "30 Hours Playtime", "Noise Cancellation": "Dual Processor Auto NC", "Driver": "30mm Precision Driver", "Weight": "250g" },
        brand: "Sony",
        isFeatured: true
    },
    {
        id: 203,
        name: "Samsung Galaxy Watch 6 Classic 47mm",
        price: 36999,
        originalPrice: 40999,
        description: "Timeless design with rotating bezel, personalized HR zone monitoring, and advanced sleep tracking.",
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80",
        category: "electronics",
        rating: 4.6,
        reviews: 512,
        stock: 30,
        specs: { "Display": "1.5\" Sapphire Crystal Super AMOLED", "Bezel": "Physical Rotating Bezel", "Sensors": "BioActive Sensor (ECG, BIA)", "Water Resistance": "5ATM + IP68" },
        brand: "Samsung",
        isFeatured: true
    },
    {
        id: 204,
        name: "Apple MacBook Air M3 15-inch",
        price: 154900,
        originalPrice: 164900,
        description: "Incredibly thin and fast laptop powered by the M3 chip. Up to 18 hours of battery life with Liquid Retina display.",
        image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&auto=format&fit=crop&q=80",
        category: "electronics",
        rating: 4.9,
        reviews: 630,
        stock: 18,
        specs: { "Chip": "Apple M3 (8-core CPU, 10-core GPU)", "RAM": "16GB Unified Memory", "Storage": "512GB SSD", "Display": "15.3\" Liquid Retina" },
        brand: "Apple"
    },

    // Fashion & Apparel
    {
        id: 205,
        name: "Men's Premium Slim-Fit Denim Jacket",
        price: 2499,
        originalPrice: 3999,
        description: "Classic blue denim jacket crafted from 100% heavy cotton with brass button detailing.",
        image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600&auto=format&fit=crop&q=80",
        category: "fashion",
        rating: 4.4,
        reviews: 310,
        stock: 60,
        specs: { "Fabric": "100% Cotton Denim", "Fit": "Slim Fit", "Pockets": "4 Pockets", "Care": "Machine Wash" },
        brand: "UrbanStyle",
        isFeatured: true
    },
    {
        id: 206,
        name: "Nike Air Zoom Pegasus 40 Running Shoes",
        price: 11895,
        originalPrice: 13995,
        description: "Neutral support running shoe with responsive Nike React foam and dual Zoom Air units for a smooth ride.",
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80",
        category: "fashion",
        rating: 4.7,
        reviews: 940,
        stock: 45,
        specs: { "Upper": "Single-layer Mesh", "Cushioning": "Nike React + Zoom Air", "Use": "Road Running", "Weight": "285g" },
        brand: "Nike",
        isFeatured: true
    },
    {
        id: 207,
        name: "Women's Floral Chiffon Maxi Dress",
        price: 3299,
        originalPrice: 4999,
        description: "Elegant floral print maxi dress featuring a elasticated waistline and lightweight breathable lining.",
        image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&auto=format&fit=crop&q=80",
        category: "fashion",
        rating: 4.5,
        reviews: 215,
        stock: 35,
        specs: { "Material": "100% Soft Chiffon", "Pattern": "Botanical Floral", "Length": "Ankle Length", "Occasion": "Casual / Evening" },
        brand: "VogueElegance"
    },

    // Home & Kitchen
    {
        id: 208,
        name: "Ninja Air Fryer XL 5.5L Digital Touchscreen",
        price: 14990,
        originalPrice: 18990,
        description: "Air fry with up to 75% less fat than traditional frying methods. 5 programmable cooking functions.",
        image: "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=600&auto=format&fit=crop&q=80",
        category: "home-kitchen",
        rating: 4.8,
        reviews: 1120,
        stock: 30,
        specs: { "Capacity": "5.5 Liters", "Power": "1750 Watts", "Coating": "Ceramic Non-Stick", "Functions": "Air Fry, Air Roast, Bake, Reheat, Dehydrate" },
        brand: "Ninja",
        isFeatured: true
    },
    {
        id: 209,
        name: "De'Longhi Dedica Pump Espresso Coffee Machine",
        price: 22500,
        originalPrice: 26990,
        description: "15-bar professional pressure barista coffee machine with adjustable milk frother wand.",
        image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=600&auto=format&fit=crop&q=80",
        category: "home-kitchen",
        rating: 4.6,
        reviews: 480,
        stock: 20,
        specs: { "Pressure": "15 Bar", "Body": "Stainless Steel", "Heating": "Thermoblock System", "Water Tank": "1.1L Removable" },
        brand: "De'Longhi"
    },
    {
        id: 210,
        name: "Ergonomic Mesh High-Back Executive Chair",
        price: 12490,
        originalPrice: 16990,
        description: "Breathable Korean mesh backrest with adjustable lumbar support, 3D armrests, and heavy-duty chrome base.",
        image: "https://images.unsplash.com/photo-1580481072645-022f9a6d83d0?w=600&auto=format&fit=crop&q=80",
        category: "home-kitchen",
        rating: 4.5,
        reviews: 740,
        stock: 50,
        specs: { "Mesh": "High-Grade Breathable Mesh", "Mechanism": "Synchro-Tilt Lock", "Base": "Class 4 Gas Lift", "Warranty": "3 Years" },
        brand: "ErgoComfort"
    },

    // Beauty & Grooming
    {
        id: 211,
        name: "The Ordinary Niacinamide 10% + Zinc 1% Serum 30ml",
        price: 700,
        originalPrice: 850,
        description: "High-strength vitamin and mineral blemish formula designed to reduce skin blemishes and congestion.",
        image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&auto=format&fit=crop&q=80",
        category: "beauty",
        rating: 4.7,
        reviews: 2450,
        stock: 100,
        specs: { "Volume": "30 ml", "Skin Type": "All / Blemish-prone", "Key Ingredients": "10% Niacinamide, 1% Zinc PCA", "Formulation": "Water-based Serum" },
        brand: "The Ordinary",
        isFeatured: true
    },
    {
        id: 212,
        name: "Philips Multigroom Series 7000 18-in-1 All-in-One Trimmer",
        price: 4295,
        originalPrice: 5495,
        description: "Self-sharpening DualCut blades with 18 tools for face, hair, and body grooming. Up to 5 hours runtime.",
        image: "https://images.unsplash.com/photo-1621607512214-68297480165e?w=600&auto=format&fit=crop&q=80",
        category: "beauty",
        rating: 4.6,
        reviews: 1320,
        stock: 45,
        specs: { "Blades": "Self-sharpening Stainless Steel", "Battery": "Lithium-ion 5 Hrs", "Waterproof": "100% Showerproof", "Attachments": "18 Premium Guards" },
        brand: "Philips"
    },

    // Sports & Fitness
    {
        id: 213,
        name: "Decathlon 6mm Anti-Slip TPE Eco Yoga Mat",
        price: 1499,
        originalPrice: 1999,
        description: "Eco-friendly non-toxic TPE yoga mat with dual-side texture grip and carrying strap.",
        image: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600&auto=format&fit=crop&q=80",
        category: "sports",
        rating: 4.6,
        reviews: 820,
        stock: 75,
        specs: { "Thickness": "6 mm", "Material": "100% Recyclable TPE", "Dimensions": "183cm x 61cm", "Weight": "900g" },
        brand: "Decathlon",
        isFeatured: true
    },
    {
        id: 214,
        name: "Flexbell Quick-Adjust Dumbbell Set 24kg",
        price: 18990,
        originalPrice: 24990,
        description: "Replaces 15 pairs of weights. Simply turn dial to adjust from 2.5kg to 24kg instantly.",
        image: "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=600&auto=format&fit=crop&q=80",
        category: "sports",
        rating: 4.8,
        reviews: 390,
        stock: 25,
        specs: { "Weight Range": "2.5kg to 24kg", "Increments": "15 Weight Settings", "Plates": "Thermoplastic Coated Steel", "Mechanism": "Dial Selector" },
        brand: "Flexbell"
    },

    // Books & Office
    {
        id: 215,
        name: "Atomic Habits by James Clear (Hardcover Edition)",
        price: 699,
        originalPrice: 899,
        description: "An easy and proven way to build good habits and break bad ones. Millions of copies sold worldwide.",
        image: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80",
        category: "books",
        rating: 4.9,
        reviews: 5800,
        stock: 120,
        specs: { "Author": "James Clear", "Format": "Hardcover", "Pages": "320 Pages", "Publisher": "Penguin Business" },
        brand: "Penguin",
        isFeatured: true
    },
    {
        id: 216,
        name: "Lamy Safari Matte Charcoal Fountain Pen (Medium Nib)",
        price: 2650,
        originalPrice: 2990,
        description: "Iconic ergonomic German design with flexible metal clip and polished steel nib.",
        image: "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?w=600&auto=format&fit=crop&q=80",
        category: "books",
        rating: 4.7,
        reviews: 410,
        stock: 50,
        specs: { "Nib": "Medium Steel Nib", "Body": "ABS Plastic", "Ink System": "Cartridge / Converter", "Origin": "Heidelberg, Germany" },
        brand: "Lamy"
    }
];

// Append to server/products.json
const productsJsonPath = path.join(__dirname, 'products.json');
let existing = [];
if (fs.existsSync(productsJsonPath)) {
    existing = JSON.parse(fs.readFileSync(productsJsonPath, 'utf8'));
}

// Remove any existing id conflict
const existingIds = new Set(existing.map(p => p.id));
const newToAdd = generalProducts.filter(p => !existingIds.has(p.id));

const combined = [...newToAdd, ...existing];
fs.writeFileSync(productsJsonPath, JSON.stringify(combined, null, 2), 'utf8');

console.log(`✅ Appended ${newToAdd.length} general e-commerce products. Total catalog size: ${combined.length}`);

const fs = require('fs');
const path = require('path');

const newProducts = [
  // ── Electronics & Tech ──
  {
    id: 217,
    name: 'Samsung Galaxy S24 Ultra 5G (512GB, Titanium Gray)',
    price: 139999,
    originalPrice: 149999,
    category: 'electronics',
    image: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=600&auto=format&fit=crop&q=80',
    description: 'Galaxy AI is here. 200MP camera, built-in S Pen, Titanium frame, and Snapdragon 8 Gen 3 for Galaxy processor.',
    rating: 4.9,
    reviews: 142,
    stock: 45
  },
  {
    id: 218,
    name: 'Sony Bravia 65" 4K Ultra HD Smart Google TV',
    price: 94990,
    originalPrice: 119990,
    category: 'electronics',
    image: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=600&auto=format&fit=crop&q=80',
    description: 'Cognitive Processor XR, Dolby Vision Atmos, Triluminos Pro display, and Motionflow XR 200 for gaming and movies.',
    rating: 4.8,
    reviews: 98,
    stock: 20
  },
  {
    id: 219,
    name: 'Apple iPad Air 11-inch (M2 Chip, Wi-Fi 128GB - Space Gray)',
    price: 59900,
    originalPrice: 64900,
    category: 'electronics',
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=600&auto=format&fit=crop&q=80',
    description: 'Supercharged by Apple M2 chip. Liquid Retina display, 12MP landscape front camera, Wi-Fi 6E, and Apple Pencil Pro support.',
    rating: 4.9,
    reviews: 76,
    stock: 35
  },
  {
    id: 220,
    name: 'Marshall Stanmore III Wireless Bluetooth Speaker (Black)',
    price: 31999,
    originalPrice: 35999,
    category: 'electronics',
    image: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?w=600&auto=format&fit=crop&q=80',
    description: 'Iconic home audio speaker with wider soundstage, Bluetooth 5.2, signature analog control knobs, and eco-friendly build.',
    rating: 4.7,
    reviews: 53,
    stock: 18
  },
  {
    id: 221,
    name: 'ASUS ROG Zephyrus G16 Gaming Laptop (Intel i9, RTX 4070, OLED)',
    price: 214990,
    originalPrice: 239990,
    category: 'electronics',
    image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&auto=format&fit=crop&q=80',
    description: 'Ultra-thin CNC aluminum gaming laptop with 16" 240Hz ROG Nebula OLED display, Intel Core Ultra 9, and NVIDIA RTX 4070.',
    rating: 4.9,
    reviews: 38,
    stock: 12
  },

  // ── Fashion & Apparel ──
  {
    id: 222,
    name: 'Ray-Ban Aviator Classic Gold Sunglasses (G-15 Green Lens)',
    price: 10890,
    originalPrice: 12290,
    category: 'fashion',
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=600&auto=format&fit=crop&q=80',
    description: 'Timeless original Aviators designed in 1937. Gold metal frame with crystal G-15 polarized green lenses.',
    rating: 4.8,
    reviews: 112,
    stock: 50
  },
  {
    id: 223,
    name: 'Levi\'s 501 Original Straight Fit Men\'s Denim Jeans',
    price: 4499,
    originalPrice: 5999,
    category: 'fashion',
    image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600&auto=format&fit=crop&q=80',
    description: 'The iconic straight fit with signature button fly. 100% non-stretch cotton denim for authentic vintage style.',
    rating: 4.6,
    reviews: 210,
    stock: 80
  },
  {
    id: 224,
    name: 'Fossil Gen 6 Touchscreen Smartwatch (Stainless Steel Strap)',
    price: 23995,
    originalPrice: 27995,
    category: 'fashion',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80',
    description: 'Powered by Snapdragon 4100+ with 2x faster charging, SpO2 blood oxygen sensor, heart rate tracking, and Google Wear OS.',
    rating: 4.5,
    reviews: 84,
    stock: 30
  },
  {
    id: 225,
    name: 'Adidas Ultraboost Light Running Shoes (Core Black)',
    price: 18999,
    originalPrice: 20999,
    category: 'fashion',
    image: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=600&auto=format&fit=crop&q=80',
    description: 'Our lightest Ultraboost ever. Features Light BOOST midsole cushioning and Continental™ rubber outsole.',
    rating: 4.8,
    reviews: 165,
    stock: 40
  },
  {
    id: 226,
    name: 'Zara Tailored Textured Blazer Coat (Camel Tan)',
    price: 8990,
    originalPrice: 10990,
    category: 'fashion',
    image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=600&auto=format&fit=crop&q=80',
    description: 'Structured wool-blend blazer featuring notch lapels, front flap pockets, and single-breasted button fastening.',
    rating: 4.7,
    reviews: 42,
    stock: 25
  },

  // ── Home & Kitchen ──
  {
    id: 227,
    name: 'Instant Pot Duo 7-in-1 Electric Pressure Cooker (6 Litre)',
    price: 9999,
    originalPrice: 12999,
    category: 'home-kitchen',
    image: 'https://images.unsplash.com/photo-1544233726-9f1d2b27be8b?w=600&auto=format&fit=crop&q=80',
    description: 'Replaces 7 kitchen appliances: Pressure cooker, slow cooker, rice cooker, steamer, sauté pan, yogurt maker, and warmer.',
    rating: 4.9,
    reviews: 320,
    stock: 65
  },
  {
    id: 228,
    name: 'Nespresso Vertuo Plus Coffee & Espresso Machine (Piano Black)',
    price: 19999,
    originalPrice: 24999,
    category: 'home-kitchen',
    image: 'https://images.unsplash.com/photo-1517668808822-9ebe02f2a698?w=600&auto=format&fit=crop&q=80',
    description: 'Centrifusion technology for rich crema in 5 cup sizes. Automatic blend recognition via capsule barcode scanning.',
    rating: 4.8,
    reviews: 94,
    stock: 22
  },
  {
    id: 229,
    name: 'Dyson V15 Detect Cordless Vacuum Cleaner (Nickel/Yellow)',
    price: 65900,
    originalPrice: 72900,
    category: 'home-kitchen',
    image: 'https://images.unsplash.com/photo-1558317374-067fb5f30001?w=600&auto=format&fit=crop&q=80',
    description: 'Laser reveals microscopic dust. Piezo sensor counts particle sizes and automatically adapts suction power.',
    rating: 4.9,
    reviews: 88,
    stock: 15
  },
  {
    id: 230,
    name: 'Philips Air Purifier Series 3000i (Filters 99.97% Allergens)',
    price: 24995,
    originalPrice: 29995,
    category: 'home-kitchen',
    image: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600&auto=format&fit=crop&q=80',
    description: 'HEPA and Active Carbon filter removes PM2.5, viruses, pollen, and odor. Connects to Air+ smart smartphone app.',
    rating: 4.7,
    reviews: 130,
    stock: 35
  },

  // ── Beauty & Personal Care ──
  {
    id: 231,
    name: 'Estée Lauder Advanced Night Repair Synchronized Serum (50ml)',
    price: 9500,
    originalPrice: 10500,
    category: 'beauty',
    image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=600&auto=format&fit=crop&q=80',
    description: '#1 anti-aging serum with Chronolux™ Power Signal technology. Deep hydration, radiance, and line reduction.',
    rating: 4.9,
    reviews: 215,
    stock: 45
  },
  {
    id: 232,
    name: 'Dior Sauvage Eau De Parfum Spray (100ml)',
    price: 14500,
    originalPrice: 16000,
    category: 'beauty',
    image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600&auto=format&fit=crop&q=80',
    description: 'Sensual fragrance blending spicy Calabrian bergamot with Papua New Guinean vanilla absolute.',
    rating: 4.9,
    reviews: 310,
    stock: 55
  },
  {
    id: 233,
    name: 'Dyson Supersonic Hair Dryer (Iron/Fuchsia)',
    price: 38900,
    originalPrice: 42900,
    category: 'beauty',
    image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=600&auto=format&fit=crop&q=80',
    description: 'Fast drying with intelligent heat control to prevent extreme heat damage and protect hair shine.',
    rating: 4.8,
    reviews: 140,
    stock: 20
  },

  // ── Sports & Fitness ──
  {
    id: 234,
    name: 'Garmin Forerunner 265 GPS Running Smartwatch (AMOLED Display)',
    price: 49990,
    originalPrice: 54990,
    category: 'sports',
    image: 'https://images.unsplash.com/photo-1510017803434-a899398421b3?w=600&auto=format&fit=crop&q=80',
    description: 'Vibrant touchscreen AMOLED display with training readiness scores, wrist-based running dynamics, and 13-day battery life.',
    rating: 4.9,
    reviews: 67,
    stock: 25
  },
  {
    id: 235,
    name: 'Schwinn IC4 Indoor Fitness Exercise Cycling Bike',
    price: 79999,
    originalPrice: 89999,
    category: 'sports',
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80',
    description: 'Smooth 100 magnetic resistance levels. Compatible with Peloton, JRNY, and Zwift fitness apps via Bluetooth.',
    rating: 4.8,
    reviews: 58,
    stock: 14
  },
  {
    id: 236,
    name: 'TRX All-In-One Bodyweight Suspension Trainer Gym Kit',
    price: 14999,
    originalPrice: 17999,
    category: 'sports',
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600&auto=format&fit=crop&q=80',
    description: 'Full body workout system anywhere. Carabiner tested up to 700 lbs, door anchor, and training guide app access.',
    rating: 4.9,
    reviews: 180,
    stock: 60
  },

  // ── Books & Office ──
  {
    id: 237,
    name: 'Thinking, Fast and Slow by Daniel Kahneman (Hardcover)',
    price: 899,
    originalPrice: 1199,
    category: 'books',
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
    description: 'Nobel Prize winner Daniel Kahneman takes us on a groundbreaking tour of the mind and explains the two systems that drive the way we think.',
    rating: 4.8,
    reviews: 490,
    stock: 100
  },
  {
    id: 238,
    name: 'The Psychology of Money by Morgan Housel',
    price: 399,
    originalPrice: 599,
    category: 'books',
    image: 'https://images.unsplash.com/photo-1592496431122-2349e0fbc666?w=600&auto=format&fit=crop&q=80',
    description: 'Timeless lessons on wealth, greed, and happiness doing well with money has a little to do with how smart you are and a lot to do with how you behave.',
    rating: 4.9,
    reviews: 620,
    stock: 120
  },

  // ── Smart Home & Electricals ──
  {
    id: 239,
    name: 'Philips Hue Smart Bridge & 3 Color LED Bulbs Starter Kit',
    price: 13999,
    originalPrice: 16999,
    category: 'switches',
    image: 'https://images.unsplash.com/photo-1550985616-10810253b84d?w=600&auto=format&fit=crop&q=80',
    description: '16 million colors with Alexa, Google Assistant, and Apple HomeKit voice integration. Schedule light scenes from anywhere.',
    rating: 4.8,
    reviews: 145,
    stock: 40
  },
  {
    id: 240,
    name: 'Google Nest Wi-Fi Smart Learning Thermostat (Stainless Steel)',
    price: 21990,
    originalPrice: 24990,
    category: 'switches',
    image: 'https://images.unsplash.com/photo-1558002038-1055907df827?w=600&auto=format&fit=crop&q=80',
    description: 'Learns the temperatures you like and programs itself in a week. Automatically turns itself down when you leave to save energy.',
    rating: 4.7,
    reviews: 82,
    stock: 25
  }
];

const productsPath = path.join(__dirname, 'products.json');
try {
  let existing = [];
  if (fs.existsSync(productsPath)) {
    existing = JSON.parse(fs.readFileSync(productsPath, 'utf8'));
  }

  // Filter out duplicates by id
  const existingIds = new Set(existing.map(p => parseInt(p.id)));
  const toAdd = newProducts.filter(p => !existingIds.has(p.id));

  const updated = [...existing, ...toAdd];
  fs.writeFileSync(productsPath, JSON.stringify(updated, null, 2), 'utf8');
  console.log(`Successfully added ${toAdd.length} new items to products.json. Total count: ${updated.length}`);
} catch (err) {
  console.error('Error adding products:', err);
}

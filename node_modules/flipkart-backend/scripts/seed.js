// scripts/seed.js  —  Run: node scripts/seed.js
require('dotenv').config({ path: '../.env' });
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const User     = require('../models/User');
const Product  = require('../models/Product');
const { Category, Coupon } = require('../models/index');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/flipkart_clone';

const categories = [
  { name:'Electronics', slug:'electronics', emoji:'📱', sortOrder:1 },
  { name:'Fashion',     slug:'fashion',     emoji:'👗', sortOrder:2 },
  { name:'Home',        slug:'home',        emoji:'🏠', sortOrder:3 },
  { name:'Appliances',  slug:'appliances',  emoji:'🏘️', sortOrder:4 },
  { name:'Beauty',      slug:'beauty',      emoji:'💄', sortOrder:5 },
  { name:'Toys',        slug:'toys',        emoji:'🧸', sortOrder:6 },
  { name:'Sports',      slug:'sports',      emoji:'⚽', sortOrder:7 },
];

const coupons = [
  { code:'FKFIRST50', description:'50% off on first purchase', type:'percent', value:50, maxDiscount:500, minOrderValue:499,  validTill: new Date('2026-12-31') },
  { code:'HDFC10',    description:'10% off on HDFC Cards',     type:'percent', value:10, maxDiscount:1000,minOrderValue:999,  validTill: new Date('2026-12-31') },
  { code:'FLAT200',   description:'₹200 off on ₹999+',         type:'flat',    value:200,maxDiscount:200, minOrderValue:999,  validTill: new Date('2026-12-31') },
  { code:'SAVE500',   description:'₹500 off on ₹2999+',        type:'flat',    value:500,maxDiscount:500, minOrderValue:2999, validTill: new Date('2026-12-31') },
];

async function seed() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB');

  // Clear
  await Promise.all([
    User.deleteMany({}), Product.deleteMany({}),
    Category.deleteMany({}), Coupon.deleteMany({}),
  ]);
  console.log('Cleared existing data');

  // Categories
  const cats     = await Category.insertMany(categories);
  const catMap   = Object.fromEntries(cats.map(c => [c.slug, c._id]));
  console.log('✅  Categories seeded:', cats.length);

  // Admin user
  const admin = await User.create({
    name: 'Admin User', email: 'admin@flipkart.com',
    phone: '9000000000', password: 'admin123',
    role: 'admin', isVerified: true,
  });
  console.log('✅  Admin created: admin@flipkart.com / admin123');

  // Regular user
  await User.create({
    name: 'Rahul Kumar', email: 'rahul@example.com',
    phone: '9876543210', password: 'rahul123',
    role: 'user', isVerified: true,
    addresses: [{
      label:'Home', fullName:'Rahul Kumar', phone:'9876543210',
      line1:'42 Sector 14', city:'Gurugram', state:'Haryana', pincode:'122001', isDefault:true,
    }],
    plusCoins: 250,
  });
  console.log('✅  Test user: rahul@example.com / rahul123');

  // Products
  const products = [
    { name:'Samsung Galaxy S24 Ultra 5G (12GB/256GB)', brand:'Samsung', category:catMap['electronics'], price:89999, mrp:109999, stock:10, emoji:'📱', assured:true, isFeatured:true,
      description:'The ultimate Samsung flagship with S-Pen and 200MP camera system.',
      images:[{url:'https://picsum.photos/seed/s24/400/400',alt:'Samsung S24 Ultra'}],
      specs:{Display:"6.8\" Dynamic AMOLED",Processor:"Snapdragon 8 Gen 3",RAM:"12GB",Storage:"256GB",Battery:"5000mAh",Camera:"200MP"},
      ratings:{average:4.5,count:2341}, tags:['smartphone','samsung','5g','flagship'] },

    { name:'Apple iPhone 15 Pro Max 256GB Natural Titanium', brand:'Apple', category:catMap['electronics'], price:134900, mrp:159900, stock:5, emoji:'📱', assured:true, isFeatured:true,
      description:"Apple's most advanced iPhone with titanium design and A17 Pro chip.",
      images:[{url:'https://picsum.photos/seed/iphone15/400/400',alt:'iPhone 15 Pro Max'}],
      specs:{Display:"6.7\" Super Retina XDR",Processor:"A17 Pro",RAM:"8GB",Storage:"256GB",Battery:"4422mAh",Camera:"48MP"},
      ratings:{average:4.7,count:5678}, tags:['iphone','apple','smartphone','5g'] },

    { name:'Sony WH-1000XM5 Wireless Noise Cancelling Headphones', brand:'Sony', category:catMap['electronics'], price:24990, mrp:34990, stock:20, emoji:'🎧', assured:true,
      description:'Industry-leading noise cancellation with exceptional sound quality.',
      images:[{url:'https://picsum.photos/seed/sony-wh/400/400',alt:'Sony WH-1000XM5'}],
      specs:{Driver:"30mm",Frequency:"4Hz-40kHz",Battery:"30 hours",Bluetooth:"5.2",Weight:"250g"},
      ratings:{average:4.6,count:1234}, tags:['headphones','sony','wireless','noise-cancelling'] },

    { name:'LG 55 Inch 4K Ultra HD Smart OLED TV', brand:'LG', category:catMap['electronics'], price:74990, mrp:99990, stock:8, emoji:'📺', assured:true, isFeatured:true,
      description:'Stunning OLED display with perfect blacks and vibrant colors.',
      images:[{url:'https://picsum.photos/seed/lg-tv/400/400',alt:'LG OLED TV'}],
      specs:{Display:"55\" OLED 4K",Refresh:"120Hz",HDR:"Dolby Vision",Ports:"4x HDMI",OS:"webOS"},
      ratings:{average:4.4,count:876}, tags:['tv','oled','lg','4k','smart-tv'] },

    { name:'Dell XPS 15 9530 Intel Core i7 13th Gen Laptop', brand:'Dell', category:catMap['electronics'], price:134990, mrp:159990, stock:6, emoji:'💻', assured:true,
      description:'Premium thin & light laptop with OLED display and RTX 4060.',
      images:[{url:'https://picsum.photos/seed/dell-xps/400/400',alt:'Dell XPS 15'}],
      specs:{Processor:"i7-13700H",RAM:"16GB DDR5",Storage:"512GB SSD",Display:"15.6\" OLED",GPU:"RTX 4060",Battery:"86Wh"},
      ratings:{average:4.3,count:543}, tags:['laptop','dell','xps','i7','gaming'] },

    { name:'OnePlus 12R 5G (16GB RAM, 256GB)', brand:'OnePlus', category:catMap['electronics'], price:39999, mrp:44999, stock:20, emoji:'📱', assured:true,
      description:'Flagship performance at mid-range price with massive 5500mAh battery.',
      images:[{url:'https://picsum.photos/seed/op12r/400/400',alt:'OnePlus 12R'}],
      specs:{Display:"6.78\" AMOLED 120Hz",Processor:"Snapdragon 8 Gen 2",RAM:"16GB",Storage:"256GB",Battery:"5500mAh",Camera:"50MP"},
      ratings:{average:4.4,count:3456}, tags:['oneplus','smartphone','5g','flagship'] },

    { name:'Nike Air Max 270 React Running Shoes', brand:'Nike', category:catMap['fashion'], price:9995, mrp:14995, stock:30, emoji:'👟', assured:false,
      description:'All-day comfort with Air Max cushioning and React foam midsole.',
      images:[{url:'https://picsum.photos/seed/nike-270/400/400',alt:'Nike Air Max 270'}],
      specs:{Material:"Mesh Upper",Sole:"React Foam",Closure:"Lace-up",Weight:"290g"},
      ratings:{average:4.4,count:3210}, tags:['shoes','nike','running','airmax'] },

    { name:"Levi's 511 Slim Fit Men's Jeans", brand:"Levi's", category:catMap['fashion'], price:2499, mrp:3999, stock:50, emoji:'👖', assured:false,
      description:"Classic slim fit jeans offering everyday style and all-day comfort.",
      images:[{url:'https://picsum.photos/seed/levis-511/400/400',alt:"Levi's 511"}],
      specs:{Fit:"Slim",Material:"98% Cotton 2% Elastane",Rise:"Mid Rise"},
      ratings:{average:4.3,count:7654}, tags:['jeans','levis','men','fashion'] },

    { name:'Adidas Ultraboost 22 Running Shoes', brand:'Adidas', category:catMap['fashion'], price:12999, mrp:17999, stock:15, emoji:'👟', assured:true,
      description:'Energy-returning Boost midsole for the best run of your life.',
      images:[{url:'https://picsum.photos/seed/adidas-ub/400/400',alt:'Adidas Ultraboost'}],
      specs:{Upper:"Primeknit+",Sole:"Boost + Continental",Weight:"310g"},
      ratings:{average:4.5,count:2109}, tags:['shoes','adidas','running','boost'] },

    { name:'IKEA KALLAX Shelving Unit 4x2 White', brand:'IKEA', category:catMap['home'], price:7999, mrp:9999, stock:12, emoji:'🪑', assured:false,
      description:'Versatile shelving unit for books, storage boxes, and much more.',
      images:[{url:'https://picsum.photos/seed/ikea-kallax/400/400',alt:'IKEA KALLAX'}],
      specs:{Dimensions:"77x147cm",Compartments:"8",Material:"Particleboard",MaxLoad:"13kg per compartment"},
      ratings:{average:4.5,count:4320}, tags:['furniture','ikea','shelving','storage'] },

    { name:'Philips Air Fryer HD9252/90 1400W 4.1L', brand:'Philips', category:catMap['appliances'], price:7995, mrp:11995, stock:18, emoji:'🍳', assured:true,
      description:'Fry, bake, grill and roast with up to 90% less fat.',
      images:[{url:'https://picsum.photos/seed/philips-af/400/400',alt:'Philips Air Fryer'}],
      specs:{Capacity:"4.1L",Power:"1400W",Temperature:"80-200°C",Timer:"60 min"},
      ratings:{average:4.4,count:8765}, tags:['airfryer','philips','kitchen','appliance'] },

    { name:'Dyson V15 Detect Absolute Cordless Vacuum', brand:'Dyson', category:catMap['appliances'], price:52900, mrp:62900, stock:7, emoji:'🧹', assured:true,
      description:'Reveals hidden dust with laser technology and HEPA filtration.',
      images:[{url:'https://picsum.photos/seed/dyson-v15/400/400',alt:'Dyson V15'}],
      specs:{Suction:"230AW",Battery:"60 min",Bin:"0.77L",Filtration:"HEPA"},
      ratings:{average:4.6,count:987}, tags:['vacuum','dyson','cordless','cleaning'] },

    { name:"L'Oreal Paris Revitalift Hyaluronic Acid Serum", brand:"L'Oreal", category:catMap['beauty'], price:699, mrp:1299, stock:100, emoji:'💄', assured:false,
      description:'Visibly plumper skin and reduced wrinkles in 1 week with 1.5% pure HA.',
      images:[{url:'https://picsum.photos/seed/loreal-serum/400/400',alt:"L'Oreal Serum"}],
      specs:{Volume:"30ml",SkinType:"All",KeyIngredient:"Hyaluronic Acid 1.5%"},
      ratings:{average:4.3,count:12453}, tags:['skincare','loreal','serum','beauty'] },

    { name:'LEGO Technic Bugatti Chiron 42083 (3599 Pieces)', brand:'LEGO', category:catMap['toys'], price:28999, mrp:34999, stock:10, emoji:'🧩', assured:true, isFeatured:true,
      description:'Build the iconic Bugatti Chiron in incredible 1:8 scale detail.',
      images:[{url:'https://picsum.photos/seed/lego-bugatti/400/400',alt:'LEGO Bugatti'}],
      specs:{Pieces:"3599",Age:"16+",Scale:"1:8",Dimensions:"55x25x16cm"},
      ratings:{average:4.8,count:4321}, tags:['lego','technic','bugatti','toys'] },

    { name:'Nivia Storm Football Size 5', brand:'Nivia', category:catMap['sports'], price:1299, mrp:2199, stock:35, emoji:'⚽', assured:false,
      description:'Match quality football with durable PU exterior for all surfaces.',
      images:[{url:'https://picsum.photos/seed/nivia-fb/400/400',alt:'Nivia Football'}],
      specs:{Size:"5",Material:"PU Leather",Panels:"32",Weight:"410-450g"},
      ratings:{average:4.2,count:3421}, tags:['football','nivia','sports','outdoor'] },

    { name:'Atomberg Renesa+ 1200mm BLDC Ceiling Fan', brand:'Atomberg', category:catMap['appliances'], price:3499, mrp:5499, stock:25, emoji:'🌀', assured:true,
      description:'Save up to 65% electricity with industry-leading BLDC motor technology.',
      images:[{url:'https://picsum.photos/seed/atomberg/400/400',alt:'Atomberg Fan'}],
      specs:{Speed:"300 RPM",Power:"28W",Sweep:"1200mm",Remote:"Included"},
      ratings:{average:4.6,count:9870}, tags:['fan','ceiling-fan','atomberg','energy-saving'] },
  ];

  const insertedProds = await Product.insertMany(products);
  console.log('✅  Products seeded:', insertedProds.length);

  // Coupons
  await Coupon.insertMany(coupons);
  console.log('✅  Coupons seeded:', coupons.length);

  console.log('\n🎉  Database seeded successfully!');
  console.log('────────────────────────────────────────');
  console.log('Admin  → admin@flipkart.com  / admin123');
  console.log('User   → rahul@example.com  / rahul123');
  console.log('────────────────────────────────────────');
  process.exit(0);
}

seed().catch(err => { console.error('Seed error:', err); process.exit(1); });

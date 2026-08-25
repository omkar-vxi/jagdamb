import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Offer from '../models/Offer.js';
import Review from '../models/Review.js';
import Store from '../models/Store.js';
import { getProductImage, categoryImageMap } from './productImages.js';

dotenv.config();

const categories = [
  { name: 'Groceries', nameMr: 'किराणा', slug: 'groceries', sortOrder: 1 },
  { name: 'Rice', nameMr: 'तांदूळ', slug: 'rice', sortOrder: 2 },
  { name: 'Wheat', nameMr: 'गहू', slug: 'wheat', sortOrder: 3 },
  { name: 'Oil', nameMr: 'तेल', slug: 'oil', sortOrder: 4 },
  { name: 'Sugar', nameMr: 'साखर', slug: 'sugar', sortOrder: 5 },
  { name: 'Tea', nameMr: 'चहा', slug: 'tea', sortOrder: 6 },
  { name: 'Coffee', nameMr: 'कॉफी', slug: 'coffee', sortOrder: 7 },
  { name: 'Biscuits', nameMr: 'बिस्किट', slug: 'biscuits', sortOrder: 8 },
  { name: 'Snacks', nameMr: 'नाश्ता', slug: 'snacks', sortOrder: 9 },
  { name: 'Cold Drinks', nameMr: 'थंड पेय', slug: 'cold-drinks', sortOrder: 10 },
  { name: 'Dairy', nameMr: 'दुग्धजन्य', slug: 'dairy', sortOrder: 11 },
  { name: 'Vegetables', nameMr: 'भाज्या', slug: 'vegetables', sortOrder: 12 },
  { name: 'Fruits', nameMr: 'फळे', slug: 'fruits', sortOrder: 13 },
  { name: 'Masala', nameMr: 'मसाला', slug: 'masala', sortOrder: 14 },
  { name: 'Cleaning', nameMr: 'साफसफाई', slug: 'cleaning', sortOrder: 15 },
  { name: 'Toiletries', nameMr: 'वैयक्तिक स्वच्छता', slug: 'toiletries', sortOrder: 16 },
  { name: 'Stationery', nameMr: 'स्टेशनरी', slug: 'stationery', sortOrder: 17 },
  { name: 'Baby Care', nameMr: 'बाळ काळजी', slug: 'baby-care', sortOrder: 18 },
  { name: 'Pet Food', nameMr: 'पाळीव प्राणी अन्न', slug: 'pet-food', sortOrder: 19 },
  { name: 'Frozen Foods', nameMr: 'गोठवलेले अन्न', slug: 'frozen-foods', sortOrder: 20 },
  { name: 'Festival Items', nameMr: 'सण साहित्य', slug: 'festival-items', sortOrder: 21 },
];

const sampleProducts = [
  { name: 'Basmati Rice Premium', nameMr: 'बासमती तांदूळ प्रीमियम', mrp: 120, price: 99, brand: 'India Gate', weight: '1 kg', stock: 50, category: 'rice', imageKey: 'basmati-rice', isFeatured: true, isBestSeller: true },
  { name: 'Fortune Sunflower Oil', nameMr: 'फॉर्च्युन सूर्यफूल तेल', mrp: 180, price: 165, brand: 'Fortune', weight: '1 L', stock: 40, category: 'oil', imageKey: 'sunflower-oil', isFeatured: true },
  { name: 'Tata Tea Gold', nameMr: 'टाटा चहा गोल्ड', mrp: 520, price: 480, brand: 'Tata', weight: '500g', stock: 30, category: 'tea', imageKey: 'tea', isBestSeller: true },
  { name: 'Amul Taaza Milk', nameMr: 'अमूल ताजे दूध', mrp: 30, price: 28, brand: 'Amul', weight: '500ml', stock: 100, category: 'dairy', imageKey: 'milk', isFeatured: true, isNewArrival: true },
  { name: 'Britannia Good Day', nameMr: 'ब्रिटानिया गुड डे', mrp: 30, price: 25, brand: 'Britannia', weight: '150g', stock: 60, category: 'biscuits', imageKey: 'biscuits' },
  { name: 'Maggi 2-Minute Noodles', nameMr: 'मॅगी २ मिनिट नूडल्स', mrp: 14, price: 12, brand: 'Maggi', weight: '70g', stock: 80, category: 'snacks', imageKey: 'noodles', isBestSeller: true },
  { name: 'Sugar (Madhur)', nameMr: 'साखर (मधूर)', mrp: 50, price: 45, brand: 'Madhur', weight: '1 kg', stock: 70, category: 'sugar', imageKey: 'sugar' },
  { name: 'Aashirvaad Atta', nameMr: 'आशीर्वाद आटा', mrp: 280, price: 260, brand: 'Aashirvaad', weight: '5 kg', stock: 35, category: 'wheat', imageKey: 'wheat-flour', isFeatured: true },
  { name: 'Colgate Toothpaste', nameMr: 'कोलगेट टूथपेस्ट', mrp: 110, price: 99, brand: 'Colgate', weight: '200g', stock: 45, category: 'toiletries', imageKey: 'toothpaste' },
  { name: 'Surf Excel Matic', nameMr: 'सर्फ एक्सेल मॅटिक', mrp: 320, price: 290, brand: 'Surf Excel', weight: '1 kg', stock: 25, category: 'cleaning', imageKey: 'detergent' },
  { name: 'Everest Garam Masala', nameMr: 'एव्हरेस्ट गरम मसाला', mrp: 80, price: 72, brand: 'Everest', weight: '100g', stock: 40, category: 'masala', imageKey: 'masala' },
  { name: 'Coca Cola', nameMr: 'कोका कोला', mrp: 40, price: 35, brand: 'Coca Cola', weight: '750ml', stock: 90, category: 'cold-drinks', imageKey: 'cola' },
  { name: 'Onion (Kanda)', nameMr: 'कांदा', mrp: 40, price: 35, brand: 'Local', weight: '1 kg', stock: 50, category: 'vegetables', imageKey: 'onion', isNewArrival: true },
  { name: 'Tomato (Tamatar)', nameMr: 'टोमॅटो', mrp: 50, price: 45, brand: 'Local', weight: '1 kg', stock: 40, category: 'vegetables', imageKey: 'tomato' },
  { name: 'Banana (Kela)', nameMr: 'केळे', mrp: 60, price: 50, brand: 'Local', weight: '1 dozen', stock: 30, category: 'fruits', imageKey: 'banana' },
  { name: 'Nescafe Classic', nameMr: 'नेस्कॅफे क्लासिक', mrp: 320, price: 295, brand: 'Nescafe', weight: '100g', stock: 20, category: 'coffee', imageKey: 'coffee' },
  { name: 'Lays Classic Salted', nameMr: 'लेज क्लासिक सॉल्टेड', mrp: 20, price: 18, brand: 'Lays', weight: '52g', stock: 70, category: 'snacks', imageKey: 'chips' },
  { name: 'Dettol Soap', nameMr: 'डेटॉल साबण', mrp: 45, price: 40, brand: 'Dettol', weight: '125g', stock: 55, category: 'toiletries', imageKey: 'soap' },
  { name: 'Pampers Baby Diapers', nameMr: 'पॅम्पर्स बेबी डायपर', mrp: 999, price: 899, brand: 'Pampers', weight: 'Pack of 24', stock: 15, category: 'baby-care', imageKey: 'diapers' },
  { name: 'Pedigree Dog Food', nameMr: 'पेडिग्री डॉग फूड', mrp: 450, price: 420, brand: 'Pedigree', weight: '1.2 kg', stock: 10, category: 'pet-food', imageKey: 'pet-food' },
  { name: 'Classmate Notebook', nameMr: 'क्लासमेट नोटबुक', mrp: 60, price: 50, brand: 'Classmate', weight: '172 pages', stock: 40, category: 'stationery', imageKey: 'notebook' },
  { name: 'Haldiram Namkeen', nameMr: 'हल्दीराम नमकीन', mrp: 50, price: 45, brand: 'Haldiram', weight: '200g', stock: 35, category: 'snacks', imageKey: 'namkeen', isNewArrival: true },
  { name: 'Amul Butter', nameMr: 'अमूल लोणी', mrp: 58, price: 55, brand: 'Amul', weight: '100g', stock: 45, category: 'dairy', imageKey: 'butter' },
  { name: 'MDH Chana Masala', nameMr: 'एमडीएच चना मसाला', mrp: 70, price: 65, brand: 'MDH', weight: '100g', stock: 30, category: 'masala', imageKey: 'chana-masala' },
];

const seed = async () => {
  try {
    await connectDB();

    await User.deleteMany();
    await Category.deleteMany();
    await Product.deleteMany();
    await Offer.deleteMany();
    await Review.deleteMany();
    await Store.deleteMany();

    const admin = await User.create({
      name: 'Admin',
      email: 'admin@kirana.com',
      phone: '9876543210',
      password: 'admin123',
      role: 'admin',
    });

    const customer = await User.create({
      name: 'राहुल शिंदे',
      email: 'customer@test.com',
      phone: '9123456789',
      password: 'customer123',
      role: 'customer',
    });

    const createdCategories = await Category.insertMany(
      categories.map((c) => ({
        ...c,
        image: categoryImageMap[c.slug] || '',
      }))
    );
    const catMap = {};
    createdCategories.forEach((c) => { catMap[c.slug] = c._id; });

    const products = sampleProducts.map((p, i) => {
      const { imageKey, category, ...rest } = p;
      return {
        ...rest,
        slug: p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-+$/, '') + `-${i}`,
        category: catMap[category],
        images: [getProductImage(imageKey, category)],
        isAvailable: true,
      };
    });

    await Product.insertMany(products);

    const now = new Date();
    const nextMonth = new Date(now);
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    await Offer.insertMany([
      {
        title: 'Free Delivery on orders above ₹500',
        titleMr: '₹500 पेक्षा जास्त ऑर्डरवर मोफत डिलिव्हरी',
        description: 'Get free home delivery on all orders above ₹500',
        descriptionMr: '₹500 पेक्षा जास्त सर्व ऑर्डरवर मोफत घरपोच सेवा',
        isBanner: true,
        discountType: 'fixed',
        discountValue: 0,
        minOrderAmount: 500,
        startDate: now,
        endDate: nextMonth,
        isActive: true,
      },
      {
        title: '10% Off - First Order',
        titleMr: '१०% सूट - पहिली ऑर्डर',
        description: 'Use code FIRST10 for 10% off on your first order',
        descriptionMr: 'पहिल्या ऑर्डरवर १०% सूटसाठी FIRST10 कोड वापरा',
        code: 'FIRST10',
        discountType: 'percentage',
        discountValue: 10,
        maxDiscount: 100,
        minOrderAmount: 200,
        startDate: now,
        endDate: nextMonth,
        isActive: true,
        isBanner: true,
      },
      {
        title: 'Flat ₹50 Off',
        titleMr: 'थेट ₹50 सूट',
        code: 'SAVE50',
        discountType: 'fixed',
        discountValue: 50,
        minOrderAmount: 300,
        startDate: now,
        endDate: nextMonth,
        isActive: true,
      },
    ]);

    await Review.insertMany([
      { user: customer._id, name: 'राहुल शिंदे', rating: 5, comment: 'खूप छान दुकान! वेळेवर डिलिव्हरी मिळाली.', isStoreReview: true },
      { user: customer._id, name: 'सुनीता देशमुख', rating: 4, comment: 'ताज्या भाज्या आणि चांगली सेवा. नक्की ऑर्डर करा.', isStoreReview: true },
      { user: customer._id, name: 'अमित जाधव', rating: 5, comment: 'गावात अशी ऑनलाइन सेवा मिळणे खूप चांगले आहे.', isStoreReview: true },
      { user: customer._id, name: 'प्रिया पाटील', rating: 4, comment: 'किंमती योग्य आहेत आणि सामान चांगले आहे.', isStoreReview: true },
    ]);

    await Store.create({
      name: process.env.STORE_NAME || 'श्री गणेश किराणा & जनरल स्टोअर',
      owner: process.env.STORE_OWNER || 'राजेश पाटील',
      address: process.env.STORE_ADDRESS || 'मुख्य बाजार रोड, गावठाण, ता. जत, जि. सांगली - 416404',
      phone: process.env.STORE_PHONE || '+919876543210',
      whatsapp: process.env.STORE_WHATSAPP || '919876543210',
      email: process.env.STORE_EMAIL || 'contact@kirana-store.com',
      timings: process.env.STORE_TIMINGS || 'सकाळी 7:00 - रात्री 9:00 (दररोज)',
      about: 'We are a trusted local kirana store serving our village community for over 20 years.',
      aboutMr: 'आम्ही २० वर्षांपासून आमच्या गावातील समुदायाला सेवा देणारे विश्वासार्ह किराणा दुकान आहोत.',
      tagline: 'Fresh groceries delivered to your doorstep',
      taglineMr: 'ताज्या किराणा सामानाची घरपोच सेवा',
    });

    console.log('✅ Database seeded successfully!');
    console.log('Admin: admin@kirana.com / admin123');
    console.log('Customer: customer@test.com / customer123');
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();

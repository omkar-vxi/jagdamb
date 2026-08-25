import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import { getProductImage, categoryImageMap } from './productImages.js';

dotenv.config();

/** Match existing product names to correct image keys */
const nameToImageKey = {
  'Basmati Rice Premium': 'basmati-rice',
  'Fortune Sunflower Oil': 'sunflower-oil',
  'Tata Tea Gold': 'tea',
  'Amul Taaza Milk': 'milk',
  'Britannia Good Day': 'biscuits',
  'Maggi 2-Minute Noodles': 'noodles',
  'Sugar (Madhur)': 'sugar',
  'Aashirvaad Atta': 'wheat-flour',
  'Colgate Toothpaste': 'toothpaste',
  'Surf Excel Matic': 'detergent',
  'Everest Garam Masala': 'masala',
  'Coca Cola': 'cola',
  'Onion (Kanda)': 'onion',
  'Tomato (Tamatar)': 'tomato',
  'Banana (Kela)': 'banana',
  'Nescafe Classic': 'coffee',
  'Lays Classic Salted': 'chips',
  'Dettol Soap': 'soap',
  'Pampers Baby Diapers': 'diapers',
  'Pedigree Dog Food': 'pet-food',
  'Classmate Notebook': 'notebook',
  'Haldiram Namkeen': 'namkeen',
  'Amul Butter': 'butter',
  'MDH Chana Masala': 'chana-masala',
};

const updateImages = async () => {
  try {
    await connectDB();

    const categories = await Category.find();
    let catUpdated = 0;
    for (const cat of categories) {
      const image = categoryImageMap[cat.slug];
      if (image && cat.image !== image) {
        cat.image = image;
        await cat.save();
        catUpdated++;
      }
    }

    const products = await Product.find().populate('category', 'slug');
    let prodUpdated = 0;

    for (const product of products) {
      const imageKey = nameToImageKey[product.name];
      const categorySlug = product.category?.slug;
      const imageUrl = getProductImage(imageKey, categorySlug);

      const hasRandomImage =
        !product.images?.length ||
        product.images[0]?.includes('picsum.photos') ||
        product.images[0]?.includes('placeholder');

      if (hasRandomImage || imageKey) {
        product.images = [imageUrl];
        await product.save();
        prodUpdated++;
        console.log(`  ✓ ${product.name} → ${imageKey || categorySlug}`);
      }
    }

    console.log(`\n✅ Updated ${prodUpdated} products and ${catUpdated} categories with real images.`);
    process.exit(0);
  } catch (error) {
    console.error('Update error:', error);
    process.exit(1);
  }
};

updateImages();

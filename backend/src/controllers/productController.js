import Product from '../models/Product.js';

const slugify = (text) =>
  text.toLowerCase().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');

export const getProducts = async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 12;
  const skip = (page - 1) * limit;

  const query = {};
  if (req.query.category) query.category = req.query.category;
  if (req.query.search) {
    query.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { nameMr: { $regex: req.query.search, $options: 'i' } },
      { brand: { $regex: req.query.search, $options: 'i' } },
    ];
  }
  if (req.query.featured === 'true') query.isFeatured = true;
  if (req.query.bestseller === 'true') query.isBestSeller = true;
  if (req.query.new === 'true') query.isNewArrival = true;
  if (req.query.available === 'true') query.isAvailable = true;

  let sort = { createdAt: -1 };
  if (req.query.sort === 'price_asc') sort = { price: 1 };
  if (req.query.sort === 'price_desc') sort = { price: -1 };
  if (req.query.sort === 'name') sort = { name: 1 };
  if (req.query.sort === 'rating') sort = { rating: -1 };

  const total = await Product.countDocuments(query);
  const products = await Product.find(query).populate('category', 'name nameMr slug').sort(sort).skip(skip).limit(limit);

  res.json({ products, page, pages: Math.ceil(total / limit), total });
};

export const getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category', 'name nameMr slug');
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
};

export const getProductBySlug = async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug }).populate('category', 'name nameMr slug');
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
};

export const getRelatedProducts = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });

  const related = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
    isAvailable: true,
  }).limit(8);

  res.json(related);
};

export const createProduct = async (req, res) => {
  const data = { ...req.body };
  if (!data.slug) data.slug = slugify(data.name) + '-' + Date.now();

  if (req.files?.length) {
    data.images = req.files.map((f) => (f.path || `/uploads/${f.filename}`));
  }

  const product = await Product.create(data);
  res.status(201).json(product);
};

export const updateProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });

  const data = { ...req.body };
  if (req.files?.length) {
    const newImages = req.files.map((f) => (f.path || `/uploads/${f.filename}`));
    data.images = [...(product.images || []), ...newImages];
  }

  Object.assign(product, data);
  const updated = await product.save();
  res.json(updated);
};

export const deleteProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  await product.deleteOne();
  res.json({ message: 'Product removed' });
};

export const getLowStockProducts = async (req, res) => {
  const products = await Product.find({
    $expr: { $lte: ['$stock', '$lowStockThreshold'] },
    isAvailable: true,
  }).populate('category', 'name');
  res.json(products);
};

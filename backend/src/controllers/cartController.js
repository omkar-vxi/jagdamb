import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import Offer from '../models/Offer.js';

const calcCartTotals = async (items, couponCode = '') => {
  let subtotal = 0;
  const populatedItems = [];

  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product || !product.isAvailable) continue;

    const qty = Math.min(item.quantity, product.stock);
    subtotal += product.price * qty;
    populatedItems.push({
      product: product._id,
      name: product.name,
      image: product.images?.[0] || '',
      price: product.price,
      mrp: product.mrp,
      weight: product.weight,
      quantity: qty,
      stock: product.stock,
    });
  }

  let discount = 0;
  if (couponCode) {
    const offer = await Offer.findOne({ code: couponCode, isActive: true });
    if (offer && new Date() >= offer.startDate && new Date() <= offer.endDate) {
      if (subtotal >= offer.minOrderAmount) {
        if (offer.discountType === 'percentage') {
          discount = (subtotal * offer.discountValue) / 100;
          if (offer.maxDiscount > 0) discount = Math.min(discount, offer.maxDiscount);
        } else {
          discount = offer.discountValue;
        }
      }
    }
  }

  return { items: populatedItems, subtotal, discount };
};

export const getCart = async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  const totals = await calcCartTotals(cart.items, cart.couponCode);
  res.json({ ...cart.toObject(), ...totals });
};

export const addToCart = async (req, res) => {
  const { productId, quantity = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product || !product.isAvailable) {
    return res.status(404).json({ message: 'Product not available' });
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) cart = await Cart.create({ user: req.user._id, items: [] });

  const existing = cart.items.find((i) => i.product.toString() === productId);
  if (existing) {
    existing.quantity = Math.min(existing.quantity + quantity, product.stock);
  } else {
    cart.items.push({ product: productId, quantity: Math.min(quantity, product.stock) });
  }

  await cart.save();
  const totals = await calcCartTotals(cart.items, cart.couponCode);
  res.json({ ...cart.toObject(), ...totals });
};

export const updateCartItem = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ message: 'Cart not found' });

  const item = cart.items.find((i) => i.product.toString() === req.params.productId);
  if (!item) return res.status(404).json({ message: 'Item not found in cart' });

  const product = await Product.findById(req.params.productId);
  if (!product) return res.status(404).json({ message: 'Product not found' });

  if (req.body.quantity <= 0) {
    cart.items = cart.items.filter((i) => i.product.toString() !== req.params.productId);
  } else {
    item.quantity = Math.min(req.body.quantity, product.stock);
  }

  await cart.save();
  const totals = await calcCartTotals(cart.items, cart.couponCode);
  res.json({ ...cart.toObject(), ...totals });
};

export const removeFromCart = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ message: 'Cart not found' });

  cart.items = cart.items.filter((i) => i.product.toString() !== req.params.productId);
  await cart.save();
  const totals = await calcCartTotals(cart.items, cart.couponCode);
  res.json({ ...cart.toObject(), ...totals });
};

export const clearCart = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (cart) {
    cart.items = [];
    cart.couponCode = '';
    await cart.save();
  }
  res.json({ message: 'Cart cleared' });
};

export const applyCoupon = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) return res.status(404).json({ message: 'Cart not found' });

  const offer = await Offer.findOne({ code: req.body.code, isActive: true });
  if (!offer) return res.status(400).json({ message: 'Invalid coupon code' });
  if (new Date() < offer.startDate || new Date() > offer.endDate) {
    return res.status(400).json({ message: 'Coupon has expired' });
  }

  cart.couponCode = req.body.code;
  await cart.save();
  const totals = await calcCartTotals(cart.items, cart.couponCode);
  res.json({ ...cart.toObject(), ...totals });
};

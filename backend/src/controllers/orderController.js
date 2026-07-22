import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import Offer from '../models/Offer.js';
import { calculateDeliveryCharge } from '../utils/deliveryCalculator.js';

const generateOrderNumber = () => {
  const date = new Date();
  const prefix = `ORD${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
  const random = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${random}`;
};

export const createOrder = async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ message: 'Cart is empty' });
  }

  const orderItems = [];
  let itemsPrice = 0;

  for (const item of cart.items) {
    const product = await Product.findById(item.product);
    if (!product || !product.isAvailable || product.stock < item.quantity) {
      return res.status(400).json({ message: `${product?.name || 'Product'} is out of stock` });
    }

    orderItems.push({
      product: product._id,
      name: product.name,
      image: product.images?.[0] || '',
      price: product.price,
      mrp: product.mrp,
      quantity: item.quantity,
      weight: product.weight,
    });
    itemsPrice += product.price * item.quantity;
  }

  let discount = 0;
  if (cart.couponCode) {
    const offer = await Offer.findOne({ code: cart.couponCode, isActive: true });
    if (offer && itemsPrice >= offer.minOrderAmount) {
      if (offer.discountType === 'percentage') {
        discount = (itemsPrice * offer.discountValue) / 100;
        if (offer.maxDiscount > 0) discount = Math.min(discount, offer.maxDiscount);
      } else {
        discount = offer.discountValue;
      }
      offer.usedCount += 1;
      await offer.save();
    }
  }

  const user = await User.findById(req.user._id);
  const isFirstOrder = user.orderCount === 0;
  const deliveryType = req.body.deliveryType || 'home_delivery';

  let deliveryCharge = 0;
  if (deliveryType === 'home_delivery') {
    deliveryCharge = calculateDeliveryCharge(itemsPrice - discount, isFirstOrder);
  }

  const totalPrice = itemsPrice - discount + deliveryCharge;

  const order = await Order.create({
    orderNumber: generateOrderNumber(),
    user: req.user._id,
    items: orderItems,
    shippingAddress: req.body.shippingAddress,
    deliveryType,
    paymentMethod: req.body.paymentMethod || 'cod',
    itemsPrice,
    deliveryCharge,
    discount,
    couponCode: cart.couponCode || '',
    totalPrice,
    notes: req.body.notes || '',
  });

  for (const item of orderItems) {
    await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
  }

  user.orderCount += 1;
  await user.save();

  cart.items = [];
  cart.couponCode = '';
  await cart.save();

  res.status(201).json(order);
};

export const getMyOrders = async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
};

export const getOrderById = async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email phone');
  if (!order) return res.status(404).json({ message: 'Order not found' });

  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Not authorized' });
  }

  res.json(order);
};

export const getAllOrders = async (req, res) => {
  const query = {};
  if (req.query.status) query.status = req.query.status;
  if (req.query.search) {
    query.$or = [
      { orderNumber: { $regex: req.query.search, $options: 'i' } },
      { 'shippingAddress.name': { $regex: req.query.search, $options: 'i' } },
      { 'shippingAddress.phone': { $regex: req.query.search, $options: 'i' } },
    ];
  }

  const orders = await Order.find(query)
    .populate('user', 'name email phone')
    .sort({ createdAt: -1 });
  res.json(orders);
};

export const updateOrderStatus = async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  const { status, note, assignedTo, cancelReason } = req.body;
  if (status) {
    order.status = status;
    order.statusHistory.push({ status, note: note || '' });
    if (status === 'delivered') order.deliveredAt = new Date();
    if (status === 'cancelled') {
      order.cancelledAt = new Date();
      order.cancelReason = cancelReason || '';
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
      }
    }
  }
  if (assignedTo) order.assignedTo = assignedTo;

  const updated = await order.save();
  res.json(updated);
};

export const getDashboardStats = async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [
    todayOrders,
    todaySales,
    totalRevenue,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    totalCustomers,
    totalProducts,
  ] = await Promise.all([
    Order.countDocuments({ createdAt: { $gte: today, $lt: tomorrow } }),
    Order.aggregate([
      { $match: { createdAt: { $gte: today, $lt: tomorrow }, status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]),
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } },
    ]),
    Order.countDocuments({ status: 'pending' }),
    Order.countDocuments({ status: 'delivered' }),
    Order.countDocuments({ status: 'cancelled' }),
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments(),
  ]);

  const recentOrders = await Order.find()
    .populate('user', 'name phone')
    .sort({ createdAt: -1 })
    .limit(10);

  const salesByDay = await Order.aggregate([
    { $match: { status: { $ne: 'cancelled' }, createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        sales: { $sum: '$totalPrice' },
        orders: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.json({
    todayOrders,
    todaySales: todaySales[0]?.total || 0,
    totalRevenue: totalRevenue[0]?.total || 0,
    pendingOrders,
    completedOrders,
    cancelledOrders,
    totalCustomers,
    totalProducts,
    recentOrders,
    salesByDay,
  });
};

import Offer from '../models/Offer.js';

export const getOffers = async (req, res) => {
  const now = new Date();
  const offers = await Offer.find({
    isActive: true,
    startDate: { $lte: now },
    endDate: { $gte: now },
  }).sort({ createdAt: -1 });
  res.json(offers);
};

export const getBannerOffers = async (req, res) => {
  const now = new Date();
  const offers = await Offer.find({
    isActive: true,
    isBanner: true,
    startDate: { $lte: now },
    endDate: { $gte: now },
  }).sort({ createdAt: -1 });
  res.json(offers);
};

export const getAllOffers = async (req, res) => {
  const offers = await Offer.find().sort({ createdAt: -1 });
  res.json(offers);
};

export const createOffer = async (req, res) => {
  const data = { ...req.body };
  if (req.file) data.image = req.file.path || `/uploads/${req.file.filename}`;
  const offer = await Offer.create(data);
  res.status(201).json(offer);
};

export const updateOffer = async (req, res) => {
  const offer = await Offer.findById(req.params.id);
  if (!offer) return res.status(404).json({ message: 'Offer not found' });
  const data = { ...req.body };
  if (req.file) data.image = req.file.path || `/uploads/${req.file.filename}`;
  Object.assign(offer, data);
  const updated = await offer.save();
  res.json(updated);
};

export const deleteOffer = async (req, res) => {
  const offer = await Offer.findById(req.params.id);
  if (!offer) return res.status(404).json({ message: 'Offer not found' });
  await offer.deleteOne();
  res.json({ message: 'Offer removed' });
};

export const validateCoupon = async (req, res) => {
  const offer = await Offer.findOne({ code: req.body.code, isActive: true });
  if (!offer) return res.status(400).json({ message: 'Invalid coupon code', valid: false });

  const now = new Date();
  if (now < offer.startDate || now > offer.endDate) {
    return res.status(400).json({ message: 'Coupon has expired', valid: false });
  }

  if (offer.usageLimit > 0 && offer.usedCount >= offer.usageLimit) {
    return res.status(400).json({ message: 'Coupon usage limit reached', valid: false });
  }

  res.json({ valid: true, offer });
};

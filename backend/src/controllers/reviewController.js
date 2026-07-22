import Review from '../models/Review.js';
import Product from '../models/Product.js';

export const getStoreReviews = async (req, res) => {
  const reviews = await Review.find({ isStoreReview: true, isApproved: true })
    .populate('user', 'name')
    .sort({ createdAt: -1 })
    .limit(20);
  res.json(reviews);
};

export const getProductReviews = async (req, res) => {
  const reviews = await Review.find({ product: req.params.productId, isApproved: true })
    .populate('user', 'name')
    .sort({ createdAt: -1 });
  res.json(reviews);
};

export const createReview = async (req, res) => {
  const review = await Review.create({
    ...req.body,
    user: req.user._id,
    name: req.user.name,
  });

  if (req.body.product) {
    const reviews = await Review.find({ product: req.body.product, isApproved: true });
    const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    await Product.findByIdAndUpdate(req.body.product, {
      rating: Math.round(avg * 10) / 10,
      numReviews: reviews.length,
    });
  }

  res.status(201).json(review);
};

export const getAllReviews = async (req, res) => {
  const reviews = await Review.find().populate('user', 'name').sort({ createdAt: -1 });
  res.json(reviews);
};

export const deleteReview = async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ message: 'Review not found' });
  await review.deleteOne();
  res.json({ message: 'Review removed' });
};

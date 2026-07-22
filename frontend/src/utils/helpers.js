export const formatPrice = (price) => `₹${Number(price).toLocaleString('en-IN')}`;

export const calculateDeliveryCharge = (subtotal, isFirstOrder = false) => {
  if (subtotal >= 500 || isFirstOrder) return 0;
  if (subtotal <= 100) return 20;
  if (subtotal <= 250) return 30;
  if (subtotal <= 499) return 50;
  return 50;
};

export const getDiscount = (mrp, price) => {
  if (mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
};

export const getStatusColor = (status) => {
  const colors = {
    pending: 'bg-yellow-100 text-yellow-800',
    accepted: 'bg-blue-100 text-blue-800',
    packing: 'bg-indigo-100 text-indigo-800',
    ready: 'bg-purple-100 text-purple-800',
    out_for_delivery: 'bg-orange-100 text-orange-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
};

export const getStatusLabel = (status, t) => {
  const map = {
    pending: t('pending'),
    accepted: t('accepted'),
    packing: t('packing'),
    ready: t('ready'),
    out_for_delivery: t('outForDelivery'),
    delivered: t('delivered'),
    cancelled: t('cancelled'),
  };
  return map[status] || status;
};

export const getImageUrl = (image) => {
  if (!image) return 'https://via.placeholder.com/400x400?text=No+Image';
  if (image.startsWith('http')) return image;
  const base = import.meta.env.VITE_API_URL?.replace('/api', '') || 'http://localhost:5000';
  return `${base}${image}`;
};

export const addToRecentlyViewed = (product) => {
  const viewed = JSON.parse(localStorage.getItem('recentlyViewed') || '[]');
  const filtered = viewed.filter((p) => p._id !== product._id);
  filtered.unshift({ _id: product._id, name: product.name, nameMr: product.nameMr, images: product.images, price: product.price });
  localStorage.setItem('recentlyViewed', JSON.stringify(filtered.slice(0, 10)));
};

export const getRecentlyViewed = () => JSON.parse(localStorage.getItem('recentlyViewed') || '[]');

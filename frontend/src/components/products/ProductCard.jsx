import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { useCart } from '../../contexts/CartContext';
import { formatPrice, getDiscount, getImageUrl } from '../../utils/helpers';
import { Plus, Minus, ShoppingCart } from 'lucide-react';
import toast from 'react-hot-toast';

const ProductCard = ({ product }) => {
  const { t, getLocalized } = useLanguage();
  const { addToCart } = useCart();
  const discount = getDiscount(product.mrp, product.price);
  const outOfStock = !product.isAvailable || product.stock === 0;

  const handleAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    try {
      await addToCart(product._id);
      toast.success(t('addToCart'));
    } catch {
      toast.error(t('error'));
    }
  };

  return (
    <Link to={`/product/${product._id}`} className="card group hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
      <div className="relative aspect-square overflow-hidden bg-gray-50 dark:bg-gray-900">
        <img
          src={getImageUrl(product.images?.[0])}
          alt={getLocalized(product, 'name')}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        {discount > 0 && (
          <span className="absolute top-2 left-2 badge bg-accent-500 text-white">{discount}% OFF</span>
        )}
        {product.isNewArrival && (
          <span className="absolute top-2 right-2 badge bg-primary-600 text-white">NEW</span>
        )}
        {outOfStock && (
          <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
            <span className="badge bg-red-500 text-white text-sm">{t('outOfStock')}</span>
          </div>
        )}
      </div>
      <div className="p-3 sm:p-4">
        <p className="text-xs text-gray-500 mb-1">{product.weight}</p>
        <h3 className="font-medium text-sm sm:text-base line-clamp-2 mb-2 group-hover:text-primary-600 transition-colors">
          {getLocalized(product, 'name')}
        </h3>
        <div className="flex items-center gap-2 mb-3">
          <span className="font-bold text-primary-600">{formatPrice(product.price)}</span>
          {product.mrp > product.price && (
            <span className="text-xs text-gray-400 line-through">{formatPrice(product.mrp)}</span>
          )}
        </div>
        <button
          onClick={handleAdd}
          disabled={outOfStock}
          className="w-full btn-primary text-sm py-2 flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <ShoppingCart className="w-4 h-4" />
          {outOfStock ? t('outOfStock') : t('addToCart')}
        </button>
      </div>
    </Link>
  );
};

export default ProductCard;

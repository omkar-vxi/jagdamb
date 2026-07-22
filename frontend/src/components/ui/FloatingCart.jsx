import { Link } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { ShoppingCart } from 'lucide-react';

const FloatingCart = () => {
  const { cartCount } = useCart();
  const { t } = useLanguage();

  if (cartCount === 0) return null;

  return (
    <Link
      to="/cart"
      className="fixed bottom-6 right-6 z-40 flex items-center gap-3 bg-primary-600 hover:bg-primary-700 text-white pl-5 pr-6 py-3.5 rounded-full shadow-lg hover:shadow-xl transition-all animate-slide-up"
    >
      <ShoppingCart className="w-5 h-5" />
      <span className="font-semibold">{cartCount} {t('items')}</span>
      <span className="text-sm opacity-90">{t('viewCart')}</span>
    </Link>
  );
};

export default FloatingCart;

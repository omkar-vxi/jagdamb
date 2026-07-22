import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import { formatPrice, calculateDeliveryCharge, getImageUrl } from '../utils/helpers';
import { Minus, Plus, Trash2, Tag, ShoppingBag } from 'lucide-react';
import toast from 'react-hot-toast';

const Cart = () => {
  const { t } = useLanguage();
  const { cart, updateQuantity, removeItem, applyCoupon } = useCart();
  const { user } = useAuth();
  const [coupon, setCoupon] = useState('');
  const [applying, setApplying] = useState(false);

  const items = cart.items || [];
  const subtotal = cart.subtotal || 0;
  const discount = cart.discount || 0;
  const isFirstOrder = user?.orderCount === 0;
  const deliveryCharge = calculateDeliveryCharge(subtotal - discount, isFirstOrder);
  const total = subtotal - discount + deliveryCharge;

  const handleCoupon = async () => {
    if (!coupon.trim()) return;
    setApplying(true);
    try {
      await applyCoupon(coupon);
      toast.success(t('applyCoupon'));
    } catch (err) {
      toast.error(err.response?.data?.message || t('error'));
    } finally {
      setApplying(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center animate-fade-in">
        <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-semibold mb-2">{t('emptyCart')}</h2>
        <Link to="/shop" className="btn-primary mt-4 inline-block">{t('continueShopping')}</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <h1 className="text-2xl font-bold mb-6">{t('cart')}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.product?._id || item.product} className="card p-4 flex gap-4">
              <img
                src={getImageUrl(item.image || item.product?.images?.[0])}
                alt=""
                className="w-20 h-20 rounded-xl object-cover"
              />
              <div className="flex-1">
                <h3 className="font-medium">{item.name || item.product?.name}</h3>
                <p className="text-sm text-gray-500">{item.weight}</p>
                <p className="font-bold text-primary-600 mt-1">{formatPrice(item.price)}</p>
              </div>
              <div className="flex flex-col items-end justify-between">
                <button onClick={() => removeItem(item.product?._id || item.product)} className="text-red-500 hover:text-red-700 p-1">
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="flex items-center border rounded-lg overflow-hidden">
                  <button onClick={() => updateQuantity(item.product?._id || item.product, item.quantity - 1)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="px-3 text-sm font-medium">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.product?._id || item.product, item.quantity + 1)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700">
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="card p-6 h-fit sticky top-20">
          <h3 className="font-semibold text-lg mb-4">{t('checkout')}</h3>

          <div className="flex gap-2 mb-4">
            <input
              type="text"
              value={coupon}
              onChange={(e) => setCoupon(e.target.value.toUpperCase())}
              placeholder={t('couponCode')}
              className="input-field flex-1 text-sm"
            />
            <button onClick={handleCoupon} disabled={applying} className="btn-secondary text-sm px-4">
              <Tag className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3 text-sm border-t dark:border-gray-700 pt-4">
            <div className="flex justify-between"><span>{t('subtotal')}</span><span>{formatPrice(subtotal)}</span></div>
            {discount > 0 && <div className="flex justify-between text-green-600"><span>{t('discount')}</span><span>-{formatPrice(discount)}</span></div>}
            <div className="flex justify-between">
              <span>{t('deliveryCharge')}</span>
              <span className={deliveryCharge === 0 ? 'text-green-600 font-medium' : ''}>
                {deliveryCharge === 0 ? t('free') : formatPrice(deliveryCharge)}
              </span>
            </div>
            <div className="flex justify-between font-bold text-lg border-t dark:border-gray-700 pt-3">
              <span>{t('total')}</span><span className="text-primary-600">{formatPrice(total)}</span>
            </div>
          </div>

          {isFirstOrder && <p className="text-xs text-green-600 mt-2">{t('firstOrderFree')}</p>}
          <p className="text-xs text-gray-500 mt-1">{t('minOrder')}</p>

          <Link to="/checkout" className="btn-primary w-full mt-6 text-center block">{t('placeOrder')}</Link>
        </div>
      </div>
    </div>
  );
};

export default Cart;

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useCart } from '../contexts/CartContext';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import { formatPrice, calculateDeliveryCharge } from '../utils/helpers';
import { Truck, Store, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';

const Checkout = () => {
  const { t } = useLanguage();
  const { cart, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const subtotal = cart.subtotal || 0;
  const discount = cart.discount || 0;
  const isFirstOrder = user?.orderCount === 0;

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    alternatePhone: '',
    address: '',
    village: '',
    landmark: '',
    pincode: '',
    deliveryType: 'home_delivery',
    paymentMethod: 'cod',
    notes: '',
  });

  const deliveryCharge = form.deliveryType === 'home_delivery'
    ? calculateDeliveryCharge(subtotal - discount, isFirstOrder)
    : 0;
  const total = subtotal - discount + deliveryCharge;

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error(t('login'));
      navigate('/login');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/orders', {
        shippingAddress: {
          name: form.name,
          phone: form.phone,
          alternatePhone: form.alternatePhone,
          address: form.address,
          village: form.village,
          landmark: form.landmark,
          pincode: form.pincode,
        },
        deliveryType: form.deliveryType,
        paymentMethod: form.paymentMethod,
        notes: form.notes,
      });
      await clearCart();
      toast.success(t('orderPlaced'));
      navigate(`/orders/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || t('error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <h1 className="text-2xl font-bold mb-6">{t('checkout')}</h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <h3 className="font-semibold mb-4">{t('deliveryType')}</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: 'home_delivery', label: t('homeDelivery'), icon: Truck },
                { value: 'store_pickup', label: t('storePickup'), icon: Store },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm({ ...form, deliveryType: opt.value })}
                  className={`p-4 rounded-xl border-2 flex items-center gap-3 transition-all ${form.deliveryType === opt.value ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-gray-700'}`}
                >
                  <opt.icon className="w-5 h-5" />
                  <span className="font-medium text-sm">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-semibold mb-4">{t('customerName')}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input name="name" value={form.name} onChange={handleChange} placeholder={t('customerName')} className="input-field" required />
              <input name="phone" value={form.phone} onChange={handleChange} placeholder={t('phone')} className="input-field" required />
              <input name="alternatePhone" value={form.alternatePhone} onChange={handleChange} placeholder={t('alternatePhone')} className="input-field" />
              <input name="pincode" value={form.pincode} onChange={handleChange} placeholder={t('pincode')} className="input-field" required />
              <input name="village" value={form.village} onChange={handleChange} placeholder={t('village')} className="input-field sm:col-span-2" />
              <input name="address" value={form.address} onChange={handleChange} placeholder={t('address')} className="input-field sm:col-span-2" required />
              <input name="landmark" value={form.landmark} onChange={handleChange} placeholder={t('landmark')} className="input-field sm:col-span-2" />
            </div>
          </div>

          <div className="card p-6">
            <h3 className="font-semibold mb-4">{t('paymentMethod')}</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { value: 'cod', label: t('cod'), icon: CreditCard },
                { value: 'upi', label: t('upi'), icon: CreditCard, disabled: true },
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  disabled={opt.disabled}
                  onClick={() => setForm({ ...form, paymentMethod: opt.value })}
                  className={`p-4 rounded-xl border-2 flex items-center gap-3 transition-all ${form.paymentMethod === opt.value ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20' : 'border-gray-200 dark:border-gray-700'} ${opt.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <opt.icon className="w-5 h-5" />
                  <span className="font-medium text-sm">{opt.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="card p-6 h-fit sticky top-20">
          <h3 className="font-semibold mb-4">{t('orderDetails')}</h3>
          <div className="space-y-2 text-sm mb-4">
            {(cart.items || []).map((item) => (
              <div key={item.product?._id || item.product} className="flex justify-between">
                <span className="truncate mr-2">{item.name} x{item.quantity}</span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <div className="space-y-2 text-sm border-t dark:border-gray-700 pt-4">
            <div className="flex justify-between"><span>{t('subtotal')}</span><span>{formatPrice(subtotal)}</span></div>
            {discount > 0 && <div className="flex justify-between text-green-600"><span>{t('discount')}</span><span>-{formatPrice(discount)}</span></div>}
            <div className="flex justify-between">
              <span>{t('deliveryCharge')}</span>
              <span className={deliveryCharge === 0 ? 'text-green-600' : ''}>{deliveryCharge === 0 ? t('free') : formatPrice(deliveryCharge)}</span>
            </div>
            <div className="flex justify-between font-bold text-lg border-t dark:border-gray-700 pt-3">
              <span>{t('total')}</span><span className="text-primary-600">{formatPrice(total)}</span>
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full mt-6">
            {loading ? t('loading') : t('placeOrder')}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Checkout;

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import api from '../services/api';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import { formatPrice, getStatusColor, getStatusLabel, getImageUrl } from '../utils/helpers';
import { Package, Clock, CheckCircle, Truck, XCircle, ArrowLeft } from 'lucide-react';

const statusIcons = {
  pending: Clock,
  accepted: CheckCircle,
  packing: Package,
  ready: Package,
  out_for_delivery: Truck,
  delivered: CheckCircle,
  cancelled: XCircle,
};

const Orders = () => {
  const { t } = useLanguage();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/my')
      .then(({ data }) => setOrders(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-8"><LoadingSkeleton type="list" /></div>;

  if (orders.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-semibold mb-2">{t('noOrders')}</h2>
        <Link to="/shop" className="btn-primary mt-4 inline-block">{t('continueShopping')}</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <h1 className="text-2xl font-bold mb-6">{t('orders')}</h1>
      <div className="space-y-4">
        {orders.map((order) => {
          const StatusIcon = statusIcons[order.status] || Clock;
          return (
            <Link key={order._id} to={`/orders/${order._id}`} className="card p-5 block hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="font-semibold">{order.orderNumber}</p>
                  <p className="text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
                </div>
                <span className={`badge ${getStatusColor(order.status)} flex items-center gap-1`}>
                  <StatusIcon className="w-3 h-3" />
                  {getStatusLabel(order.status, t)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500">{order.items.length} {t('items')}</p>
                <p className="font-bold text-primary-600">{formatPrice(order.totalPrice)}</p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export const OrderDetail = () => {
  const { id } = useParams();
  const { t } = useLanguage();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/orders/${id}`)
      .then(({ data }) => setOrder(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-8"><LoadingSkeleton type="list" /></div>;
  if (!order) return <div className="text-center py-16"><p>{t('error')}</p></div>;

  const steps = ['pending', 'accepted', 'packing', order.deliveryType === 'store_pickup' ? 'ready' : 'out_for_delivery', 'delivered'];
  const currentIdx = steps.indexOf(order.status);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <Link to="/orders" className="inline-flex items-center gap-2 text-primary-600 mb-6 hover:underline">
        <ArrowLeft className="w-4 h-4" /> {t('orders')}
      </Link>

      <div className="card p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold">{order.orderNumber}</h1>
            <p className="text-sm text-gray-500">{t('orderDate')}: {new Date(order.createdAt).toLocaleString('en-IN')}</p>
          </div>
          <span className={`badge ${getStatusColor(order.status)} text-sm`}>
            {getStatusLabel(order.status, t)}
          </span>
        </div>

        {order.status !== 'cancelled' && (
          <div className="flex items-center justify-between mb-8 px-2">
            {steps.map((step, i) => {
              const Icon = statusIcons[step] || Clock;
              const active = i <= currentIdx;
              return (
                <div key={step} className="flex flex-col items-center flex-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${active ? 'bg-primary-600 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-400'}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <p className={`text-xs mt-1 text-center ${active ? 'text-primary-600 font-medium' : 'text-gray-400'}`}>
                    {getStatusLabel(step, t)}
                  </p>
                </div>
              );
            })}
          </div>
        )}

        <div className="space-y-3">
          {order.items.map((item, i) => (
            <div key={i} className="flex gap-4 items-center">
              <img src={getImageUrl(item.image)} alt="" className="w-14 h-14 rounded-lg object-cover" />
              <div className="flex-1">
                <p className="font-medium text-sm">{item.name}</p>
                <p className="text-xs text-gray-500">x{item.quantity}</p>
              </div>
              <p className="font-medium">{formatPrice(item.price * item.quantity)}</p>
            </div>
          ))}
        </div>

        <div className="border-t dark:border-gray-700 mt-4 pt-4 space-y-2 text-sm">
          <div className="flex justify-between"><span>{t('subtotal')}</span><span>{formatPrice(order.itemsPrice)}</span></div>
          {order.discount > 0 && <div className="flex justify-between text-green-600"><span>{t('discount')}</span><span>-{formatPrice(order.discount)}</span></div>}
          <div className="flex justify-between"><span>{t('deliveryCharge')}</span><span>{order.deliveryCharge === 0 ? t('free') : formatPrice(order.deliveryCharge)}</span></div>
          <div className="flex justify-between font-bold text-lg"><span>{t('total')}</span><span className="text-primary-600">{formatPrice(order.totalPrice)}</span></div>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="font-semibold mb-3">{order.deliveryType === 'store_pickup' ? t('storePickup') : t('homeDelivery')}</h3>
        <p className="text-sm">{order.shippingAddress.name}</p>
        <p className="text-sm text-gray-500">{order.shippingAddress.phone}</p>
        <p className="text-sm text-gray-500">{order.shippingAddress.address}, {order.shippingAddress.village}</p>
        <p className="text-sm text-gray-500">{order.shippingAddress.landmark} - {order.shippingAddress.pincode}</p>
      </div>
    </div>
  );
};

export default Orders;

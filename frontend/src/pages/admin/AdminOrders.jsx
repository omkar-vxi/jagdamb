import { useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import api from '../../services/api';
import { formatPrice, getStatusColor, getStatusLabel } from '../../utils/helpers';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import toast from 'react-hot-toast';
import { Search, Phone } from 'lucide-react';

const AdminOrders = () => {
  const { t } = useLanguage();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');

  const fetchOrders = () => {
    const params = new URLSearchParams();
    if (filter) params.set('status', filter);
    if (search) params.set('search', search);
    api.get(`/orders/all?${params}`)
      .then(({ data }) => setOrders(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchOrders(); }, [filter, search]);

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/orders/${id}/status`, { status });
      toast.success(t('save'));
      fetchOrders();
    } catch {
      toast.error(t('error'));
    }
  };

  const statusActions = {
    pending: [{ status: 'accepted', label: t('acceptOrder') }, { status: 'cancelled', label: t('rejectOrder') }],
    accepted: [{ status: 'packing', label: t('markPacked') }],
    packing: [{ status: 'ready', label: t('markReady') }, { status: 'out_for_delivery', label: t('outForDelivery') }],
    ready: [{ status: 'delivered', label: t('markDelivered') }],
    out_for_delivery: [{ status: 'delivered', label: t('markDelivered') }],
  };

  if (loading) return <LoadingSkeleton type="list" />;

  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-bold mb-6">{t('orders')}</h1>

      <div className="flex flex-col sm:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={t('search')} className="input-field pl-10" />
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="input-field w-full sm:w-48">
          <option value="">{t('allCategories')}</option>
          {['pending', 'accepted', 'packing', 'ready', 'out_for_delivery', 'delivered', 'cancelled'].map((s) => (
            <option key={s} value={s}>{getStatusLabel(s, t)}</option>
          ))}
        </select>
      </div>

      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order._id} className="card p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <p className="font-semibold">{order.orderNumber}</p>
                <p className="text-sm text-gray-500">{order.user?.name} • {new Date(order.createdAt).toLocaleString('en-IN')}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`badge ${getStatusColor(order.status)}`}>{getStatusLabel(order.status, t)}</span>
                <span className="font-bold text-primary-600">{formatPrice(order.totalPrice)}</span>
              </div>
            </div>

            <div className="text-sm text-gray-500 mb-3">
              {order.items.map((i) => `${i.name} x${i.quantity}`).join(', ')}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a href={`tel:${order.shippingAddress.phone}`} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1">
                <Phone className="w-3 h-3" /> {order.shippingAddress.phone}
              </a>
              {statusActions[order.status]?.map((action) => (
                <button
                  key={action.status}
                  onClick={() => updateStatus(order._id, action.status)}
                  className={`text-xs py-1.5 px-3 rounded-lg font-medium transition-colors ${action.status === 'cancelled' ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-primary-100 text-primary-700 hover:bg-primary-200'}`}
                >
                  {action.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminOrders;

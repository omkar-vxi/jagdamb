import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import api from '../../services/api';
import { formatPrice, getStatusColor, getStatusLabel } from '../../utils/helpers';
import {
  ShoppingBag, IndianRupee, Users, Package, Clock, CheckCircle, XCircle, TrendingUp,
} from 'lucide-react';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';

const AdminDashboard = () => {
  const { t } = useLanguage();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/orders/dashboard')
      .then(({ data }) => setStats(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSkeleton type="list" />;
  if (!stats) return <p>{t('error')}</p>;

  const cards = [
    { label: t('todayOrders'), value: stats.todayOrders, icon: ShoppingBag, color: 'bg-blue-500' },
    { label: t('todaySales'), value: formatPrice(stats.todaySales), icon: IndianRupee, color: 'bg-green-500' },
    { label: t('totalRevenue'), value: formatPrice(stats.totalRevenue), icon: TrendingUp, color: 'bg-purple-500' },
    { label: t('pendingOrders'), value: stats.pendingOrders, icon: Clock, color: 'bg-yellow-500' },
    { label: t('delivered'), value: stats.completedOrders, icon: CheckCircle, color: 'bg-primary-500' },
    { label: t('cancelled'), value: stats.cancelledOrders, icon: XCircle, color: 'bg-red-500' },
    { label: t('customers'), value: stats.totalCustomers, icon: Users, color: 'bg-indigo-500' },
    { label: t('products'), value: stats.totalProducts, icon: Package, color: 'bg-orange-500' },
  ];

  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-bold mb-6">{t('dashboard')}</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((card, i) => (
          <div key={i} className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 ${card.color} rounded-xl flex items-center justify-center`}>
                <card.icon className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-2xl font-bold">{card.value}</p>
            <p className="text-sm text-gray-500">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="card p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-lg">{t('orders')}</h2>
          <Link to="/admin/orders" className="text-primary-600 text-sm hover:underline">{t('viewAll')}</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b dark:border-gray-700">
                <th className="text-left py-3 px-2">{t('orderNumber')}</th>
                <th className="text-left py-3 px-2">{t('name')}</th>
                <th className="text-left py-3 px-2">{t('total')}</th>
                <th className="text-left py-3 px-2">{t('orderStatus')}</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentOrders?.map((order) => (
                <tr key={order._id} className="border-b dark:border-gray-700/50">
                  <td className="py-3 px-2">
                    <Link to={`/admin/orders`} className="text-primary-600 hover:underline">{order.orderNumber}</Link>
                  </td>
                  <td className="py-3 px-2">{order.user?.name}</td>
                  <td className="py-3 px-2 font-medium">{formatPrice(order.totalPrice)}</td>
                  <td className="py-3 px-2">
                    <span className={`badge ${getStatusColor(order.status)}`}>{getStatusLabel(order.status, t)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

import { useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import api from '../../services/api';
import { formatPrice, getImageUrl } from '../../utils/helpers';
import { AlertTriangle } from 'lucide-react';

const AdminCustomers = () => {
  const { t } = useLanguage();
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    api.get('/auth/users').then(({ data }) => setCustomers(data));
  }, []);

  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-bold mb-6">{t('customers')}</h1>
      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b dark:border-gray-700">
              <th className="text-left py-3 px-4">{t('name')}</th>
              <th className="text-left py-3 px-4">{t('email')}</th>
              <th className="text-left py-3 px-4">{t('phone')}</th>
              <th className="text-left py-3 px-4">Orders</th>
              <th className="text-left py-3 px-4">Joined</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c._id} className="border-b dark:border-gray-700/50">
                <td className="py-3 px-4 font-medium">{c.name}</td>
                <td className="py-3 px-4">{c.email}</td>
                <td className="py-3 px-4">{c.phone}</td>
                <td className="py-3 px-4">{c.orderCount || 0}</td>
                <td className="py-3 px-4">{new Date(c.createdAt).toLocaleDateString('en-IN')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const AdminInventory = () => {
  const { t } = useLanguage();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api.get('/products/low-stock').then(({ data }) => setProducts(data));
  }, []);

  return (
    <div className="animate-fade-in">
      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <AlertTriangle className="w-6 h-6 text-yellow-500" /> {t('lowStockAlert')}
      </h1>
      {products.length === 0 ? (
        <p className="text-gray-500 text-center py-8">All products are well stocked!</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {products.map((p) => (
            <div key={p._id} className="card p-4 flex items-center gap-4">
              <img src={getImageUrl(p.images?.[0])} alt="" className="w-14 h-14 rounded-xl object-cover" />
              <div className="flex-1">
                <p className="font-medium text-sm">{p.name}</p>
                <p className="text-red-600 font-bold text-sm">{t('stock')}: {p.stock}</p>
              </div>
              <p className="font-medium">{formatPrice(p.price)}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export { AdminCustomers, AdminInventory };

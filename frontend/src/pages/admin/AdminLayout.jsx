import { Link, Outlet, useLocation } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import {
  LayoutDashboard, Package, ShoppingBag, Users, Tag, FolderOpen,
  AlertTriangle, ArrowLeft, Menu, X, Settings,
} from 'lucide-react';
import { useState } from 'react';

const AdminLayout = () => {
  const { t } = useLanguage();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const links = [
    { to: '/admin', label: t('dashboard'), icon: LayoutDashboard, exact: true },
    { to: '/admin/orders', label: t('orders'), icon: ShoppingBag },
    { to: '/admin/products', label: t('products'), icon: Package },
    { to: '/admin/categories', label: t('categories'), icon: FolderOpen },
    { to: '/admin/offers', label: t('offers'), icon: Tag },
    { to: '/admin/customers', label: t('customers'), icon: Users },
    { to: '/admin/inventory', label: t('inventory'), icon: AlertTriangle },
    { to: '/admin/settings', label: t('storeSettings'), icon: Settings },
  ];

  const isActive = (link) => link.exact ? location.pathname === link.to : location.pathname.startsWith(link.to);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex">
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white dark:bg-gray-800 border-r dark:border-gray-700 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition-transform`}>
        <div className="p-4 border-b dark:border-gray-700">
          <Link to="/" className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary-600">
            <ArrowLeft className="w-4 h-4" /> Back to Store
          </Link>
          <h2 className="font-bold text-lg mt-2 text-primary-600">{t('admin')}</h2>
        </div>
        <nav className="p-3 space-y-1">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${isActive(link) ? 'bg-primary-50 text-primary-600 dark:bg-primary-900/30' : 'hover:bg-gray-50 dark:hover:bg-gray-700'}`}
            >
              <link.icon className="w-5 h-5" /> {link.label}
            </Link>
          ))}
        </nav>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <div className="flex-1 min-w-0">
        <header className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 px-4 py-3 flex items-center gap-4 lg:hidden">
          <button onClick={() => setSidebarOpen(true)}><Menu className="w-6 h-6" /></button>
          <h2 className="font-bold text-primary-600">{t('admin')}</h2>
        </header>
        <main className="p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;

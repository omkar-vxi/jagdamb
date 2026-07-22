import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useAuth } from '../../contexts/AuthContext';
import { useCart } from '../../contexts/CartContext';
import {
  ShoppingCart, Menu, X, Sun, Moon, Globe, User, LogOut,
  LayoutDashboard, Phone, MessageCircle,
} from 'lucide-react';
import { useState } from 'react';

const Navbar = () => {
  const { t, lang, toggleLanguage } = useLanguage();
  const { darkMode, toggleDarkMode } = useTheme();
  const { user, logout, isAdmin } = useAuth();
  const { cartCount } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const navLinks = [
    { to: '/', label: t('home') },
    { to: '/shop', label: t('shop') },
    { to: '/orders', label: t('orders') },
    { to: '/contact', label: t('contact') },
  ];

  return (
    <header className="sticky top-0 z-50 glass border-b border-gray-200/50 dark:border-gray-700/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-primary-600 rounded-xl flex items-center justify-center">
              <span className="text-white font-bold text-lg">🛒</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="font-bold text-primary-600 text-sm leading-tight">श्री गणेश</h1>
              <p className="text-xs text-gray-500 dark:text-gray-400">Kirana Store</p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-primary-50 hover:text-primary-600 dark:hover:bg-primary-900/20 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button onClick={toggleLanguage} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors" title={t('language')}>
              <Globe className="w-5 h-5" />
              <span className="sr-only">{lang === 'en' ? 'मराठी' : 'EN'}</span>
            </button>
            <span className="text-xs font-medium text-primary-600 hidden sm:inline">{lang === 'en' ? 'मराठी' : 'EN'}</span>

            <button onClick={toggleDarkMode} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            <Link to="/cart" className="relative p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-accent-500 text-white text-xs rounded-full flex items-center justify-center font-bold animate-bounce-soft">
                  {cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="relative">
                <button onClick={() => setProfileOpen(!profileOpen)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
                  <User className="w-5 h-5" />
                </button>
                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-48 card py-2 shadow-lg z-50">
                    <div className="px-4 py-2 border-b dark:border-gray-700">
                      <p className="font-medium text-sm">{user.name}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                    <Link to="/profile" onClick={() => setProfileOpen(false)} className="block px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700">{t('profile')}</Link>
                    <Link to="/orders" onClick={() => setProfileOpen(false)} className="block px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700">{t('orders')}</Link>
                    <Link to="/wishlist" onClick={() => setProfileOpen(false)} className="block px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700">{t('wishlist')}</Link>
                    {isAdmin && (
                      <Link to="/admin" onClick={() => setProfileOpen(false)} className="block px-4 py-2 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 text-primary-600">
                        <LayoutDashboard className="w-4 h-4 inline mr-2" />{t('admin')}
                      </Link>
                    )}
                    <button onClick={() => { logout(); setProfileOpen(false); }} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50 dark:hover:bg-gray-700">
                      <LogOut className="w-4 h-4 inline mr-2" />{t('logout')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="btn-primary text-sm py-2 px-4 hidden sm:inline-flex">{t('login')}</Link>
            )}

            <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden py-4 border-t dark:border-gray-700 animate-fade-in">
            {navLinks.map((link) => (
              <Link key={link.to} to={link.to} onClick={() => setMobileOpen(false)} className="block px-4 py-3 text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg">
                {link.label}
              </Link>
            ))}
            {!user && (
              <Link to="/login" onClick={() => setMobileOpen(false)} className="block px-4 py-3 text-sm font-medium text-primary-600">{t('login')}</Link>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;

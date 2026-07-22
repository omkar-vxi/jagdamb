import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { Phone, MessageCircle, MapPin, Clock, Mail } from 'lucide-react';
import { useEffect, useState } from 'react';
import api from '../../services/api';

const Footer = () => {
  const { t, getLocalized } = useLanguage();
  const [storeInfo, setStoreInfo] = useState({});

  useEffect(() => {
    api.get('/store-info').then(({ data }) => setStoreInfo(data)).catch(() => {});
  }, []);

  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <h3 className="text-white font-bold text-lg mb-4">{getLocalized(storeInfo, 'name') || 'श्री गणेश किराणा'}</h3>
            <p className="text-sm leading-relaxed mb-4">{getLocalized(storeInfo, 'about') || t('aboutText')}</p>
            <div className="flex gap-3">
              <a href={`tel:${storeInfo.phone}`} className="p-2 bg-primary-600 rounded-lg hover:bg-primary-700 transition-colors">
                <Phone className="w-5 h-5 text-white" />
              </a>
              <a href={`https://wa.me/${storeInfo.whatsapp}`} target="_blank" rel="noopener noreferrer" className="p-2 bg-green-600 rounded-lg hover:bg-green-700 transition-colors">
                <MessageCircle className="w-5 h-5 text-white" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">{t('shop')}</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/shop" className="hover:text-primary-400 transition-colors">{t('categories')}</Link></li>
              <li><Link to="/shop?featured=true" className="hover:text-primary-400 transition-colors">{t('popularProducts')}</Link></li>
              <li><Link to="/shop?bestseller=true" className="hover:text-primary-400 transition-colors">{t('bestSellers')}</Link></li>
              <li><Link to="/shop?new=true" className="hover:text-primary-400 transition-colors">{t('newArrivals')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">{t('contact')}</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2"><MapPin className="w-4 h-4 mt-0.5 shrink-0" /><span>{getLocalized(storeInfo, 'address')}</span></li>
              <li className="flex items-center gap-2"><Phone className="w-4 h-4 shrink-0" /><span>{storeInfo.phone}</span></li>
              <li className="flex items-center gap-2"><Mail className="w-4 h-4 shrink-0" /><span>{storeInfo.email}</span></li>
              <li className="flex items-center gap-2"><Clock className="w-4 h-4 shrink-0" /><span>{getLocalized(storeInfo, 'timings')}</span></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">{t('homeDelivery')}</h4>
            <p className="text-sm mb-2">{t('freeDelivery')}</p>
            <p className="text-sm text-primary-400">{t('firstOrderFree')}</p>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm">
          <p>&copy; {new Date().getFullYear()} {storeInfo.name || 'श्री गणेश किराणा स्टोअर'}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

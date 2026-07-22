import { useEffect, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import api from '../services/api';
import { Phone, MessageCircle, MapPin, Clock, Mail } from 'lucide-react';

const Contact = () => {
  const { t, getLocalized } = useLanguage();
  const [storeInfo, setStoreInfo] = useState({});

  useEffect(() => {
    api.get('/store-info').then(({ data }) => setStoreInfo(data));
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <h1 className="text-2xl font-bold mb-8 text-center">{t('contact')}</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="card p-6">
          <h2 className="font-semibold text-lg mb-4">{getLocalized(storeInfo, 'name')}</h2>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-primary-600 shrink-0 mt-0.5" />
              <p className="text-sm">{getLocalized(storeInfo, 'address')}</p>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="w-5 h-5 text-primary-600 shrink-0" />
              <a href={`tel:${storeInfo.phone}`} className="text-sm hover:text-primary-600">{storeInfo.phone}</a>
            </div>
            <div className="flex items-center gap-3">
              <Mail className="w-5 h-5 text-primary-600 shrink-0" />
              <span className="text-sm">{storeInfo.email}</span>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-primary-600 shrink-0" />
              <span className="text-sm">{getLocalized(storeInfo, 'timings')}</span>
            </div>
          </div>

          <div className="flex gap-3 mt-6">
            <a href={`tel:${storeInfo.phone}`} className="btn-primary flex-1 flex items-center justify-center gap-2">
              <Phone className="w-4 h-4" /> {t('callNow')}
            </a>
            <a href={`https://wa.me/${storeInfo.whatsapp}`} target="_blank" rel="noopener noreferrer" className="bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 px-5 rounded-xl flex-1 flex items-center justify-center gap-2">
              <MessageCircle className="w-4 h-4" /> {t('whatsapp')}
            </a>
          </div>
        </div>

        <div className="card overflow-hidden h-64 md:h-auto">
          <iframe
            title="Store Location"
            src={storeInfo.mapUrl || 'https://maps.google.com/maps?q=Sangli,Maharashtra,India&z=13&output=embed'}
            className="w-full h-full border-0 min-h-[250px]"
            loading="lazy"
          />
        </div>
      </div>
    </div>
  );
};

export default Contact;

import { useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Store, Save } from 'lucide-react';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';

const AdminStoreSettings = () => {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '', nameMr: '', owner: '', ownerMr: '',
    address: '', addressMr: '', phone: '', whatsapp: '',
    email: '', timings: '', timingsMr: '',
    about: '', aboutMr: '', tagline: '', taglineMr: '',
    mapUrl: '', freeDeliveryMin: 500,
  });

  useEffect(() => {
    api.get('/store-info')
      .then(({ data }) => setForm({
        name: data.name || '',
        nameMr: data.nameMr || '',
        owner: data.owner || '',
        ownerMr: data.ownerMr || '',
        address: data.address || '',
        addressMr: data.addressMr || '',
        phone: data.phone || '',
        whatsapp: data.whatsapp || '',
        email: data.email || '',
        timings: data.timings || '',
        timingsMr: data.timingsMr || '',
        about: data.about || '',
        aboutMr: data.aboutMr || '',
        tagline: data.tagline || '',
        taglineMr: data.taglineMr || '',
        mapUrl: data.mapUrl || '',
        freeDeliveryMin: data.freeDeliveryMin || 500,
      }))
      .catch(() => toast.error(t('error')))
      .finally(() => setLoading(false));
  }, [t]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: name === 'freeDeliveryMin' ? Number(value) : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/store-info', form);
      toast.success(t('storeInfoSaved'));
    } catch {
      toast.error(t('error'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSkeleton type="list" />;

  return (
    <div className="animate-fade-in max-w-3xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center">
          <Store className="w-5 h-5 text-primary-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">{t('storeSettings')}</h1>
          <p className="text-sm text-gray-500">{t('storeSettingsDesc')}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-6">
        <section>
          <h2 className="font-semibold mb-4 text-primary-600">{t('basicInfo')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-gray-500 mb-1 block">{t('storeName')} (English)</label>
              <input name="name" value={form.name} onChange={handleChange} className="input-field" required />
            </div>
            <div>
              <label className="text-sm text-gray-500 mb-1 block">{t('storeName')} (मराठी)</label>
              <input name="nameMr" value={form.nameMr} onChange={handleChange} className="input-field" />
            </div>
            <div>
              <label className="text-sm text-gray-500 mb-1 block">{t('storeOwner')} (English)</label>
              <input name="owner" value={form.owner} onChange={handleChange} className="input-field" />
            </div>
            <div>
              <label className="text-sm text-gray-500 mb-1 block">{t('storeOwner')} (मराठी)</label>
              <input name="ownerMr" value={form.ownerMr} onChange={handleChange} className="input-field" />
            </div>
            <div className="sm:col-span-2">
              <label className="text-sm text-gray-500 mb-1 block">{t('tagline')} (English)</label>
              <input name="tagline" value={form.tagline} onChange={handleChange} className="input-field" />
            </div>
            <div className="sm:col-span-2">
              <label className="text-sm text-gray-500 mb-1 block">{t('tagline')} (मराठी)</label>
              <input name="taglineMr" value={form.taglineMr} onChange={handleChange} className="input-field" />
            </div>
          </div>
        </section>

        <section>
          <h2 className="font-semibold mb-4 text-primary-600">{t('contact')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-gray-500 mb-1 block">{t('phone')}</label>
              <input name="phone" value={form.phone} onChange={handleChange} className="input-field" placeholder="+919876543210" />
            </div>
            <div>
              <label className="text-sm text-gray-500 mb-1 block">{t('whatsapp')}</label>
              <input name="whatsapp" value={form.whatsapp} onChange={handleChange} className="input-field" placeholder="919876543210" />
            </div>
            <div className="sm:col-span-2">
              <label className="text-sm text-gray-500 mb-1 block">{t('email')}</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} className="input-field" />
            </div>
            <div className="sm:col-span-2">
              <label className="text-sm text-gray-500 mb-1 block">{t('address')} (English)</label>
              <textarea name="address" value={form.address} onChange={handleChange} className="input-field" rows={2} />
            </div>
            <div className="sm:col-span-2">
              <label className="text-sm text-gray-500 mb-1 block">{t('address')} (मराठी)</label>
              <textarea name="addressMr" value={form.addressMr} onChange={handleChange} className="input-field" rows={2} />
            </div>
          </div>
        </section>

        <section>
          <h2 className="font-semibold mb-4 text-primary-600">{t('storeTimings')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-gray-500 mb-1 block">English</label>
              <input name="timings" value={form.timings} onChange={handleChange} className="input-field" placeholder="7:00 AM - 9:00 PM" />
            </div>
            <div>
              <label className="text-sm text-gray-500 mb-1 block">मराठी</label>
              <input name="timingsMr" value={form.timingsMr} onChange={handleChange} className="input-field" placeholder="सकाळी 7:00 - रात्री 9:00" />
            </div>
          </div>
        </section>

        <section>
          <h2 className="font-semibold mb-4 text-primary-600">{t('aboutStore')}</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-500 mb-1 block">English</label>
              <textarea name="about" value={form.about} onChange={handleChange} className="input-field" rows={3} />
            </div>
            <div>
              <label className="text-sm text-gray-500 mb-1 block">मराठी</label>
              <textarea name="aboutMr" value={form.aboutMr} onChange={handleChange} className="input-field" rows={3} />
            </div>
          </div>
        </section>

        <section>
          <h2 className="font-semibold mb-4 text-primary-600">{t('otherSettings')}</h2>
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-500 mb-1 block">{t('mapUrl')}</label>
              <input name="mapUrl" value={form.mapUrl} onChange={handleChange} className="input-field" placeholder="Google Maps embed URL" />
            </div>
            <div>
              <label className="text-sm text-gray-500 mb-1 block">{t('freeDeliveryMin')}</label>
              <input name="freeDeliveryMin" type="number" value={form.freeDeliveryMin} onChange={handleChange} className="input-field w-40" min={0} />
            </div>
          </div>
        </section>

        <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
          <Save className="w-4 h-4" />
          {saving ? t('loading') : t('save')}
        </button>
      </form>
    </div>
  );
};

export default AdminStoreSettings;

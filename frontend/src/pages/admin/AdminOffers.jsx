import { useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, X } from 'lucide-react';

const AdminOffers = () => {
  const { t } = useLanguage();
  const [offers, setOffers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    title: '', titleMr: '', code: '', discountType: 'percentage', discountValue: '',
    minOrderAmount: 0, maxDiscount: 0, startDate: '', endDate: '', isActive: true, isBanner: false,
  });

  const fetchOffers = () => api.get('/offers/all').then(({ data }) => setOffers(data));

  useEffect(() => { fetchOffers(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/offers', form);
      toast.success(t('save'));
      setShowForm(false);
      fetchOffers();
    } catch {
      toast.error(t('error'));
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete offer?')) return;
    await api.delete(`/offers/${id}`);
    fetchOffers();
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">{t('offers')}</h1>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Offer
        </button>
      </div>

      {showForm && (
        <div className="card p-6 mb-6">
          <div className="flex justify-between mb-4">
            <h2 className="font-semibold">Add Offer</h2>
            <button onClick={() => setShowForm(false)}><X className="w-5 h-5" /></button>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field" placeholder="Title" required />
            <input value={form.titleMr} onChange={(e) => setForm({ ...form, titleMr: e.target.value })} className="input-field" placeholder="शीर्षक (मराठी)" />
            <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} className="input-field" placeholder="Coupon Code" />
            <select value={form.discountType} onChange={(e) => setForm({ ...form, discountType: e.target.value })} className="input-field">
              <option value="percentage">Percentage</option>
              <option value="fixed">Fixed</option>
            </select>
            <input type="number" value={form.discountValue} onChange={(e) => setForm({ ...form, discountValue: e.target.value })} className="input-field" placeholder="Discount Value" required />
            <input type="number" value={form.minOrderAmount} onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })} className="input-field" placeholder="Min Order Amount" />
            <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="input-field" required />
            <input type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} className="input-field" required />
            <div className="flex gap-4 sm:col-span-2">
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active</label>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isBanner} onChange={(e) => setForm({ ...form, isBanner: e.target.checked })} /> Banner</label>
            </div>
            <button type="submit" className="btn-primary sm:col-span-2">{t('save')}</button>
          </form>
        </div>
      )}

      <div className="space-y-4">
        {offers.map((offer) => (
          <div key={offer._id} className="card p-5 flex items-center justify-between">
            <div>
              <p className="font-medium">{offer.title}</p>
              <p className="text-sm text-gray-500">{offer.code && `Code: ${offer.code}`} • {offer.discountValue}{offer.discountType === 'percentage' ? '%' : '₹'} off</p>
            </div>
            <div className="flex items-center gap-3">
              <span className={`badge ${offer.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                {offer.isActive ? 'Active' : 'Inactive'}
              </span>
              <button onClick={() => handleDelete(offer._id)} className="text-red-500 p-1"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminOffers;

import { useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import api from '../../services/api';
import { formatPrice, getImageUrl } from '../../utils/helpers';
import LoadingSkeleton from '../../components/ui/LoadingSkeleton';
import toast from 'react-hot-toast';
import { Plus, Edit, Trash2, X } from 'lucide-react';

const AdminProducts = () => {
  const { t } = useLanguage();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    name: '', nameMr: '', mrp: '', price: '', stock: '', brand: '', weight: '',
    category: '', description: '', isAvailable: true, isFeatured: false, isBestSeller: false, isNewArrival: false,
  });
  const [images, setImages] = useState([]);

  const fetchProducts = () => {
    api.get('/products?limit=100')
      .then(({ data }) => setProducts(data.products))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchProducts();
    api.get('/categories/all').then(({ data }) => setCategories(data)).catch(() => api.get('/categories').then(({ data }) => setCategories(data)));
  }, []);

  const resetForm = () => {
    setForm({ name: '', nameMr: '', mrp: '', price: '', stock: '', brand: '', weight: '', category: '', description: '', isAvailable: true, isFeatured: false, isBestSeller: false, isNewArrival: false });
    setImages([]);
    setEditing(null);
    setShowForm(false);
  };

  const handleEdit = (product) => {
    setEditing(product._id);
    setForm({
      name: product.name, nameMr: product.nameMr || '', mrp: product.mrp, price: product.price,
      stock: product.stock, brand: product.brand || '', weight: product.weight || '',
      category: product.category?._id || product.category || '', description: product.description || '',
      isAvailable: product.isAvailable, isFeatured: product.isFeatured, isBestSeller: product.isBestSeller, isNewArrival: product.isNewArrival,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.entries(form).forEach(([key, val]) => formData.append(key, val));
    images.forEach((img) => formData.append('images', img));

    try {
      if (editing) {
        await api.put(`/products/${editing}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await api.post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      toast.success(t('save'));
      resetForm();
      fetchProducts();
    } catch {
      toast.error(t('error'));
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success(t('deleteProduct'));
      fetchProducts();
    } catch {
      toast.error(t('error'));
    }
  };

  if (loading) return <LoadingSkeleton type="list" />;

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">{t('products')}</h1>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> {t('addProduct')}
        </button>
      </div>

      {showForm && (
        <div className="card p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">{editing ? t('editProduct') : t('addProduct')}</h2>
            <button onClick={resetForm}><X className="w-5 h-5" /></button>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" placeholder={t('name')} required />
            <input value={form.nameMr} onChange={(e) => setForm({ ...form, nameMr: e.target.value })} className="input-field" placeholder="नाव (मराठी)" />
            <input type="number" value={form.mrp} onChange={(e) => setForm({ ...form, mrp: e.target.value })} className="input-field" placeholder={t('mrp')} required />
            <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="input-field" placeholder={t('price')} required />
            <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="input-field" placeholder={t('stock')} required />
            <input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="input-field" placeholder={t('brand')} />
            <input value={form.weight} onChange={(e) => setForm({ ...form, weight: e.target.value })} className="input-field" placeholder={t('weight')} />
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field" required>
              <option value="">{t('category')}</option>
              {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
            </select>
            <input type="file" multiple accept="image/*" onChange={(e) => setImages([...e.target.files])} className="input-field" />
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field sm:col-span-2 lg:col-span-3" placeholder={t('description')} rows={2} />
            <div className="flex flex-wrap gap-4 sm:col-span-2 lg:col-span-3">
              {['isAvailable', 'isFeatured', 'isBestSeller', 'isNewArrival'].map((key) => (
                <label key={key} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.checked })} className="rounded" />
                  {key.replace('is', '')}
                </label>
              ))}
            </div>
            <button type="submit" className="btn-primary sm:col-span-2 lg:col-span-3">{t('save')}</button>
          </form>
        </div>
      )}

      <div className="card overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b dark:border-gray-700">
              <th className="text-left py-3 px-4">Image</th>
              <th className="text-left py-3 px-4">{t('name')}</th>
              <th className="text-left py-3 px-4">{t('price')}</th>
              <th className="text-left py-3 px-4">{t('stock')}</th>
              <th className="text-left py-3 px-4">{t('actions')}</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id} className="border-b dark:border-gray-700/50">
                <td className="py-3 px-4">
                  <img src={getImageUrl(p.images?.[0])} alt="" className="w-10 h-10 rounded-lg object-cover" />
                </td>
                <td className="py-3 px-4 font-medium">{p.name}</td>
                <td className="py-3 px-4">{formatPrice(p.price)}</td>
                <td className="py-3 px-4">
                  <span className={p.stock <= 10 ? 'text-red-600 font-medium' : ''}>{p.stock}</span>
                </td>
                <td className="py-3 px-4">
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(p)} className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"><Edit className="w-4 h-4" /></button>
                    <button onClick={() => handleDelete(p._id)} className="p-1.5 hover:bg-red-50 text-red-600 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminProducts;

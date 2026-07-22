import { useEffect, useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, X } from 'lucide-react';

const AdminCategories = () => {
  const { t } = useLanguage();
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', nameMr: '', description: '', sortOrder: 0 });

  const fetchCategories = () => {
    api.get('/categories/all').then(({ data }) => setCategories(data)).catch(() => api.get('/categories').then(({ data }) => setCategories(data)));
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/categories', form);
      toast.success(t('save'));
      setShowForm(false);
      setForm({ name: '', nameMr: '', description: '', sortOrder: 0 });
      fetchCategories();
    } catch {
      toast.error(t('error'));
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      fetchCategories();
    } catch {
      toast.error(t('error'));
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">{t('categories')}</h1>
        <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      {showForm && (
        <div className="card p-6 mb-6">
          <div className="flex justify-between mb-4">
            <h2 className="font-semibold">Add Category</h2>
            <button onClick={() => setShowForm(false)}><X className="w-5 h-5" /></button>
          </div>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" placeholder="Name (English)" required />
            <input value={form.nameMr} onChange={(e) => setForm({ ...form, nameMr: e.target.value })} className="input-field" placeholder="नाव (मराठी)" required />
            <input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} className="input-field" placeholder="Sort Order" />
            <button type="submit" className="btn-primary sm:col-span-2">{t('save')}</button>
          </form>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {categories.map((cat) => (
          <div key={cat._id} className="card p-4 flex items-center justify-between">
            <div>
              <p className="font-medium">{cat.name}</p>
              <p className="text-sm text-gray-500">{cat.nameMr}</p>
            </div>
            <button onClick={() => handleDelete(cat._id)} className="text-red-500 p-1"><Trash2 className="w-4 h-4" /></button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminCategories;

import { useEffect, useState } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';
import { User, MapPin, Heart, Lock } from 'lucide-react';

const Profile = () => {
  const { t } = useLanguage();
  const { user, updateProfile } = useAuth();
  const [tab, setTab] = useState('profile');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [addresses, setAddresses] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [addressForm, setAddressForm] = useState({ name: '', phone: '', address: '', village: '', landmark: '', pincode: '' });
  const [showAddressForm, setShowAddressForm] = useState(false);

  useEffect(() => {
    if (user) setForm({ name: user.name, email: user.email, phone: user.phone, password: '' });
  }, [user]);

  useEffect(() => {
    if (tab === 'addresses') api.get('/addresses').then(({ data }) => setAddresses(data));
    if (tab === 'wishlist') api.get('/wishlist').then(({ data }) => setWishlist(data.products || []));
  }, [tab]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    try {
      const data = { name: form.name, email: form.email, phone: form.phone };
      if (form.password) data.password = form.password;
      await updateProfile(data);
      toast.success(t('save'));
    } catch {
      toast.error(t('error'));
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      await api.post('/addresses', addressForm);
      const { data } = await api.get('/addresses');
      setAddresses(data);
      setShowAddressForm(false);
      toast.success(t('addAddress'));
    } catch {
      toast.error(t('error'));
    }
  };

  const tabs = [
    { id: 'profile', label: t('profile'), icon: User },
    { id: 'addresses', label: t('addresses'), icon: MapPin },
    { id: 'wishlist', label: t('wishlist'), icon: Heart },
    { id: 'password', label: t('changePassword'), icon: Lock },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <h1 className="text-2xl font-bold mb-6">{t('myProfile')}</h1>

      <div className="flex gap-2 mb-6 overflow-x-auto">
        {tabs.map((tabItem) => (
          <button
            key={tabItem.id}
            onClick={() => setTab(tabItem.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${tab === tabItem.id ? 'bg-primary-600 text-white' : 'bg-gray-100 dark:bg-gray-800'}`}
          >
            <tabItem.icon className="w-4 h-4" /> {tabItem.label}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <div className="card p-6">
          <form onSubmit={handleProfileUpdate} className="space-y-4 max-w-md">
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" placeholder={t('name')} />
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" placeholder={t('email')} />
            <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input-field" placeholder={t('phone')} />
            <button type="submit" className="btn-primary">{t('save')}</button>
          </form>
        </div>
      )}

      {tab === 'password' && (
        <div className="card p-6">
          <form onSubmit={handleProfileUpdate} className="space-y-4 max-w-md">
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-field" placeholder={t('password')} minLength={6} />
            <button type="submit" className="btn-primary">{t('changePassword')}</button>
          </form>
        </div>
      )}

      {tab === 'addresses' && (
        <div>
          <button onClick={() => setShowAddressForm(!showAddressForm)} className="btn-primary mb-4">{t('addAddress')}</button>
          {showAddressForm && (
            <form onSubmit={handleAddAddress} className="card p-6 mb-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input value={addressForm.name} onChange={(e) => setAddressForm({ ...addressForm, name: e.target.value })} className="input-field" placeholder={t('name')} required />
              <input value={addressForm.phone} onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })} className="input-field" placeholder={t('phone')} required />
              <input value={addressForm.address} onChange={(e) => setAddressForm({ ...addressForm, address: e.target.value })} className="input-field sm:col-span-2" placeholder={t('address')} required />
              <input value={addressForm.village} onChange={(e) => setAddressForm({ ...addressForm, village: e.target.value })} className="input-field" placeholder={t('village')} />
              <input value={addressForm.pincode} onChange={(e) => setAddressForm({ ...addressForm, pincode: e.target.value })} className="input-field" placeholder={t('pincode')} required />
              <button type="submit" className="btn-primary sm:col-span-2">{t('save')}</button>
            </form>
          )}
          <div className="space-y-3">
            {addresses.map((addr) => (
              <div key={addr._id} className="card p-4">
                <p className="font-medium">{addr.name} - {addr.phone}</p>
                <p className="text-sm text-gray-500">{addr.address}, {addr.village} - {addr.pincode}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'wishlist' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {wishlist.length === 0 ? <p className="text-gray-500 col-span-full text-center py-8">{t('noProducts')}</p> :
            wishlist.map((p) => (
              <div key={p._id} className="card p-4 text-center">
                <img src={p.images?.[0]} alt="" className="w-full aspect-square object-cover rounded-xl mb-2" />
                <p className="font-medium text-sm">{p.name}</p>
                <p className="text-primary-600 font-bold">₹{p.price}</p>
              </div>
            ))}
        </div>
      )}
    </div>
  );
};

export default Profile;

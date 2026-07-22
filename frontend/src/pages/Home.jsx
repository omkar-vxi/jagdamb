import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import api from '../services/api';
import ProductCard from '../components/products/ProductCard';
import CategoryCard from '../components/products/CategoryCard';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import {
  Truck, Shield, IndianRupee, Store, Phone, MessageCircle,
  Star, MapPin, Clock, ChevronRight,
} from 'lucide-react';

const Home = () => {
  const { t, getLocalized } = useLanguage();
  const [storeInfo, setStoreInfo] = useState({});
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [bestSellers, setBestSellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [offers, setOffers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [store, cats, feat, best, newest, bannerOffers, revs] = await Promise.all([
          api.get('/store-info'),
          api.get('/categories'),
          api.get('/products?featured=true&limit=8'),
          api.get('/products?bestseller=true&limit=8'),
          api.get('/products?new=true&limit=8'),
          api.get('/offers/banners'),
          api.get('/reviews/store'),
        ]);
        setStoreInfo(store.data);
        setCategories(cats.data.slice(0, 12));
        setFeatured(feat.data.products);
        setBestSellers(best.data.products);
        setNewArrivals(newest.data.products);
        setOffers(bannerOffers.data);
        setReviews(revs.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const features = [
    { icon: Truck, title: t('fastDelivery'), color: 'text-blue-600 bg-blue-50' },
    { icon: IndianRupee, title: t('bestPrices'), color: 'text-green-600 bg-green-50' },
    { icon: Shield, title: t('freshProducts'), color: 'text-purple-600 bg-purple-50' },
    { icon: Store, title: t('localStore'), color: 'text-orange-600 bg-orange-50' },
  ];

  if (loading) return <LoadingSkeleton />;

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary-600 via-primary-700 to-primary-800 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-72 h-72 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-10 right-10 w-96 h-96 bg-accent-400 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <div className="max-w-2xl">
            <span className="inline-block px-4 py-1.5 bg-white/20 rounded-full text-sm font-medium mb-6 backdrop-blur-sm">
              🎉 {t('freeDelivery')}
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold mb-4 leading-tight">
              {getLocalized(storeInfo, 'name') || 'श्री गणेश किराणा & जनरल स्टोअर'}
            </h1>
            <p className="text-lg text-primary-100 mb-2">{getLocalized(storeInfo, 'tagline') || t('heroSubtitle')}</p>
            <p className="text-primary-200 mb-6 flex items-center gap-2">
              <MapPin className="w-4 h-4" /> {getLocalized(storeInfo, 'address')}
            </p>
            <div className="flex flex-wrap gap-3 mb-8">
              <Link to="/shop" className="btn-accent flex items-center gap-2">
                {t('orderNow')} <ChevronRight className="w-4 h-4" />
              </Link>
              <a href={`tel:${storeInfo.phone}`} className="bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white font-medium py-2.5 px-5 rounded-xl flex items-center gap-2 transition-all">
                <Phone className="w-4 h-4" /> {t('callNow')}
              </a>
              <a href={`https://wa.me/${storeInfo.whatsapp}`} target="_blank" rel="noopener noreferrer" className="bg-green-500 hover:bg-green-600 text-white font-medium py-2.5 px-5 rounded-xl flex items-center gap-2 transition-all">
                <MessageCircle className="w-4 h-4" /> {t('whatsapp')}
              </a>
            </div>
            <div className="flex items-center gap-4 text-sm text-primary-200">
              <Clock className="w-4 h-4" />
              <span>{getLocalized(storeInfo, 'timings')}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Offers Banner */}
      {offers.length > 0 && (
        <section className="bg-accent-500 text-white py-3 overflow-hidden">
          <div className="animate-marquee whitespace-nowrap">
            {offers.map((offer, i) => (
              <span key={i} className="mx-8 text-sm font-medium">
                🏷️ {offer.title} | {offer.titleMr}
              </span>
            ))}
          </div>
        </section>
      )}

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f, i) => (
            <div key={i} className="card p-5 text-center hover:shadow-md transition-shadow">
              <div className={`w-12 h-12 rounded-xl ${f.color} flex items-center justify-center mx-auto mb-3`}>
                <f.icon className="w-6 h-6" />
              </div>
              <h3 className="font-medium text-sm">{f.title}</h3>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">{t('categories')}</h2>
          <Link to="/shop" className="text-primary-600 text-sm font-medium flex items-center gap-1 hover:underline">
            {t('viewAll')} <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {categories.map((cat) => <CategoryCard key={cat._id} category={cat} />)}
        </div>
      </section>

      {/* Popular Products */}
      <ProductSection title={t('popularProducts')} products={featured} viewAll="/shop?featured=true" />

      {/* Best Sellers */}
      <ProductSection title={t('bestSellers')} products={bestSellers} viewAll="/shop?bestseller=true" />

      {/* New Arrivals */}
      <ProductSection title={t('newArrivals')} products={newArrivals} viewAll="/shop?new=true" />

      {/* About */}
      <section className="bg-primary-50 dark:bg-primary-900/20 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-2xl font-bold mb-4">{t('aboutStore')}</h2>
          <p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto leading-relaxed">
            {getLocalized(storeInfo, 'about') || t('aboutText')}
          </p>
          <p className="mt-4 text-primary-600 font-medium">— {getLocalized(storeInfo, 'owner')}</p>
        </div>
      </section>

      {/* Reviews */}
      {reviews.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <h2 className="text-2xl font-bold mb-6 text-center">{t('customerReviews')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {reviews.map((review) => (
              <div key={review._id} className="card p-5">
                <div className="flex gap-1 mb-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                  ))}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">"{review.comment}"</p>
                <p className="font-medium text-sm">— {review.name}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Map */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <h2 className="text-2xl font-bold mb-6 text-center">{t('contact')}</h2>
        <div className="card overflow-hidden h-64 sm:h-80">
          <iframe
            title="Store Location"
            src={storeInfo.mapUrl || 'https://maps.google.com/maps?q=Sangli,Maharashtra,India&z=13&output=embed'}
            className="w-full h-full border-0"
            loading="lazy"
          />
        </div>
      </section>
    </div>
  );
};

const ProductSection = ({ title, products, viewAll }) => {
  const { t } = useLanguage();
  if (!products?.length) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold">{title}</h2>
        <Link to={viewAll} className="text-primary-600 text-sm font-medium flex items-center gap-1 hover:underline">
          {t('viewAll')} <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {products.map((p) => <ProductCard key={p._id} product={p} />)}
      </div>
    </section>
  );
};

export default Home;

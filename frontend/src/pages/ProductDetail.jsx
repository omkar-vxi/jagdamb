import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useCart } from '../contexts/CartContext';
import api from '../services/api';
import ProductCard from '../components/products/ProductCard';
import LoadingSkeleton from '../components/ui/LoadingSkeleton';
import { formatPrice, getDiscount, getImageUrl, addToRecentlyViewed } from '../utils/helpers';
import { ShoppingCart, Minus, Plus, Star, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

const ProductDetail = () => {
  const { id } = useParams();
  const { t, getLocalized } = useLanguage();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const [prod, rel] = await Promise.all([
          api.get(`/products/${id}`),
          api.get(`/products/${id}/related`),
        ]);
        setProduct(prod.data);
        setRelated(rel.data);
        addToRecentlyViewed(prod.data);
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-8"><LoadingSkeleton count={1} /></div>;
  if (!product) return <div className="text-center py-16"><p>{t('noProducts')}</p></div>;

  const discount = getDiscount(product.mrp, product.price);
  const outOfStock = !product.isAvailable || product.stock === 0;

  const handleAdd = async () => {
    try {
      await addToCart(product._id, quantity);
      toast.success(t('addToCart'));
    } catch {
      toast.error(t('error'));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 animate-fade-in">
      <Link to="/shop" className="inline-flex items-center gap-2 text-primary-600 mb-6 hover:underline">
        <ArrowLeft className="w-4 h-4" /> {t('shop')}
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
        <div>
          <div className="card aspect-square overflow-hidden mb-4">
            <img src={getImageUrl(product.images?.[selectedImage])} alt="" className="w-full h-full object-cover" />
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-2">
              {product.images.map((img, i) => (
                <button key={i} onClick={() => setSelectedImage(i)} className={`w-16 h-16 rounded-lg overflow-hidden border-2 ${selectedImage === i ? 'border-primary-600' : 'border-transparent'}`}>
                  <img src={getImageUrl(img)} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-sm text-gray-500 mb-1">{product.brand} • {product.weight}</p>
          <h1 className="text-2xl sm:text-3xl font-bold mb-4">{getLocalized(product, 'name')}</h1>

          {product.rating > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <div className="flex">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className={`w-4 h-4 ${i < Math.round(product.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                ))}
              </div>
              <span className="text-sm text-gray-500">({product.numReviews})</span>
            </div>
          )}

          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl font-bold text-primary-600">{formatPrice(product.price)}</span>
            {product.mrp > product.price && (
              <>
                <span className="text-lg text-gray-400 line-through">{formatPrice(product.mrp)}</span>
                <span className="badge bg-accent-500 text-white">{discount}% OFF</span>
              </>
            )}
          </div>

          <p className="text-gray-600 dark:text-gray-300 mb-6 leading-relaxed">
            {getLocalized(product, 'description') || `${getLocalized(product, 'name')} - ${product.brand} ${product.weight}`}
          </p>

          <div className="mb-6">
            {outOfStock ? (
              <span className="badge bg-red-100 text-red-800 text-sm">{t('outOfStock')}</span>
            ) : product.stock <= 10 ? (
              <span className="badge bg-yellow-100 text-yellow-800 text-sm">{t('lowStock')} ({product.stock})</span>
            ) : (
              <span className="badge bg-green-100 text-green-800 text-sm">{t('inStock')}</span>
            )}
          </div>

          {!outOfStock && (
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center border rounded-xl overflow-hidden">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="p-3 hover:bg-gray-100 dark:hover:bg-gray-700">
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 font-medium">{quantity}</span>
                <button onClick={() => setQuantity(Math.min(product.stock, quantity + 1))} className="p-3 hover:bg-gray-100 dark:hover:bg-gray-700">
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <button onClick={handleAdd} className="btn-primary flex-1 flex items-center justify-center gap-2">
                <ShoppingCart className="w-5 h-5" /> {t('addToCart')}
              </button>
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section>
          <h2 className="text-xl font-bold mb-4">{t('relatedProducts')}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {related.map((p) => <ProductCard key={p._id} product={p} />)}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetail;

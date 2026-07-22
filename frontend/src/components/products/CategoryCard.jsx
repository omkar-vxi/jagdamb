import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { getImageUrl } from '../../utils/helpers';

const CategoryCard = ({ category }) => {
  const { getLocalized } = useLanguage();

  return (
    <Link
      to={`/shop?category=${category._id}`}
      className="card group hover:shadow-md transition-all hover:-translate-y-0.5 text-center p-4"
    >
      <div className="w-16 h-16 mx-auto mb-3 rounded-2xl bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center overflow-hidden">
        {category.image ? (
          <img src={getImageUrl(category.image)} alt="" className="w-full h-full object-cover" />
        ) : (
          <span className="text-2xl">🛍️</span>
        )}
      </div>
      <h3 className="text-sm font-medium group-hover:text-primary-600 transition-colors">
        {getLocalized(category, 'name')}
      </h3>
    </Link>
  );
};

export default CategoryCard;

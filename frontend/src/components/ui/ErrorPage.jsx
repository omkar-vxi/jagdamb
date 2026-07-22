import { Link } from 'react-router-dom';
import { useLanguage } from '../../contexts/LanguageContext';
import { Home } from 'lucide-react';

const ErrorPage = ({ code = 404, message }) => {
  const { t } = useLanguage();

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center animate-fade-in">
        <h1 className="text-8xl font-bold text-primary-600 mb-4">{code}</h1>
        <h2 className="text-2xl font-semibold mb-2">{message || t('pageNotFound')}</h2>
        <p className="text-gray-500 mb-8">{t('error')}</p>
        <Link to="/" className="btn-primary inline-flex items-center gap-2">
          <Home className="w-5 h-5" /> {t('goHome')}
        </Link>
      </div>
    </div>
  );
};

export default ErrorPage;

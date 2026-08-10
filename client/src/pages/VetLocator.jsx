import { useState } from 'react';
import { useTranslation } from 'react-i18next';

const VetLocator = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const { t } = useTranslation();

    const handleSearch = (e) => {
        e.preventDefault();
        alert(`Searching for clinics near: ${searchQuery}`);
    };

    return (
        <section className="encyclopedia-section" style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ textAlign: 'center', maxWidth: '600px' }}>
                <i className="fa-solid fa-user-doctor" style={{ fontSize: '4rem', color: 'var(--primary)', marginBottom: '1.5rem', background: 'rgba(245, 158, 11, 0.1)', padding: '20px', borderRadius: '50%' }}></i>
                <h2 style={{ fontSize: '3.5rem', marginBottom: '1rem', fontWeight: 800 }}>{t('vet.title1')} <span className="highlight">{t('vet.title2')}</span></h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem', fontSize: '1.1rem', lineHeight: 1.6 }}>
                    {t('vet.desc')}
                </p>
                
                <form onSubmit={handleSearch} className="search-bar" style={{ width: '100%', maxWidth: '500px', margin: '0 auto' }}>
                    <i className="fa-solid fa-location-dot"></i>
                    <input 
                        type="text" 
                        placeholder={t('vet.placeholder')} 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                    <button type="submit" className="btn-search">{t('vet.search')}</button>
                </form>
            </div>
        </section>
    );
};

export default VetLocator;

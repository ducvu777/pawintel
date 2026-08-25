import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Encyclopedia = () => {
    const [breeds, setBreeds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const { t } = useTranslation();

    const fetchImagesForBreeds = async (data) => {
        return await Promise.all(data.map(async (breed) => {
            let imgUrl = 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=400&q=80';
            try {
                const nameParts = breed.name.toLowerCase().split(' ');
                const breedSlug = nameParts.length > 1 ? `${nameParts[1]}/${nameParts[0]}` : nameParts[0];
                const imgRes = await fetch(`https://dog.ceo/api/breed/${breedSlug}/images/random`);
                const imgData = await imgRes.json();
                if (imgData.status === 'success') {
                    imgUrl = imgData.message;
                }
            } catch (e) {
                console.error('Image fetch error', e);
            }
            return { 
                ...breed, 
                imgUrl,
                origin: breed.origin || breed.country_of_origin || 'Unknown',
                behavior: breed.behavior || breed.behavior_traits || 'Unknown'
            };
        }));
    };

    const fetchBreeds = async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('/api/breeds');
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const data = await response.json();
            const dataWithImages = await fetchImagesForBreeds(data);
            setBreeds(dataWithImages);
        } catch (err) {
            console.error("Failed to fetch breeds:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBreeds();
    }, []);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!searchQuery.trim()) {
            fetchBreeds();
            return;
        }
        
        setIsSearching(true);
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('/api/breeds/search', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ query: searchQuery })
            });
            
            if (!response.ok) throw new Error('Search failed');
            
            const data = await response.json();
            const dataWithImages = await fetchImagesForBreeds(data);
            setBreeds(dataWithImages);
        } catch (err) {
            console.error("Search error:", err);
            setError("Failed to perform smart search. Please try again.");
        } finally {
            setIsSearching(false);
            setLoading(false);
        }
    };

    return (
        <section id="encyclopedia" className="encyclopedia-section">
            <div className="encyclopedia-header">
                <div className="encyclopedia-header-left">
                    <h2>{t('encyclopedia.title1')} <span className="highlight">{t('encyclopedia.title2')}</span></h2>
                    <p>{t('encyclopedia.desc')}</p>
                    
                    <form onSubmit={handleSearch} className="search-bar-premium" style={{ marginTop: '1.5rem', maxWidth: '600px', width: '100%' }}>
                        <i className="fa-solid fa-magnifying-glass" style={{ color: 'var(--primary)' }}></i>
                        <input 
                            type="text" 
                            placeholder="Try 'Show friendly dogs for kids' or 'Small dogs for apartments'..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{ outline: 'none' }}
                        />
                        <button type="submit" className="btn-search-premium" disabled={isSearching}>
                            {isSearching ? <i className="fa-solid fa-spinner fa-spin"></i> : 'Search AI'}
                        </button>
                        {searchQuery && (
                            <button type="button" onClick={() => { setSearchQuery(''); fetchBreeds(); }} style={{ background: 'none', border: 'none', color: '#cbd5e1', cursor: 'pointer', marginLeft: '10px' }}>
                                <i className="fa-solid fa-times"></i>
                            </button>
                        )}
                    </form>
                </div>
                <div className="encyclopedia-header-right">
                    <Link to="/scanner" style={{textDecoration: 'none'}}>
                        <button className="btn-primary">{t('encyclopedia.button')}</button>
                    </Link>
                </div>
            </div>
            
            <div className="breed-grid">
                {loading && <div className="loading-state">{t('encyclopedia.loading')}</div>}
                {error && <div className="error-state">Error: {error}</div>}
                
                {!loading && !error && breeds.map((breed, index) => (
                    <div 
                        key={index} 
                        className="breed-card"
                        style={{ animation: `fadeInUp 0.5s ease forwards ${index * 0.05}s`, opacity: 0 }}
                    >
                        <div className="breed-image-new" style={{backgroundImage: `url('${breed.imgUrl}')`}}></div>
                        <div className="breed-name-bar">
                            <h3>{breed.name}</h3>
                        </div>
                        <div className="breed-hover-overlay">
                            <div className="overlay-details">
                                <p><i className="fa-solid fa-earth-americas highlight"></i> <strong>{t('encyclopedia.origin')}</strong> <br/>{breed.origin}</p>
                                <p><i className="fa-solid fa-heart-pulse highlight"></i> <strong>{t('encyclopedia.life')}</strong> <br/>{breed.life_expectancy}</p>
                                <p><i className="fa-solid fa-paw highlight"></i> <strong>{t('encyclopedia.behavior')}</strong> <br/>{breed.behavior}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default Encyclopedia;

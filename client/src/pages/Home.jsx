import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Home = () => {
    const { t } = useTranslation();
    const [inputValue, setInputValue] = useState('');

    const handleAskAI = () => {
        if (!inputValue.trim()) return;
        const event = new CustomEvent('open-chatbot', { detail: { message: inputValue } });
        window.dispatchEvent(event);
        setInputValue('');
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleAskAI();
        }
    };

    return (
        <header id="home" className="hero-section">
            {/* Ambient Background Glows */}
            <div className="ambient-glow glow-1"></div>
            <div className="ambient-glow glow-2"></div>
            
            <div className="hero-container">
                <div className="hero-text-content">
                    <div className="badge-pill">
                        <span className="badge-dot"></span>
                        {t('home.badge')}
                    </div>
                    
                    <h1 className="hero-title">
                        {t('home.title1')} <br/>
                        <span className="text-gradient">{t('home.title2')}</span>
                    </h1>
                    
                    <p className="hero-description">
                        {t('home.desc')}
                    </p>
                    
                    <div className="hero-search-wrapper">
                        <div className="search-bar-premium">
                            <i className="fa-solid fa-wand-magic-sparkles text-gradient"></i>
                            <input 
                                type="text" 
                                placeholder={t('home.placeholder')} 
                                value={inputValue}
                                onChange={(e) => setInputValue(e.target.value)}
                                onKeyPress={handleKeyPress}
                            />
                            <button className="btn-search-premium" onClick={handleAskAI}>
                                {t('home.ask_ai')} <i className="fa-solid fa-arrow-right"></i>
                            </button>
                        </div>
                    </div>
                    
                    <div className="quick-actions">
                        <span>{t('home.popular')}</span>
                        <Link to="/scanner" className="action-tag">{t('nav.scanner')}</Link>
                        <Link to="/encyclopedia" className="action-tag">{t('nav.encyclopedia')}</Link>
                        <Link to="/vet" className="action-tag">{t('nav.vet')}</Link>
                    </div>
                </div>

                <div className="hero-visual">
                    <div className="visual-orb"></div>
                    <div className="hero-graphics-container" style={{ position: 'relative' }}>
                        <div className="hero-image-wrapper">
                            <div style={{ position: 'relative', borderRadius: '24px', overflow: 'hidden' }}>
                                <img 
                                    src="https://images.unsplash.com/photo-1583337130417-3346a1be7dee?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80" 
                                    alt="Smart Dog" 
                                    className="hero-main-img" 
                                />
                                {/* Scanning beam effect overlay perfectly clipped to image */}
                                <div className="scan-beam"></div>
                            </div>
                        </div>
                        
                        {/* Floating UI Elements moved outside overflow: hidden */}
                        <div className="float-card premium-card-1">
                            <div className="card-icon-box">
                                <i className="fa-solid fa-check"></i>
                            </div>
                            <div className="premium-card-info">
                                <h4>{t('home.identified')}</h4>
                                <p style={{ whiteSpace: 'nowrap' }}>{t('home.match')}</p>
                            </div>
                        </div>

                        <div className="float-card premium-card-2">
                            <div className="card-avatar">
                                <i className="fa-solid fa-robot"></i>
                            </div>
                            <div className="premium-card-info">
                                <h4>{t('home.assistant')}</h4>
                                <p className="status-online">{t('home.online')}</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};
export default Home;

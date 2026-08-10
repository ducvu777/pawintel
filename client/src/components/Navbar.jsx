import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Navbar = () => {
    const location = useLocation();
    const { t, i18n } = useTranslation();
    
    const toggleLanguage = () => {
        const newLang = i18n.language === 'en' ? 'vi' : 'en';
        i18n.changeLanguage(newLang);
        localStorage.setItem('language', newLang);
    };
    
    return (
        <nav className="navbar">
            <div className="logo"><i className="fa-solid fa-paw highlight"></i> PawIntel</div>
            <ul className="nav-links">
                <li><Link to="/" className={location.pathname === '/' ? 'active' : ''}>{t('nav.home')}</Link></li>
                <li><Link to="/scanner" className={location.pathname === '/scanner' ? 'active' : ''}>{t('nav.scanner')}</Link></li>
                <li><Link to="/encyclopedia" className={location.pathname === '/encyclopedia' ? 'active' : ''}>{t('nav.encyclopedia')}</Link></li>
                <li><Link to="/vet" className={location.pathname === '/vet' ? 'active' : ''}>{t('nav.vet')}</Link></li>
            </ul>
            <div className="auth-buttons" style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                <button 
                    onClick={toggleLanguage} 
                    style={{
                        background: 'transparent', 
                        border: '1px solid rgba(255,255,255,0.2)', 
                        color: 'white', 
                        padding: '5px 10px', 
                        borderRadius: '20px', 
                        cursor: 'pointer',
                        fontSize: '0.9rem',
                        fontWeight: '600'
                    }}
                >
                    <i className="fa-solid fa-globe" style={{marginRight: '5px'}}></i>
                    {i18n.language.toUpperCase()}
                </button>
                <button className="btn-primary">{t('nav.signin')}</button>
            </div>
        </nav>
    );
};
export default Navbar;

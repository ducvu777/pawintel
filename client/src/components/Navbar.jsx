import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useState, useEffect } from 'react';

const Navbar = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [user, setUser] = useState(null);

    useEffect(() => {
        const checkAuth = () => {
            const token = localStorage.getItem('token');
            setIsLoggedIn(!!token);
            if (token) {
                try {
                    const userData = JSON.parse(localStorage.getItem('user'));
                    setUser(userData);
                } catch (e) {
                    setUser(null);
                }
            } else {
                setUser(null);
            }
        };
        checkAuth();
        window.addEventListener('auth-change', checkAuth);
        return () => window.removeEventListener('auth-change', checkAuth);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setIsLoggedIn(false);
        navigate('/');
    };
    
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
                {isLoggedIn && <li><Link to="/my-dogs" className={location.pathname === '/my-dogs' ? 'active' : ''}>{t('nav.my_dogs')}</Link></li>}
                {isLoggedIn && <li><Link to="/recommendation" className={location.pathname === '/recommendation' ? 'active' : ''}>{t('nav.recommendation')}</Link></li>}
                {isLoggedIn && <li><Link to="/nutrition" className={location.pathname === '/nutrition' ? 'active' : ''}>{i18n.language === 'vi' ? 'Dinh Dưỡng' : 'Nutrition Plan'}</Link></li>}
                {isLoggedIn && <li><Link to="/chat-history" className={location.pathname === '/chat-history' ? 'active' : ''}>{t('nav.chat_history')}</Link></li>}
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
                {isLoggedIn ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {user && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginRight: '5px' }}>
                                <div style={{ 
                                    width: '32px', height: '32px', 
                                    borderRadius: '50%', background: 'var(--primary)', 
                                    color: '#0b1120', display: 'flex', 
                                    justifyContent: 'center', alignItems: 'center', 
                                    fontWeight: 'bold', fontSize: '1rem',
                                    textTransform: 'uppercase'
                                }}>
                                    {user.name ? user.name.charAt(0) : 'U'}
                                </div>
                                <span style={{ color: 'white', fontWeight: '600', fontSize: '0.9rem' }}>
                                    {user.name}
                                </span>
                            </div>
                        )}
                        <button onClick={handleLogout} className="btn-primary" style={{ background: '#ff4d4f', padding: '8px 16px', fontSize: '0.9rem' }}>
                            {t('nav.logout') || 'Logout'}
                        </button>
                    </div>
                ) : (
                    <Link to="/auth">
                        <button className="btn-primary">{t('nav.signin')}</button>
                    </Link>
                )}
            </div>
        </nav>
    );
};
export default Navbar;

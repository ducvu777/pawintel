import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
    const location = useLocation();
    
    return (
        <nav className="navbar">
            <div className="logo"><i className="fa-solid fa-paw highlight"></i> PawIntel</div>
            <ul className="nav-links">
                <li><Link to="/" className={location.pathname === '/' ? 'active' : ''}>Home</Link></li>
                <li><Link to="/scanner" className={location.pathname === '/scanner' ? 'active' : ''}>AI Scanner</Link></li>
                <li><Link to="/encyclopedia" className={location.pathname === '/encyclopedia' ? 'active' : ''}>Encyclopedia</Link></li>
                <li><Link to="/vet" className={location.pathname === '/vet' ? 'active' : ''}>Vet Locator</Link></li>
            </ul>
            <div className="auth-buttons">
                <button className="btn-primary">Sign In</button>
            </div>
        </nav>
    );
};
export default Navbar;

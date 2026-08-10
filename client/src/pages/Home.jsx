import { Link } from 'react-router-dom';

const Home = () => {
    return (
        <header id="home" className="hero-section">
            {/* Ambient Background Glows */}
            <div className="ambient-glow glow-1"></div>
            <div className="ambient-glow glow-2"></div>
            
            <div className="hero-container">
                <div className="hero-text-content">
                    <div className="badge-pill">
                        <span className="badge-dot"></span>
                        PawIntel AI v2.0 is live
                    </div>
                    
                    <h1 className="hero-title">
                        Discover Your Perfect <br/>
                        <span className="text-gradient">Canine Companion</span>
                    </h1>
                    
                    <p className="hero-description">
                        Experience the future of pet care. Upload a photo for instant AI breed identification, get personalized recommendations, and chat with our smart veterinary assistant.
                    </p>
                    
                    <div className="hero-search-wrapper">
                        <div className="search-bar-premium">
                            <i className="fa-solid fa-wand-magic-sparkles text-gradient"></i>
                            <input type="text" placeholder="e.g., 'Friendly dogs for small apartments...'" />
                            <button className="btn-search-premium">
                                Ask AI <i className="fa-solid fa-arrow-right"></i>
                            </button>
                        </div>
                    </div>
                    
                    <div className="quick-actions">
                        <span>Popular:</span>
                        <Link to="/scanner" className="action-tag">AI Scanner</Link>
                        <Link to="/encyclopedia" className="action-tag">Breed Guide</Link>
                        <Link to="/vet-locator" className="action-tag">Find Vets</Link>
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
                                <h4>Breed Identified</h4>
                                <p style={{ whiteSpace: 'nowrap' }}>Golden Retriever • 99.2% Match</p>
                            </div>
                        </div>

                        <div className="float-card premium-card-2">
                            <div className="card-avatar">
                                <i className="fa-solid fa-robot"></i>
                            </div>
                            <div className="premium-card-info">
                                <h4>PawBot Assistant</h4>
                                <p className="status-online">Online & Ready</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
};
export default Home;

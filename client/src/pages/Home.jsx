import { Link } from 'react-router-dom';

const Home = () => {
    return (
        <header id="home" className="hero">
            <div className="hero-content">
                <h1>Discover Your Perfect <span className="highlight">Canine Companion</span></h1>
                <p>Experience the future of pet care with our AI-driven breed identification, personalized recommendations, and smart chatbot assistance.</p>
                <div className="search-bar">
                    <i className="fa-solid fa-search"></i>
                    <input type="text" placeholder="e.g. Friendly dogs for small apartments..." />
                    <button className="btn-search">Ask AI</button>
                </div>
            </div>
            <div className="hero-graphics">
                {/* Glassmorphic floating cards */}
                <div className="floating-card card-1">
                    <img src="https://images.unsplash.com/photo-1543466835-00a7907e9de1?ixlib=rb-4.0.3&auto=format&fit=crop&w=200&q=80" alt="Beagle" />
                    <div className="card-info">
                        <h4>Beagle</h4>
                        <p>98% Match</p>
                    </div>
                </div>
                <div className="floating-card card-2">
                    <i className="fa-solid fa-robot"></i>
                    <div className="card-info">
                        <h4>AI PawBot</h4>
                        <p>Online now</p>
                    </div>
                </div>
            </div>
        </header>
    );
};
export default Home;

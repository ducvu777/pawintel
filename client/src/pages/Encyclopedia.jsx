import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const Encyclopedia = () => {
    const [breeds, setBreeds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchBreeds = async () => {
            try {
                // Hardcoded mock data to replace backend API temporarily
                const mockData = [
                    { name: 'Golden Retriever', origin: 'Scotland', behavior: 'Intelligent, friendly, and devoted', life_expectancy: '10-12 years' },
                    { name: 'Husky', origin: 'Siberia', behavior: 'Outgoing, mischievous, loyal', life_expectancy: '12-14 years' },
                    { name: 'Pug', origin: 'China', behavior: 'Charming, mischievous, loving', life_expectancy: '13-15 years' },
                    { name: 'Beagle', origin: 'England', behavior: 'Merry, friendly, curious', life_expectancy: '10-15 years' },
                    { name: 'French Bulldog', origin: 'France', behavior: 'Adaptable, playful, smart', life_expectancy: '10-12 years' },
                    { name: 'Boxer', origin: 'Germany', behavior: 'Fun-loving, active, loyal', life_expectancy: '10-12 years' },
                    { name: 'Shiba', origin: 'Japan', behavior: 'Alert, active, attentive', life_expectancy: '13-16 years' },
                    { name: 'Akita', origin: 'Japan', behavior: 'Courageous, dignified, profoundly loyal', life_expectancy: '10-13 years' },
                    { name: 'Pomeranian', origin: 'Germany', behavior: 'Inquisitive, bold, lively', life_expectancy: '12-16 years' },
                    { name: 'Chihuahua', origin: 'Mexico', behavior: 'Charming, graceful, sassy', life_expectancy: '14-16 years' },
                    { name: 'Doberman', origin: 'Germany', behavior: 'Loyal, fearless, alert', life_expectancy: '10-12 years' },
                    { name: 'Rottweiler', origin: 'Germany', behavior: 'Loyal, loving, confident', life_expectancy: '9-10 years' },
                    { name: 'Samoyed', origin: 'Russia', behavior: 'Adaptable, friendly, gentle', life_expectancy: '12-14 years' },
                    { name: 'Cardigan Corgi', origin: 'Wales', behavior: 'Affectionate, loyal, smart', life_expectancy: '12-15 years' },
                    { name: 'Miniature Poodle', origin: 'Germany', behavior: 'Active, proud, very smart', life_expectancy: '10-18 years' },
                    { name: 'Standard Poodle', origin: 'Germany', behavior: 'Active, proud, very smart', life_expectancy: '10-18 years' },
                    { name: 'English Setter', origin: 'England', behavior: 'Friendly, merry, mellow', life_expectancy: '12-15 years' },
                    { name: 'Irish Setter', origin: 'Ireland', behavior: 'Active, aristocratic, sweet-tempered', life_expectancy: '12-15 years' },
                    { name: 'Blood Hound', origin: 'Belgium', behavior: 'Independent, inquisitive, affectionate', life_expectancy: '10-12 years' },
                    { name: 'Afghan Hound', origin: 'Afghanistan', behavior: 'Independent, sweet, silly', life_expectancy: '12-15 years' }
                ];
                let data = mockData;
                
                // Fetch random images for each (mocking the app.js logic)
                const dataWithImages = await Promise.all(data.map(async (breed) => {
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
                    return { ...breed, imgUrl };
                }));

                setBreeds(dataWithImages);
                setLoading(false);
            } catch (err) {
                console.error("Failed to fetch breeds:", err);
                setError(err.message);
                setLoading(false);
            }
        };

        fetchBreeds();
    }, []);

    return (
        <section id="encyclopedia" className="encyclopedia-section">
            <div className="encyclopedia-header">
                <div className="encyclopedia-header-left">
                    <h2>All breeds we <span className="highlight">recognize</span></h2>
                    <p>These are the reference breeds our AI was trained on. Hover over any card to see more details.</p>
                </div>
                <div className="encyclopedia-header-right">
                    <Link to="/scanner" style={{textDecoration: 'none'}}>
                        <button className="btn-primary">Identify a breed</button>
                    </Link>
                </div>
            </div>
            
            <div className="breed-grid">
                {loading && <div className="loading-state">Loading breeds from database...</div>}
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
                                <p><i className="fa-solid fa-earth-americas highlight"></i> <strong>Origin:</strong> <br/>{breed.origin}</p>
                                <p><i className="fa-solid fa-heart-pulse highlight"></i> <strong>Life:</strong> <br/>{breed.life_expectancy}</p>
                                <p><i className="fa-solid fa-paw highlight"></i> <strong>Behavior:</strong> <br/>{breed.behavior}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default Encyclopedia;

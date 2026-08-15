import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix leaflet icon path issues in React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom red icon for user location
const redIcon = new L.Icon({
    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

// Helper component to center map when user location changes
function ChangeView({ center, zoom }) {
    const map = useMap();
    map.setView(center, zoom);
    return null;
}

const VetLocator = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [userLoc, setUserLoc] = useState([21.0285, 105.8542]); // Default Hanoi
    const [clinics, setClinics] = useState([]);
    const [loading, setLoading] = useState(false);
    const [located, setLocated] = useState(false);
    const { t } = useTranslation();

    useEffect(() => {
        // Just set initial location, don't auto-fetch to avoid unnecessary API calls
    }, []);

    const fetchClinics = async (lat, lon) => {
        try {
            // Overpass API to find veterinary clinics within 5km
            const query = `
                [out:json];
                (
                  node["amenity"="veterinary"](around:5000,${lat},${lon});
                  way["amenity"="veterinary"](around:5000,${lat},${lon});
                  relation["amenity"="veterinary"](around:5000,${lat},${lon});
                );
                out center;
            `;
            const res = await fetch('https://overpass-api.de/api/interpreter', {
                method: 'POST',
                body: query
            });
            const data = await res.json();
            const fetchedClinics = data.elements.map(el => ({
                id: el.id,
                name: el.tags?.name || 'Veterinary Clinic',
                lat: el.lat || el.center?.lat,
                lon: el.lon || el.center?.lon,
                address: el.tags?.['addr:street'] ? `${el.tags?.['addr:housenumber'] || ''} ${el.tags?.['addr:street']}` : 'Address not available',
                phone: el.tags?.phone || 'N/A'
            }));
            setClinics(fetchedClinics);
        } catch (e) {
            console.error("Failed to fetch clinics", e);
        }
        setLoading(false);
    };

    const locateMe = () => {
        if ("geolocation" in navigator) {
            setLoading(true);
            navigator.geolocation.getCurrentPosition(async (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                setUserLoc([lat, lon]);
                setLocated(true);
                await fetchClinics(lat, lon);
            }, (err) => {
                console.error(err);
                alert("Cannot access location. Please check your browser permissions.");
                setLoading(false);
            });
        } else {
            alert("Geolocation not supported by this browser.");
        }
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        if(!searchQuery.trim()) return;
        setLoading(true);
        try {
            // Forward geocoding using Nominatim
            const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}`);
            const data = await res.json();
            if(data && data.length > 0) {
                const lat = parseFloat(data[0].lat);
                const lon = parseFloat(data[0].lon);
                setUserLoc([lat, lon]);
                setLocated(true);
                await fetchClinics(lat, lon);
            } else {
                alert("Location not found.");
                setLoading(false);
            }
        } catch (e) {
            console.error(e);
            setLoading(false);
        }
    };

    return (
        <section className="encyclopedia-section" style={{ minHeight: '80vh', paddingBottom: '2rem' }}>
            <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto 3rem auto' }}>
                <i className="fa-solid fa-user-doctor" style={{ fontSize: '4rem', color: 'var(--primary)', marginBottom: '1.5rem', background: 'rgba(245, 158, 11, 0.1)', padding: '20px', borderRadius: '50%' }}></i>
                <h2 style={{ fontSize: '3.5rem', marginBottom: '1rem', fontWeight: 800 }}>{t('vet.title1')} <span className="highlight">{t('vet.title2')}</span></h2>
                <p style={{ color: 'var(--text-muted)', marginBottom: '2.5rem', fontSize: '1.1rem', lineHeight: 1.6 }}>
                    {t('vet.desc')}
                </p>
                
                <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap', alignItems: 'center' }}>
                    <form onSubmit={handleSearch} className="search-bar-premium" style={{ flex: '1', minWidth: '300px', maxWidth: '500px', margin: '0' }}>
                        <i className="fa-solid fa-location-dot" style={{ color: 'var(--primary)' }}></i>
                        <input 
                            type="text" 
                            placeholder={t('vet.placeholder')} 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            style={{ outline: 'none' }}
                        />
                        <button type="submit" className="btn-search-premium" disabled={loading}>
                            {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : t('vet.search')}
                        </button>
                    </form>
                    
                    <button className="btn-search-premium" onClick={locateMe} disabled={loading} style={{ background: 'rgba(255, 255, 255, 0.1)' }}>
                        <i className="fa-solid fa-location-crosshairs"></i> {t('vet.locate_me')}
                    </button>
                </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
                {/* Map Container */}
                <div style={{ flex: '2', minWidth: '300px', height: '500px', borderRadius: '20px', overflow: 'hidden', border: '1px solid var(--glass-border)', boxShadow: '0 10px 30px rgba(0,0,0,0.3)' }}>
                    <MapContainer center={userLoc} zoom={13} style={{ height: '100%', width: '100%', zIndex: 1 }}>
                        <ChangeView center={userLoc} zoom={located ? 14 : 13} />
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        
                        {located && (
                            <Marker position={userLoc} icon={redIcon}>
                                <Popup>{t('vet.you_are_here')}</Popup>
                            </Marker>
                        )}

                        {/* Clinics Markers */}
                        {clinics.map(clinic => (
                            <Marker key={clinic.id} position={[clinic.lat, clinic.lon]}>
                                <Popup>
                                    <strong style={{ color: '#0f172a' }}>{clinic.name}</strong><br/>
                                    <span style={{ color: '#333' }}>{clinic.address}</span><br/>
                                    <span style={{ color: '#333' }}>Phone: {clinic.phone}</span>
                                </Popup>
                            </Marker>
                        ))}
                    </MapContainer>
                </div>

                {/* Clinics List Sidebar */}
                <div style={{ flex: '1', minWidth: '300px', maxHeight: '500px', overflowY: 'auto', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '20px', border: '1px solid var(--glass-border)' }}>
                    <h3 style={{ marginBottom: '1rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '0.5rem' }}>
                        {t('vet.nearby_clinics')} ({clinics.length})
                    </h3>
                    
                    {clinics.length === 0 && !loading && (
                        <p style={{ color: 'var(--text-muted)' }}>{t('vet.no_clinics')}</p>
                    )}
                    
                    {loading && <p style={{ color: 'var(--text-muted)' }}>{t('vet.searching')}</p>}
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {clinics.map(clinic => (
                            <div key={clinic.id} style={{ background: 'rgba(0,0,0,0.2)', padding: '1rem', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--primary)' }}>{clinic.name}</h4>
                                <p style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: '#cbd5e1' }}><i className="fa-solid fa-map-pin"></i> {clinic.address}</p>
                                <p style={{ margin: '0', fontSize: '0.9rem', color: '#cbd5e1' }}><i className="fa-solid fa-phone"></i> {clinic.phone}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default VetLocator;

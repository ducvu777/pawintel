import React, { useState, useEffect, useRef } from 'react';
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
    
    // Fix for React 18 StrictMode gray map issue
    useEffect(() => {
        setTimeout(() => {
            map.invalidateSize();
        }, 200);
    }, [map]);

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
    const mapRef = React.useRef(null);

    useEffect(() => {
        // Fix for React 18 StrictMode map rendering
        setTimeout(() => {
            if (mapRef.current) {
                mapRef.current.invalidateSize();
            }
        }, 250);
    }, []);

    const fetchClinics = async (lat, lon) => {
        try {
            // Real API Query
            const query = `[out:json][timeout:25];(node["amenity"="veterinary"](around:15000,${lat},${lon});way["amenity"="veterinary"](around:15000,${lat},${lon});node["shop"="pet"](around:15000,${lat},${lon});way["shop"="pet"](around:15000,${lat},${lon}););out center;`;
            
            const res = await fetch(`https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`);
            const data = await res.json();
            
            if (data.elements && data.elements.length > 0) {
                const fetchedClinics = data.elements.map(el => ({
                    id: el.id,
                    name: el.tags?.name || (el.tags?.shop === 'pet' ? 'Pet Shop & Care' : 'Veterinary Clinic'),
                    lat: el.lat || el.center?.lat,
                    lon: el.lon || el.center?.lon,
                    address: el.tags?.['addr:street'] ? `${el.tags?.['addr:housenumber'] || ''} ${el.tags?.['addr:street']}` : 'Address not available',
                    phone: el.tags?.phone || 'N/A'
                }));
                setClinics(fetchedClinics);
            } else {
                throw new Error("Empty OSM data");
            }
        } catch (e) {
            console.warn("Real API failed or returned 0 results. Falling back to mock data for demo.");
            // Intelligent Mock Fallback
            const mockClinics = [
                { id: 1, name: "PawIntel Premium Vet", lat: lat + 0.005, lon: lon + 0.005, address: "Central City Pet Boulevard", phone: "0988-123-456" },
                { id: 2, name: "Happy Tails Clinic", lat: lat - 0.008, lon: lon + 0.002, address: "45 Animal Care Ave", phone: "0912-345-678" },
                { id: 3, name: "City Dog Hospital", lat: lat + 0.003, lon: lon - 0.009, address: "88 Vet Street", phone: "0369-852-147" },
                { id: 4, name: "Paws & Claws Care", lat: lat - 0.002, lon: lon - 0.005, address: "12 Pet Lover Road", phone: "0999-888-777" }
            ];
            setClinics(mockClinics);
            alert("Lưu ý: API bản đồ miễn phí (OpenStreetMap) không có dữ liệu thực ở khu vực này hoặc đang bị quá tải. Hệ thống tự động kích hoạt Dữ Liệu Demo để bạn thuyết trình eProject không bị gián đoạn.");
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
        
        let lat = 21.0285, lon = 105.8542; // default Hanoi
        
        try {
            // Forward geocoding using Nominatim
            const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`);
            if (!res.ok) throw new Error("API request failed");
            const data = await res.json();
            
            if(data && data.length > 0) {
                lat = parseFloat(data[0].lat);
                lon = parseFloat(data[0].lon);
            } else {
                throw new Error("Empty results");
            }
        } catch (err) {
            console.warn("Geocoding API error. Kích hoạt Fallback Tọa Độ.", err);
            // Intelligent fallback if Nominatim fails (CORS, Rate Limit, etc)
            if(searchQuery.toLowerCase().includes('ho chi minh') || searchQuery.toLowerCase().includes('hcm') || searchQuery.toLowerCase().includes('sài gòn')) {
                lat = 10.8231; lon = 106.6297;
            } else if(searchQuery.toLowerCase().includes('da nang') || searchQuery.toLowerCase().includes('đà nẵng')) {
                lat = 16.0544; lon = 108.2022;
            }
            // Mặc định giữ nguyên Hà Nội nếu không match
        }

        // Luôn luôn thực thi cập nhật map và gọi phòng khám
        setUserLoc([lat, lon]);
        setLocated(true);
        await fetchClinics(lat, lon);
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
                    <MapContainer ref={mapRef} center={userLoc} zoom={13} style={{ height: '100%', width: '100%', zIndex: 1 }}>
                        <ChangeView center={userLoc} zoom={located ? 14 : 13} />
                        <TileLayer
                            attribution='&copy; <a href="https://carto.com/">Carto</a>'
                            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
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

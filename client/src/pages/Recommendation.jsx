import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Recommendation = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const token = localStorage.getItem('token');

    // Survey form state
    const [formData, setFormData] = useState({
        environment: '',
        homeSize: '',
        activityLevel: '',
        experience: '',
        preferredSize: '',
        climate: '',
        careTime: '',
        preferredTemperament: '',
        children: ''
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [results, setResults] = useState(null);

    useEffect(() => {
        if (!token) {
            navigate('/auth');
        }
    }, [token, navigate]);

    const handleSelectChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Final validation check
        const isFormIncomplete = Object.values(formData).some(value => value === '');
        if (isFormIncomplete) {
            setError('Please answer all 9 questions.');
            return;
        }

        setError('');
        setLoading(true);
        setResults(null);

        try {
            const res = await fetch('/api/recommendations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            if (res.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.dispatchEvent(new Event('auth-change'));
                navigate('/auth');
                return;
            }

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to fetch recommendations.');

            setResults(data.recommendations);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleRestart = () => {
        setFormData({
            environment: '',
            homeSize: '',
            activityLevel: '',
            experience: '',
            preferredSize: '',
            climate: '',
            careTime: '',
            preferredTemperament: '',
            children: ''
        });
        setResults(null);
        setError('');
    };

    const getRankingBadge = (index) => {
        if (index === 0) return { text: t('recommendation.ranking_1'), color: 'var(--primary)', bg: 'rgba(245, 158, 11, 0.15)' };
        if (index === 1) return { text: t('recommendation.ranking_2'), color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.15)' };
        return { text: t('recommendation.ranking_3'), color: '#34d399', bg: 'rgba(52, 211, 153, 0.15)' };
    };

    return (
        <section className="encyclopedia-section" style={{ minHeight: '80vh', paddingBottom: '3rem', paddingTop: '100px' }}>
            <div style={{ maxWidth: '900px', margin: '0 auto', padding: '0 20px' }}>
                
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                    <h2 style={{ fontSize: '3.5rem', fontWeight: 800, margin: 0 }}>
                        {t('recommendation.title1')} <span className="highlight">{t('recommendation.title2')}</span>
                    </h2>
                    <p style={{ color: 'var(--text-muted)', marginTop: '0.8rem', fontSize: '1.1rem', maxWidth: '600px', margin: '0.8rem auto 0 auto', lineHeight: 1.5 }}>
                        {t('recommendation.desc')}
                    </p>
                </div>

                {error && (
                    <div className="auth-error" style={{ marginBottom: '2rem' }}>
                        {error}
                    </div>
                )}

                {/* Loading State */}
                {loading && (
                    <div style={{ textAlign: 'center', padding: '5rem 0' }}>
                        <i className="fa-solid fa-wand-magic-sparkles fa-spin text-gradient" style={{ fontSize: '3.5rem', marginBottom: '1.5rem' }}></i>
                        <h3 style={{ color: 'white', fontSize: '1.5rem', fontWeight: 600 }}>{t('recommendation.loading')}</h3>
                    </div>
                )}

                {/* Step 1: Form Questionnaire */}
                {!loading && !results && (
                    <form onSubmit={handleSubmit} className="glass-panel" style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column', gap: '1.8rem', animation: 'fadeIn 0.5s ease' }}>
                        
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.8rem' }}>
                            {/* 1. Environment */}
                            <div>
                                <label className="auth-label">{t('recommendation.env')} *</label>
                                <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{t('recommendation.env_desc')}</span>
                                <div className="auth-input-container">
                                    <i className="fa-solid fa-house-chimney left-icon"></i>
                                    <select name="environment" value={formData.environment} onChange={handleSelectChange} required className="auth-input" style={{ backgroundColor: '#0f172a', color: 'white' }}>
                                        <option value="">-- Select --</option>
                                        <option value="Apartment">Apartment</option>
                                        <option value="House">House</option>
                                        <option value="House with large yard">House with large yard</option>
                                    </select>
                                </div>
                            </div>

                            {/* 2. Home Size */}
                            <div>
                                <label className="auth-label">{t('recommendation.size')} *</label>
                                <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{t('recommendation.size_desc')}</span>
                                <div className="auth-input-container">
                                    <i className="fa-solid fa-maximize left-icon"></i>
                                    <select name="homeSize" value={formData.homeSize} onChange={handleSelectChange} required className="auth-input" style={{ backgroundColor: '#0f172a', color: 'white' }}>
                                        <option value="">-- Select --</option>
                                        <option value="Small">Small</option>
                                        <option value="Medium">Medium</option>
                                        <option value="Large">Large</option>
                                    </select>
                                </div>
                            </div>

                            {/* 3. Activity Level */}
                            <div>
                                <label className="auth-label">{t('recommendation.activity')} *</label>
                                <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{t('recommendation.activity_desc')}</span>
                                <div className="auth-input-container">
                                    <i className="fa-solid fa-person-running left-icon"></i>
                                    <select name="activityLevel" value={formData.activityLevel} onChange={handleSelectChange} required className="auth-input" style={{ backgroundColor: '#0f172a', color: 'white' }}>
                                        <option value="">-- Select --</option>
                                        <option value="Low">Low (Short walks)</option>
                                        <option value="Moderate">Moderate (Daily runs/games)</option>
                                        <option value="High">High (Highly active/hikes)</option>
                                    </select>
                                </div>
                            </div>

                            {/* 4. Experience */}
                            <div>
                                <label className="auth-label">{t('recommendation.exp')} *</label>
                                <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{t('recommendation.exp_desc')}</span>
                                <div className="auth-input-container">
                                    <i className="fa-solid fa-graduation-cap left-icon"></i>
                                    <select name="experience" value={formData.experience} onChange={handleSelectChange} required className="auth-input" style={{ backgroundColor: '#0f172a', color: 'white' }}>
                                        <option value="">-- Select --</option>
                                        <option value="First-time owner">First-time owner</option>
                                        <option value="Some experience">Some experience</option>
                                        <option value="Experienced">Experienced</option>
                                    </select>
                                </div>
                            </div>

                            {/* 5. Preferred Size */}
                            <div>
                                <label className="auth-label">{t('recommendation.pref_size')} *</label>
                                <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{t('recommendation.pref_size_desc')}</span>
                                <div className="auth-input-container">
                                    <i className="fa-solid fa-ruler-combined left-icon"></i>
                                    <select name="preferredSize" value={formData.preferredSize} onChange={handleSelectChange} required className="auth-input" style={{ backgroundColor: '#0f172a', color: 'white' }}>
                                        <option value="">-- Select --</option>
                                        <option value="Small">Small (under 10kg)</option>
                                        <option value="Medium">Medium (10 - 25kg)</option>
                                        <option value="Large">Large (over 25kg)</option>
                                        <option value="No preference">No preference</option>
                                    </select>
                                </div>
                            </div>

                            {/* 6. Climate */}
                            <div>
                                <label className="auth-label">{t('recommendation.climate')} *</label>
                                <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{t('recommendation.climate_desc')}</span>
                                <div className="auth-input-container">
                                    <i className="fa-solid fa-temperature-half left-icon"></i>
                                    <select name="climate" value={formData.climate} onChange={handleSelectChange} required className="auth-input" style={{ backgroundColor: '#0f172a', color: 'white' }}>
                                        <option value="">-- Select --</option>
                                        <option value="Hot">Hot (Tropical/Warm)</option>
                                        <option value="Moderate">Moderate (Temperate)</option>
                                        <option value="Cold">Cold (Cool/Snowy)</option>
                                    </select>
                                </div>
                            </div>

                            {/* 7. Care Time */}
                            <div>
                                <label className="auth-label">{t('recommendation.care')} *</label>
                                <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{t('recommendation.care_desc')}</span>
                                <div className="auth-input-container">
                                    <i className="fa-solid fa-hourglass-half left-icon"></i>
                                    <select name="careTime" value={formData.careTime} onChange={handleSelectChange} required className="auth-input" style={{ backgroundColor: '#0f172a', color: 'white' }}>
                                        <option value="">-- Select --</option>
                                        <option value="Low">Low (under 1 hour)</option>
                                        <option value="Medium">Medium (1 - 2 hours)</option>
                                        <option value="High">High (2+ hours/Grooming intensive)</option>
                                    </select>
                                </div>
                            </div>

                            {/* 8. Temperament */}
                            <div>
                                <label className="auth-label">{t('recommendation.temp')} *</label>
                                <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{t('recommendation.temp_desc')}</span>
                                <div className="auth-input-container">
                                    <i className="fa-solid fa-masks-theater left-icon"></i>
                                    <select name="preferredTemperament" value={formData.preferredTemperament} onChange={handleSelectChange} required className="auth-input" style={{ backgroundColor: '#0f172a', color: 'white' }}>
                                        <option value="">-- Select --</option>
                                        <option value="Friendly">Friendly & Social</option>
                                        <option value="Calm">Calm & Gentle</option>
                                        <option value="Playful">Playful & Energetic</option>
                                        <option value="Protective">Loyal & Protective</option>
                                        <option value="No preference">No preference</option>
                                    </select>
                                </div>
                            </div>

                            {/* 9. Children */}
                            <div style={{ gridColumn: '1 / -1' }}>
                                <label className="auth-label">{t('recommendation.kids')} *</label>
                                <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{t('recommendation.kids_desc')}</span>
                                <div className="auth-input-container">
                                    <i className="fa-solid fa-child left-icon"></i>
                                    <select name="children" value={formData.children} onChange={handleSelectChange} required className="auth-input" style={{ backgroundColor: '#0f172a', color: 'white' }}>
                                        <option value="">-- Select --</option>
                                        <option value="Yes">Yes</option>
                                        <option value="No">No</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <button type="submit" className="auth-btn" style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', padding: '15px' }}>
                            <i className="fa-solid fa-wand-magic-sparkles"></i> {t('recommendation.submit')}
                        </button>
                    </form>
                )}

                {/* Step 3: Display Results */}
                {!loading && results && (
                    <div style={{ animation: 'fadeInUp 0.6s ease' }}>
                        
                        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                            <h3 style={{ color: 'white', fontSize: '1.8rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                                {t('recommendation.results_title')}
                            </h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
                                {t('recommendation.results_desc')}
                            </p>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                            {results.map((rec, index) => {
                                const badge = getRankingBadge(index);
                                return (
                                    <div key={rec.breedId} className="match-card-primary" style={{ padding: '30px', border: '1px solid var(--glass-border)', background: 'rgba(255,255,255,0.03)', borderRadius: '24px' }}>
                                        
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
                                            <div>
                                                <span style={{ display: 'inline-block', color: badge.color, backgroundColor: badge.bg, padding: '5px 12px', borderRadius: '12px', fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>
                                                    {badge.text}
                                                </span>
                                                <h3 style={{ fontSize: '2.2rem', color: '#fff', margin: 0, fontWeight: '800' }}>{rec.breedName}</h3>
                                            </div>
                                            
                                            <div style={{ textAlign: 'right' }}>
                                                <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '0.85rem' }}>{t('recommendation.compatibility')}</span>
                                                <span style={{ fontSize: '2rem', color: 'var(--primary)', fontWeight: 'bold' }}>{rec.score}%</span>
                                            </div>
                                        </div>

                                        {/* Compatibility progress bar */}
                                        <div className="progress-bar-container" style={{ height: '12px', marginBottom: '1.5rem', background: 'rgba(255,255,255,0.08)' }}>
                                            <div className="progress-bar-fill" style={{ width: `${rec.score}%`, background: badge.color }}></div>
                                        </div>

                                        {/* Reason and info */}
                                        <div style={{ padding: '15px 20px', background: 'rgba(0,0,0,0.15)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.05)', fontSize: '0.95rem', lineHeight: '1.6', color: '#e2e8f0' }}>
                                            <strong style={{ color: 'white', display: 'block', marginBottom: '4px' }}><i className="fa-solid fa-quote-left" style={{ marginRight: '8px', color: 'var(--primary)', fontSize: '0.8rem' }}></i> {t('recommendation.reason')}</strong>
                                            {rec.reason}
                                        </div>

                                        {/* Breed fast details */}
                                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginTop: '1.5rem', fontSize: '0.9rem', color: '#cbd5e1' }}>
                                            <div>
                                                <i className="fa-solid fa-earth-americas" style={{ marginRight: '8px', color: 'var(--primary)' }}></i>
                                                <strong>{t('recommendation.origin')}:</strong> {rec.countryOfOrigin}
                                            </div>
                                            <div>
                                                <i className="fa-solid fa-heart-pulse" style={{ marginRight: '8px', color: 'var(--primary)' }}></i>
                                                <strong>{t('recommendation.life')}:</strong> {rec.lifeExpectancy}
                                            </div>
                                            <div style={{ gridColumn: '1 / -1' }}>
                                                <i className="fa-solid fa-paw" style={{ marginRight: '8px', color: 'var(--primary)' }}></i>
                                                <strong>{t('recommendation.behavior')}:</strong> {rec.behaviorTraits}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div style={{ textAlign: 'center', marginTop: '3.5rem' }}>
                            <button className="btn-primary" onClick={handleRestart} style={{ padding: '15px 40px', fontSize: '1.1rem', boxShadow: '0 10px 25px rgba(245, 158, 11, 0.3)' }}>
                                <i className="fa-solid fa-rotate-right" style={{ marginRight: '10px' }}></i> {t('recommendation.restart')}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
};

export default Recommendation;

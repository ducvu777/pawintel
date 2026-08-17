import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

const Scanner = () => {
    const fileInputRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const { t, i18n } = useTranslation();

    const handleUploadClick = () => {
        if (fileInputRef.current) {
            fileInputRef.current.click();
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const processFile = async (file) => {
        if (!file) return;
        setLoading(true);
        setResult(null);

        const formData = new FormData();
        formData.append('image', file);
        formData.append('language', i18n.language);

        try {
            console.log("Sending image to /api/scan...");
            const res = await fetch('/api/scan', {
                method: 'POST',
                body: formData
            });
            console.log("Response status:", res.status);
            const data = await res.json();
            console.log("Response data:", data);
            
            if (res.ok) {
                setResult(data);
            } else {
                setResult({ 
                    matches: [{ breedName: t('scanner.error_identifying'), percentage: 0 }],
                    countryOfOrigin: 'N/A',
                    behavior: 'N/A',
                    lifeExpectancy: 'N/A',
                    temperament: 'N/A',
                    careRequirements: 'N/A'
                });
            }
        } catch (error) {
            console.error("Fetch error:", error);
            setResult({ 
                matches: [{ breedName: t('scanner.error_connecting'), percentage: 0 }],
                countryOfOrigin: 'N/A',
                behavior: 'N/A',
                lifeExpectancy: 'N/A',
                temperament: 'N/A',
                careRequirements: 'N/A'
            });
        } finally {
            setLoading(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const files = e.dataTransfer.files;
        if(files.length > 0) {
            setSelectedFile(files[0]);
            setPreviewUrl(URL.createObjectURL(files[0]));
        }
    };

    const handleFileChange = (e) => {
        if(e.target.files && e.target.files.length > 0) {
            setSelectedFile(e.target.files[0]);
            setPreviewUrl(URL.createObjectURL(e.target.files[0]));
        }
    };

    const handleMainButtonClick = () => {
        if (selectedFile) {
            processFile(selectedFile);
        } else {
            handleUploadClick();
        }
    };

    return (
        <section id="scanner" className="scanner-split-section" style={{paddingTop: '100px', minHeight: '80vh', display: result ? 'block' : 'flex'}}>
            {!result ? (
            <>
            <div className="scanner-left">
                <div className="mb-8">
                    <h2 className="scanner-title">{t('scanner.title1')} <span className="highlight">{t('scanner.title2')}</span></h2>
                    <p className="scanner-desc">{t('scanner.desc')}</p>
                </div>
                
                <div 
                    className="upload-glass-box centered-upload" 
                    onClick={handleUploadClick} 
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    style={{
                        cursor: 'pointer',
                        borderColor: isDragging ? 'var(--primary)' : 'var(--glass-border)'
                    }}
                >
                    <div className="upload-dashed-inner" style={{ padding: previewUrl ? '20px' : '40px' }}>
                        {previewUrl ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', textAlign: 'left' }}>
                                <img src={previewUrl} alt="Preview" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '12px' }} />
                                <div>
                                    <h4 style={{ margin: '0 0 5px 0', fontSize: '1.1rem', color: '#fff' }}>{selectedFile?.name || 'image.jpg'}</h4>
                                    <p style={{ margin: 0, color: 'var(--text-muted)' }}>{t('scanner.ready')}</p>
                                </div>
                            </div>
                        ) : (
                            <>
                                <i className="fa-solid fa-camera upload-icon-new"></i>
                                <h3>{t('scanner.drop')}</h3>
                                <p>{t('scanner.format')}</p>
                            </>
                        )}
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            style={{display: 'none'}} 
                            accept="image/*" 
                            onChange={handleFileChange}
                        />
                    </div>
                </div>
                
                <button className={`btn-primary btn-full-width ${loading ? 'btn-loading' : ''}`} onClick={handleMainButtonClick} disabled={loading} style={loading ? { opacity: 0.8, cursor: 'not-allowed' } : {}}>
                    {loading ? <><i className="fa-solid fa-spinner fa-spin"></i> {t('scanner.analyzing')}</> : (selectedFile ? t('scanner.button') : t('scanner.select_image'))}
                </button>
                
                <div className="scanner-features-centered" style={{marginTop: '20px'}}>
                    <span><i className="fa-solid fa-check highlight"></i> {t('scanner.free')}</span>
                    <span><i className="fa-solid fa-check highlight"></i> {t('scanner.no_photos')}</span>
                    <span><i className="fa-solid fa-check highlight"></i> {t('scanner.fast')}</span>
                </div>
            </div>
            </>
            ) : (
            <div style={{ width: '100%', maxWidth: '900px', margin: '0 auto', animation: 'fadeIn 0.6s ease-in-out' }}>
                <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                    {previewUrl && (
                        <div className="avatar-container" style={{ width: '150px', height: '150px', margin: '0 auto 25px auto', border: '5px solid var(--primary)', boxShadow: '0 15px 35px rgba(245, 158, 11, 0.4)' }}>
                            <img src={previewUrl} alt="Dog Avatar" className="avatar-image" />
                        </div>
                    )}
                    <h3 style={{ fontSize: '2.5rem', color: '#fff', marginBottom: '15px', fontWeight: '800' }}>{t('scanner.takes_after')}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem' }}>{t('scanner.takes_after_desc')}</p>
                </div>

                {/* Top 1 Match */}
                <div className="match-card-primary" style={{ padding: '40px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '25px' }}>
                        <div>
                            <span style={{ color: 'var(--primary)', fontSize: '1rem', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '2px' }}>{t('scanner.closest_match')}</span>
                            <h2 style={{ fontSize: '3.5rem', color: '#fff', margin: '10px 0 0 0', fontWeight: '900', letterSpacing: '-1px' }}>{result.matches?.[0]?.breedName || 'Unknown Breed'}</h2>
                        </div>
                        <div style={{ fontSize: '1.8rem', color: '#fff', fontWeight: 'bold' }}>
                            {result.matches?.[0]?.percentage || 0}%
                        </div>
                    </div>
                    <div className="progress-bar-container" style={{ height: '16px' }}>
                        <div className="progress-bar-fill" style={{ width: `${result.matches?.[0]?.percentage || 0}%` }}></div>
                    </div>
                    <p style={{ margin: '15px 0 0 0', color: 'var(--text-muted)', fontSize: '1.1rem' }}>{result.matches?.[0]?.percentage || 0}% {t('scanner.visual_similarity')}</p>
                </div>

                {/* Top 2 and 3 Matches */}
                {result.matches && result.matches.length > 1 && (
                    <div style={{ display: 'flex', gap: '30px', flexWrap: 'wrap', marginBottom: '40px' }}>
                        {result.matches.slice(1, 3).map((match, idx) => (
                            <div className="match-card-secondary" key={idx} style={{ padding: '25px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                                    <h3 style={{ fontSize: '1.5rem', color: '#fff', margin: 0 }}>{match.breedName}</h3>
                                    <span style={{ color: '#aaa', fontWeight: 'bold', fontSize: '1.1rem' }}>{match.percentage}%</span>
                                </div>
                                <div className="progress-bar-container" style={{ height: '10px', margin: '10px 0 0 0' }}>
                                    <div className="progress-bar-fill" style={{ width: `${match.percentage}%`, background: 'rgba(255,255,255,0.3)', boxShadow: 'none' }}></div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Breed Details Section */}
                {result.countryOfOrigin && result.countryOfOrigin !== 'N/A' && (
                    <div style={{marginTop: '40px', padding: '30px', background: 'rgba(255,255,255,0.02)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.05)'}}>
                        <h4 style={{margin: '0 0 20px 0', fontSize: '1.5rem', color: 'var(--primary)', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '15px'}}>{t('scanner.breed_details')} ({result.matches?.[0]?.breedName || 'Unknown Breed'})</h4>
                        <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '25px', fontSize: '1.05rem', lineHeight: '1.5'}}>
                            <div><i className="fa-solid fa-earth-americas" style={{color: 'var(--primary)', width: '25px'}}></i> <strong style={{color: '#aaa'}}>{t('scanner.origin')}</strong> <br/><span style={{color: '#fff'}}>{result.countryOfOrigin || 'N/A'}</span></div>
                            <div><i className="fa-solid fa-heart-pulse" style={{color: 'var(--primary)', width: '25px'}}></i> <strong style={{color: '#aaa'}}>{t('scanner.life')}</strong> <br/><span style={{color: '#fff'}}>{result.lifeExpectancy || 'N/A'}</span></div>
                            <div style={{gridColumn: '1 / -1'}}><i className="fa-solid fa-masks-theater" style={{color: 'var(--primary)', width: '25px'}}></i> <strong style={{color: '#aaa'}}>{t('scanner.behavior')}</strong> <br/><span style={{color: '#fff'}}>{result.behavior || 'N/A'}</span></div>
                            <div style={{gridColumn: '1 / -1'}}><i className="fa-solid fa-brain" style={{color: 'var(--primary)', width: '25px'}}></i> <strong style={{color: '#aaa'}}>{t('scanner.temperament')}</strong> <br/><span style={{color: '#fff'}}>{result.temperament || 'N/A'}</span></div>
                            <div style={{gridColumn: '1 / -1'}}><i className="fa-solid fa-hand-holding-heart" style={{color: 'var(--primary)', width: '25px'}}></i> <strong style={{color: '#aaa'}}>{t('scanner.care')}</strong> <br/><span style={{color: '#fff'}}>{result.careRequirements || 'N/A'}</span></div>
                        </div>
                    </div>
                )}
                
                <div style={{ textAlign: 'center', marginTop: '50px', marginBottom: '20px' }}>
                    <button className="btn-primary" onClick={() => { setResult(null); setSelectedFile(null); setPreviewUrl(null); }} style={{ padding: '15px 40px', fontSize: '1.2rem', boxShadow: '0 10px 25px rgba(245, 158, 11, 0.4)' }}>
                        <i className="fa-solid fa-camera" style={{marginRight: '10px'}}></i> {t('scanner.scan_another')}
                    </button>
                </div>
            </div>
            )}
            
            {!result && (
            <div className="scanner-right">
                <div className="masonry-wrapper">
                    <div className="masonry-col">
                        <div className="masonry-item item-1">
                            <img src="https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=400&q=80" alt="Dog 1" />
                        </div>
                        <div className="masonry-item item-3">
                            <img src="https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=400&q=80" alt="Dog 3" />
                        </div>
                    </div>
                    <div className="masonry-col staggered-col">
                        <div className="masonry-item item-2">
                            <img src="https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?auto=format&fit=crop&w=400&q=80" alt="Dog 2" />
                        </div>
                        <div className="masonry-item item-4">
                            <img src="https://images.unsplash.com/photo-1517849845537-4d257902454a?auto=format&fit=crop&w=400&q=80" alt="Dog 4" />
                        </div>
                    </div>
                </div>
            </div>
            )}
        </section>
    );
};
export default Scanner;

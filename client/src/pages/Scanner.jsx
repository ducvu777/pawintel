import { useRef, useState } from 'react';

const Scanner = () => {
    const fileInputRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);

    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);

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

        try {
            const res = await fetch('/api/scan', {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            
            if (res.ok) {
                setResult(data);
            } else {
                setResult({ breedName: 'Error identifying image.' });
            }
        } catch (error) {
            setResult('Error connecting to server.');
        } finally {
            setLoading(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const files = e.dataTransfer.files;
        if(files.length > 0) {
            processFile(files[0]);
        }
    };

    const handleFileChange = (e) => {
        if(e.target.files && e.target.files.length > 0) {
            processFile(e.target.files[0]);
        }
    };

    return (
        <section id="scanner" className="scanner-split-section" style={{paddingTop: '100px', minHeight: '80vh'}}>
            <div className="scanner-left">
                <div className="mb-8">
                    <h2 className="scanner-title">What breed is <span className="highlight">my dog?</span></h2>
                    <p className="scanner-desc">Upload a photo and our AI compares your dog against 120 breeds, taking only a few seconds.</p>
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
                    <div className="upload-dashed-inner">
                        <i className="fa-solid fa-camera upload-icon-new"></i>
                        <h3>Drop a photo here, or tap to choose</h3>
                        <p>JPG or PNG. One dog per photo works best.</p>
                        <input 
                            type="file" 
                            ref={fileInputRef} 
                            style={{display: 'none'}} 
                            accept="image/*" 
                            onChange={handleFileChange}
                        />
                    </div>
                </div>
                
                <button className="btn-primary btn-full-width" onClick={handleUploadClick} disabled={loading}>
                    {loading ? <><i className="fa-solid fa-circle-notch fa-spin"></i> Analyzing image...</> : 'Identify my dog'}
                </button>
                
                {result && (
                    <div style={{marginTop: '30px', padding: '20px', background: 'rgba(255,255,255,0.05)', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', animation: 'fadeIn 0.5s ease-in-out'}}>
                        <h3 style={{margin: '0 0 15px 0', color: 'var(--primary)', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px'}}>{result.breedName}</h3>
                        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', fontSize: '0.9rem', lineHeight: '1.4'}}>
                            <div><i className="fa-solid fa-earth-americas" style={{color: 'var(--primary)', width: '20px'}}></i> <strong style={{color: '#aaa'}}>Origin:</strong> <br/>{result.countryOfOrigin || 'N/A'}</div>
                            <div><i className="fa-solid fa-heart-pulse" style={{color: 'var(--primary)', width: '20px'}}></i> <strong style={{color: '#aaa'}}>Life:</strong> <br/>{result.lifeExpectancy || 'N/A'}</div>
                            <div style={{gridColumn: '1 / -1'}}><i className="fa-solid fa-masks-theater" style={{color: 'var(--primary)', width: '20px'}}></i> <strong style={{color: '#aaa'}}>Behavior:</strong> <br/>{result.behavior || 'N/A'}</div>
                            <div style={{gridColumn: '1 / -1'}}><i className="fa-solid fa-brain" style={{color: 'var(--primary)', width: '20px'}}></i> <strong style={{color: '#aaa'}}>Temperament:</strong> <br/>{result.temperament || 'N/A'}</div>
                            <div style={{gridColumn: '1 / -1'}}><i className="fa-solid fa-hand-holding-heart" style={{color: 'var(--primary)', width: '20px'}}></i> <strong style={{color: '#aaa'}}>Care:</strong> <br/>{result.careRequirements || 'N/A'}</div>
                        </div>
                    </div>
                )}
                
                <div className="scanner-features-centered" style={{marginTop: '20px'}}>
                    <span><i className="fa-solid fa-check highlight"></i> Free</span>
                    <span><i className="fa-solid fa-check highlight"></i> No photos stored</span>
                    <span><i className="fa-solid fa-check highlight"></i> Fast results</span>
                </div>
            </div>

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
        </section>
    );
};
export default Scanner;

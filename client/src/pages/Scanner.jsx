import { useRef, useState } from 'react';

const Scanner = () => {
    const fileInputRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);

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

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const files = e.dataTransfer.files;
        if(files.length > 0) {
            alert(`File ${files[0].name} uploaded for AI analysis!`);
        }
    };

    const handleFileChange = (e) => {
        if(e.target.files && e.target.files.length > 0) {
            alert(`File ${e.target.files[0].name} uploaded for AI analysis!`);
        }
    };

    return (
        <section id="scanner" className="scanner-split-section" style={{paddingTop: '100px', minHeight: '80vh'}}>
            <div className="scanner-header-left">
                <h2>What breed is <span className="highlight">my dog?</span></h2>
                <p>Upload a photo and our AI compares your dog against 120 breeds, then shows the three closest matches with confidence scores. It takes about ten seconds.</p>
                
                <div 
                    className="upload-glass-box" 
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
                
                <button className="btn-primary" style={{width: '100%', marginTop: '20px', padding: '15px'}} onClick={handleUploadClick}>
                    Identify my dog
                </button>
                
                <div style={{display: 'flex', justifyContent: 'space-between', marginTop: '20px', fontSize: '0.8rem', color: 'var(--text-muted)'}}>
                    <span><i className="fa-solid fa-check highlight"></i> Free, no sign-up</span>
                    <span><i className="fa-solid fa-check highlight"></i> Photos never stored</span>
                    <span><i className="fa-solid fa-check highlight"></i> Results in seconds</span>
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

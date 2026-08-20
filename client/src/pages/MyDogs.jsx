import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const MyDogs = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    
    const [dogs, setDogs] = useState([]);
    const [breeds, setBreeds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    // Add/Edit form state
    const [showForm, setShowForm] = useState(false);
    const [editingDogId, setEditingDogId] = useState(null); // null means adding, number means editing
    const [formData, setFormData] = useState({
        name: '',
        breed_id: '',
        age_months: '',
        weight_kg: ''
    });
    const [formError, setFormError] = useState('');
    const [actionLoading, setActionLoading] = useState(false);

    const token = localStorage.getItem('token');

    useEffect(() => {
        if (!token) {
            navigate('/auth');
            return;
        }
        
        const fetchData = async () => {
            setLoading(true);
            try {
                // Fetch user dogs
                const dogsRes = await fetch('/api/dogs', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                
                if (dogsRes.status === 401) {
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                    window.dispatchEvent(new Event('auth-change'));
                    navigate('/auth');
                    return;
                }
                
                const dogsData = await dogsRes.json();
                if (!dogsRes.ok) throw new Error(dogsData.error || t('mydogs.error_loading'));
                
                // Fetch breeds list for dropdown selection
                const breedsRes = await fetch('/api/breeds');
                const breedsData = await breedsRes.json();
                
                setDogs(dogsData);
                setBreeds(breedsData);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [token, navigate, t]);

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const resetForm = () => {
        setFormData({ name: '', breed_id: '', age_months: '', weight_kg: '' });
        setEditingDogId(null);
        setShowForm(false);
        setFormError('');
    };

    const handleAddClick = () => {
        resetForm();
        setShowForm(true);
    };

    const handleEditClick = (dog) => {
        setFormData({
            name: dog.name,
            breed_id: dog.breed_id || '',
            age_months: dog.age_months !== null ? dog.age_months : '',
            weight_kg: dog.weight_kg !== null ? dog.weight_kg : ''
        });
        setEditingDogId(dog.id);
        setShowForm(true);
        setFormError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError('');
        setActionLoading(true);

        const endpoint = editingDogId ? `/api/dogs/${editingDogId}` : '/api/dogs';
        const method = editingDogId ? 'PUT' : 'POST';

        try {
            const res = await fetch(endpoint, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || t('mydogs.error_action'));

            // Refresh dogs list
            const refreshRes = await fetch('/api/dogs', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const refreshData = await refreshRes.json();
            setDogs(refreshData);

            resetForm();
        } catch (err) {
            setFormError(err.message);
        } finally {
            setActionLoading(false);
        }
    };

    const handleDeleteClick = async (dogId) => {
        if (!window.confirm(t('mydogs.delete_confirm'))) return;
        
        setError('');
        try {
            const res = await fetch(`/api/dogs/${dogId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || t('mydogs.error_action'));

            setDogs(dogs.filter(dog => dog.id !== dogId));
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <section className="encyclopedia-section" style={{ minHeight: '80vh', paddingBottom: '3rem', paddingTop: '100px' }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
                
                {/* Header Section */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
                    <div>
                        <h2 style={{ fontSize: '3rem', fontWeight: 800, margin: 0 }}>
                            {t('mydogs.title1')} <span className="highlight">{t('mydogs.title2')}</span>
                        </h2>
                        <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem', fontSize: '1.05rem' }}>
                            {t('mydogs.desc')}
                        </p>
                    </div>
                    {!showForm && (
                        <button className="btn-primary" onClick={handleAddClick}>
                            <i className="fa-solid fa-plus" style={{ marginRight: '8px' }}></i> {t('mydogs.add_dog')}
                        </button>
                    )}
                </div>

                {error && (
                    <div className="auth-error" style={{ marginBottom: '2rem' }}>
                        {error}
                    </div>
                )}

                {/* Form Add/Edit Dog */}
                {showForm && (
                    <div className="glass-panel" style={{ padding: '2rem', marginBottom: '3rem', maxWidth: '600px', margin: '0 auto 3rem auto', animation: 'fadeIn 0.4s ease' }}>
                        <h3 style={{ color: 'white', fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem', textAlign: 'center' }}>
                            {editingDogId ? t('mydogs.edit_dog') : t('mydogs.add_dog')}
                        </h3>
                        
                        {formError && (
                            <div className="auth-error" style={{ marginBottom: '1.5rem' }}>
                                {formError}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                            <div>
                                <label className="auth-label">{t('mydogs.name')} *</label>
                                <div className="auth-input-container">
                                    <i className="fa-solid fa-signature left-icon"></i>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        required
                                        className="auth-input"
                                        placeholder="e.g. Max"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="auth-label">{t('mydogs.breed')}</label>
                                <div className="auth-input-container">
                                    <i className="fa-solid fa-dog left-icon"></i>
                                    <select
                                        name="breed_id"
                                        value={formData.breed_id}
                                        onChange={handleInputChange}
                                        className="auth-input"
                                        style={{ backgroundColor: '#0f172a', color: 'white' }}
                                    >
                                        <option value="">-- Choose Breed --</option>
                                        {breeds.map(breed => (
                                            <option key={breed.id} value={breed.id}>{breed.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                                <div style={{ flex: 1, minWidth: '140px' }}>
                                    <label className="auth-label">{t('mydogs.age')}</label>
                                    <div className="auth-input-container">
                                        <i className="fa-solid fa-calendar left-icon"></i>
                                        <input
                                            type="number"
                                            name="age_months"
                                            value={formData.age_months}
                                            onChange={handleInputChange}
                                            min="0"
                                            className="auth-input"
                                            placeholder="e.g. 12"
                                        />
                                    </div>
                                </div>
                                <div style={{ flex: 1, minWidth: '140px' }}>
                                    <label className="auth-label">{t('mydogs.weight')}</label>
                                    <div className="auth-input-container">
                                        <i className="fa-solid fa-weight-scale left-icon"></i>
                                        <input
                                            type="number"
                                            name="weight_kg"
                                            value={formData.weight_kg}
                                            onChange={handleInputChange}
                                            step="0.1"
                                            min="0"
                                            className="auth-input"
                                            placeholder="e.g. 15.5"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                                <button type="button" className="auth-btn" onClick={resetForm} style={{ flex: 1, background: 'rgba(255,255,255,0.1)' }}>
                                    {t('mydogs.cancel')}
                                </button>
                                <button type="submit" className="auth-btn" disabled={actionLoading} style={{ flex: 1 }}>
                                    {actionLoading ? '...' : (editingDogId ? t('mydogs.save') : t('mydogs.add'))}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Main Content Area */}
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                        <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '2rem', marginBottom: '1rem', color: 'var(--primary)' }}></i>
                        <p>{t('mydogs.loading')}</p>
                    </div>
                ) : (
                    <>
                        {dogs.length === 0 ? (
                            <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem 2rem', maxWidth: '600px', margin: '0 auto' }}>
                                <i className="fa-solid fa-paw" style={{ fontSize: '4rem', color: 'rgba(255,255,255,0.15)', marginBottom: '1.5rem' }}></i>
                                <h3 style={{ color: 'white', marginBottom: '0.5rem' }}>{t('mydogs.no_dogs')}</h3>
                                <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
                                    Register your pets to keep track of their details!
                                </p>
                                <button className="btn-primary" onClick={handleAddClick}>
                                    <i className="fa-solid fa-plus" style={{ marginRight: '8px' }}></i> {t('mydogs.add_dog')}
                                </button>
                            </div>
                        ) : (
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '2rem' }}>
                                {dogs.map(dog => (
                                    <div key={dog.id} className="breed-card" style={{ display: 'flex', flexDirection: 'column', height: 'auto', padding: '1.5rem', justifyContent: 'space-between', minHeight: '220px', opacity: 1 }}>
                                        <div>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '1rem' }}>
                                                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--primary)', color: '#0f172a', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '1.5rem' }}>
                                                    <i className="fa-solid fa-paw"></i>
                                                </div>
                                                <div>
                                                    <h3 style={{ margin: 0, color: 'white', fontSize: '1.4rem', fontWeight: 'bold' }}>{dog.name}</h3>
                                                    <span style={{ color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 600 }}>
                                                        {dog.breed_name || 'Mixed Breed'}
                                                    </span>
                                                </div>
                                            </div>

                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', color: '#cbd5e1', fontSize: '0.95rem', margin: '1rem 0' }}>
                                                <div>
                                                    <strong style={{ color: '#94a3b8' }}>Age: </strong>
                                                    {dog.age_months !== null ? `${dog.age_months} months` : 'N/A'}
                                                </div>
                                                <div>
                                                    <strong style={{ color: '#94a3b8' }}>Weight: </strong>
                                                    {dog.weight_kg !== null ? `${dog.weight_kg} kg` : 'N/A'}
                                                </div>
                                            </div>
                                        </div>

                                        <div style={{ display: 'flex', gap: '10px', marginTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '1rem' }}>
                                            <button 
                                                onClick={() => handleEditClick(dog)}
                                                style={{ flex: 1, padding: '8px', background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: 'white', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}
                                            >
                                                <i className="fa-regular fa-pen-to-square"></i> Edit
                                            </button>
                                            <button 
                                                onClick={() => handleDeleteClick(dog.id)}
                                                style={{ flex: 1, padding: '8px', background: 'rgba(255, 77, 79, 0.1)', border: '1px solid rgba(255, 77, 79, 0.2)', borderRadius: '8px', color: '#ff4d4f', cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', fontSize: '0.85rem' }}
                                            >
                                                <i className="fa-regular fa-trash-can"></i> Delete
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                )}
            </div>
        </section>
    );
};

export default MyDogs;

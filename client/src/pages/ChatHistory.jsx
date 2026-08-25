import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ReactMarkdown from 'react-markdown';

const ChatHistory = () => {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deletingId, setDeletingId] = useState(null);

    const token = localStorage.getItem('token');

    const fetchChatHistory = async () => {
        if (!token) {
            navigate('/auth');
            return;
        }

        setLoading(true);
        setError('');
        try {
            const res = await fetch('/api/chat/history', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.dispatchEvent(new Event('auth-change'));
                navigate('/auth');
                return;
            }

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || t('chatHistory.error'));

            setHistory(data.history || []);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchChatHistory();
    }, [token, navigate]);

    const handleDelete = async (id) => {
        if (!window.confirm(t('chatHistory.delete_confirm'))) return;

        setDeletingId(id);
        try {
            const res = await fetch(`/api/chat/history/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (res.status === 401) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.dispatchEvent(new Event('auth-change'));
                navigate('/auth');
                return;
            }

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to delete record');

            setHistory(prev => prev.filter(item => item.id !== id));
        } catch (err) {
            alert(err.message);
        } finally {
            setDeletingId(null);
        }
    };

    const handleOpenChat = () => {
        const event = new CustomEvent('open-chatbot', { detail: { message: '' } });
        window.dispatchEvent(event);
    };

    const formatDate = (timestamp) => {
        try {
            const date = new Date(timestamp);
            return date.toLocaleString(i18n.language === 'vi' ? 'vi-VN' : 'en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (e) {
            return timestamp;
        }
    };

    return (
        <section className="encyclopedia-section" style={{ minHeight: '85vh', paddingBottom: '4rem', paddingTop: '100px' }}>
            <div style={{ maxWidth: '900px', margin: '0 auto', padding: '0 20px' }}>
                
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                    <h2 style={{ fontSize: '3.5rem', fontWeight: 800, margin: 0 }}>
                        {t('chatHistory.title1')} <span className="highlight">{t('chatHistory.title2')}</span>
                    </h2>
                    <p style={{ color: 'var(--text-muted)', marginTop: '0.8rem', fontSize: '1.1rem', maxWidth: '600px', margin: '0.8rem auto 0 auto', lineHeight: 1.5 }}>
                        {t('chatHistory.desc')}
                    </p>
                </div>

                {error && (
                    <div className="auth-error" style={{ marginBottom: '2rem' }}>
                        {error}
                    </div>
                )}

                {/* Loading State */}
                {loading && (
                    <div style={{ textAlign: 'center', padding: '5rem 0', color: 'var(--text-muted)' }}>
                        <i className="fa-solid fa-spinner fa-spin" style={{ fontSize: '2.5rem', marginBottom: '1.5rem', color: 'var(--primary)' }}></i>
                        <h3 style={{ color: 'white', fontSize: '1.3rem', fontWeight: 600 }}>{t('chatHistory.loading')}</h3>
                    </div>
                )}

                {/* Empty State */}
                {!loading && history.length === 0 && (
                    <div className="glass-panel" style={{ textAlign: 'center', padding: '4rem 2rem', maxWidth: '600px', margin: '0 auto' }}>
                        <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(245, 158, 11, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem auto' }}>
                            <i className="fa-regular fa-comments" style={{ fontSize: '2.5rem', color: 'var(--primary)' }}></i>
                        </div>
                        <h3 style={{ color: 'white', marginBottom: '0.5rem', fontSize: '1.4rem' }}>{t('chatHistory.empty')}</h3>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '2rem', lineHeight: 1.6 }}>
                            {t('chatHistory.empty_desc')}
                        </p>
                        <button className="btn-primary" onClick={handleOpenChat}>
                            <i className="fa-solid fa-comment-dots" style={{ marginRight: '8px' }}></i> {t('chatHistory.start_chat')}
                        </button>
                    </div>
                )}

                {/* History List */}
                {!loading && history.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.8rem' }}>
                        {history.map((item) => (
                            <div 
                                key={item.id} 
                                className="glass-panel" 
                                style={{ 
                                    padding: '24px', 
                                    borderRadius: '20px', 
                                    background: 'rgba(255, 255, 255, 0.03)',
                                    border: '1px solid var(--glass-border)',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '16px',
                                    transition: 'all 0.3s ease'
                                }}
                            >
                                {/* Top bar with timestamp and delete button */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255, 255, 255, 0.07)', paddingBottom: '12px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                                        <i className="fa-regular fa-clock" style={{ color: 'var(--primary)' }}></i>
                                        <span>{formatDate(item.timestamp)}</span>
                                    </div>
                                    <button 
                                        onClick={() => handleDelete(item.id)}
                                        disabled={deletingId === item.id}
                                        style={{
                                            background: 'rgba(255, 77, 79, 0.1)',
                                            border: '1px solid rgba(255, 77, 79, 0.25)',
                                            color: '#ff4d4f',
                                            padding: '6px 12px',
                                            borderRadius: '10px',
                                            cursor: 'pointer',
                                            fontSize: '0.85rem',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            transition: 'all 0.2s'
                                        }}
                                        title={t('chatHistory.delete')}
                                    >
                                        <i className={`fa-regular ${deletingId === item.id ? 'fa-spinner fa-spin' : 'fa-trash-can'}`}></i>
                                        <span>{t('chatHistory.delete')}</span>
                                    </button>
                                </div>

                                {/* User Question */}
                                <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start' }}>
                                    <div style={{ 
                                        width: '36px', 
                                        height: '36px', 
                                        borderRadius: '50%', 
                                        background: 'rgba(255, 255, 255, 0.1)', 
                                        color: 'white', 
                                        display: 'flex', 
                                        justifyContent: 'center', 
                                        alignItems: 'center',
                                        fontSize: '0.9rem',
                                        flexShrink: 0
                                    }}>
                                        <i className="fa-regular fa-user"></i>
                                    </div>
                                    <div style={{ flex: 1, paddingTop: '4px' }}>
                                        <span style={{ display: 'block', fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            {t('chatHistory.user')}
                                        </span>
                                        <p style={{ color: 'white', margin: 0, fontSize: '1rem', lineHeight: '1.5', fontWeight: '500' }}>
                                            {item.userQuery}
                                        </p>
                                    </div>
                                </div>

                                {/* PawBot Response */}
                                <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', background: 'rgba(245, 158, 11, 0.04)', padding: '16px', borderRadius: '14px', border: '1px solid rgba(245, 158, 11, 0.12)' }}>
                                    <div style={{ 
                                        width: '36px', 
                                        height: '36px', 
                                        borderRadius: '50%', 
                                        background: 'linear-gradient(135deg, #f59e0b, #fbbf24)', 
                                        color: '#0f172a', 
                                        display: 'flex', 
                                        justifyContent: 'center', 
                                        alignItems: 'center',
                                        fontSize: '1rem',
                                        flexShrink: 0,
                                        fontWeight: 'bold'
                                    }}>
                                        <i className="fa-solid fa-robot"></i>
                                    </div>
                                    <div style={{ flex: 1, paddingTop: '2px', overflowWrap: 'break-word', color: '#e2e8f0', fontSize: '0.95rem', lineHeight: '1.6' }}>
                                        <span style={{ display: 'block', fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--primary)', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            {t('chatHistory.pawbot')}
                                        </span>
                                        <div className="markdown-content">
                                            <ReactMarkdown>{item.botResponse}</ReactMarkdown>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
};

export default ChatHistory;

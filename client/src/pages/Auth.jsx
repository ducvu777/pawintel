import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const Auth = () => {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { t } = useTranslation();

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!isLogin && formData.password !== formData.confirmPassword) {
            setError(t('auth.password_mismatch'));
            return;
        }

        setLoading(true);
        const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
        
        try {
            const res = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.error || 'Authentication failed');
            }

            if (isLogin) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));
                window.dispatchEvent(new Event('auth-change'));
                navigate('/');
            } else {
                setIsLogin(true);
                setError(t('auth.register_success'));
                setFormData({ ...formData, password: '', confirmPassword: '' });
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
            <div className="glass-panel" style={{ width: '100%', maxWidth: '420px', padding: '2rem' }}>
                <h2 style={{ textAlign: 'center', color: 'white', fontSize: '1.8rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                    {isLogin ? t('auth.login') : t('auth.register')}
                </h2>
                <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '2rem', fontSize: '0.95rem' }}>
                    {isLogin ? t('auth.subtitle_login') : t('auth.subtitle_register')}
                </p>
                
                {error && (
                    <div className="auth-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
                    {!isLogin && (
                        <div>
                            <label className="auth-label">{t('auth.name')}</label>
                            <div className="auth-input-container">
                                <i className="fa-regular fa-user left-icon"></i>
                                <input
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    required={!isLogin}
                                    className="auth-input"
                                    placeholder={t('auth.name_placeholder')}
                                />
                            </div>
                        </div>
                    )}
                    <div>
                        <label className="auth-label">{t('auth.email')}</label>
                        <div className="auth-input-container">
                            <i className="fa-regular fa-envelope left-icon"></i>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                className="auth-input"
                                placeholder="you@example.com"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="auth-label">{t('auth.password')}</label>
                        <div className="auth-input-container">
                            <i className="fa-solid fa-lock left-icon"></i>
                            <input
                                type={showPassword ? "text" : "password"}
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                className="auth-input"
                                placeholder={isLogin ? t('auth.password_placeholder_login') : t('auth.password_placeholder_register')}
                            />
                            <i 
                                className={`fa-regular ${showPassword ? 'fa-eye-slash' : 'fa-eye'} right-icon`}
                                onClick={() => setShowPassword(!showPassword)}
                            ></i>
                        </div>
                    </div>
                    
                    {!isLogin && (
                        <div>
                            <label className="auth-label">{t('auth.confirm_password')}</label>
                            <div className="auth-input-container">
                                <i className="fa-solid fa-lock left-icon"></i>
                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    name="confirmPassword"
                                    value={formData.confirmPassword}
                                    onChange={handleChange}
                                    required={!isLogin}
                                    className="auth-input"
                                    placeholder={t('auth.confirm_password_placeholder')}
                                />
                                <i 
                                    className={`fa-regular ${showConfirmPassword ? 'fa-eye-slash' : 'fa-eye'} right-icon`}
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                ></i>
                            </div>
                        </div>
                    )}
                    
                    <button type="submit" className="auth-btn" disabled={loading}>
                        {loading ? '...' : (isLogin ? t('auth.login_btn') : t('auth.register_btn'))}
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '2rem', color: 'var(--text-muted)' }}>
                    {isLogin ? t('auth.no_account') : t('auth.has_account')}
                    <button 
                        onClick={() => { setIsLogin(!isLogin); setError(''); }} 
                        style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', marginLeft: '5px', fontWeight: 'bold' }}
                    >
                        {isLogin ? t('auth.register_link') : t('auth.login_link')}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Auth;

import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

const Nutrition = () => {
    const { t, i18n } = useTranslation();
    const [formData, setFormData] = useState({
        breed: '',
        ageMonths: '',
        weightKg: '',
        activityLevel: 'Moderate'
    });
    const [loading, setLoading] = useState(false);
    const [plan, setPlan] = useState(null);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setPlan(null);

        try {
            const response = await fetch('http://localhost:3000/api/nutrition', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ ...formData, language: i18n.language })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to generate plan');
            }

            setPlan(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ paddingTop: '100px', minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div className="glass-panel" style={{ width: '100%', maxWidth: '800px', padding: '30px' }}>
                <h1 style={{ textAlign: 'center', marginBottom: '10px', color: 'var(--primary)' }}>
                    <i className="fa-solid fa-bone"></i> AI Nutrition Plan
                </h1>
                <p style={{ textAlign: 'center', marginBottom: '30px', color: 'var(--text-muted)' }}>
                    {i18n.language === 'vi' ? 'Nhận lịch trình cho ăn và kế hoạch dinh dưỡng tùy chỉnh cho cún cưng của bạn.' : 'Get a personalized feeding schedule and nutrition plan for your dog.'}
                </p>

                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '20px', gridTemplateColumns: '1fr 1fr' }}>
                    <div style={{ gridColumn: '1 / -1' }}>
                        <label style={{ display: 'block', marginBottom: '5px' }}>{i18n.language === 'vi' ? 'Giống chó' : 'Dog Breed'}</label>
                        <input 
                            type="text" 
                            name="breed" 
                            value={formData.breed} 
                            onChange={handleChange} 
                            required 
                            placeholder="e.g. Golden Retriever"
                            style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.2)', color: 'white' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '5px' }}>{i18n.language === 'vi' ? 'Độ tuổi (Tháng)' : 'Age (Months)'}</label>
                        <input 
                            type="number" 
                            name="ageMonths" 
                            value={formData.ageMonths} 
                            onChange={handleChange} 
                            required 
                            min="1"
                            style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.2)', color: 'white' }}
                        />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '5px' }}>{i18n.language === 'vi' ? 'Cân nặng (kg)' : 'Weight (kg)'}</label>
                        <input 
                            type="number" 
                            name="weightKg" 
                            value={formData.weightKg} 
                            onChange={handleChange} 
                            required 
                            step="0.1"
                            min="0.5"
                            style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.2)', color: 'white' }}
                        />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                        <label style={{ display: 'block', marginBottom: '5px' }}>{i18n.language === 'vi' ? 'Mức độ hoạt động' : 'Activity Level'}</label>
                        <select 
                            name="activityLevel" 
                            value={formData.activityLevel} 
                            onChange={handleChange}
                            style={{ width: '100%', padding: '10px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(0,0,0,0.2)', color: 'white' }}
                        >
                            <option value="Low">{i18n.language === 'vi' ? 'Thấp (Ít vận động)' : 'Low (Inactive)'}</option>
                            <option value="Moderate">{i18n.language === 'vi' ? 'Trung bình (Vận động bình thường)' : 'Moderate (Normal)'}</option>
                            <option value="High">{i18n.language === 'vi' ? 'Cao (Rất năng động)' : 'High (Very Active)'}</option>
                        </select>
                    </div>
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', marginTop: '10px' }}>
                        <button type="submit" className="btn-primary" disabled={loading} style={{ width: '100%', padding: '12px', fontSize: '1.1rem' }}>
                            {loading ? <i className="fa-solid fa-spinner fa-spin"></i> : (i18n.language === 'vi' ? 'Tạo Kế Hoạch Dinh Dưỡng' : 'Generate Nutrition Plan')}
                        </button>
                    </div>
                </form>

                {error && <div style={{ marginTop: '20px', padding: '15px', background: 'rgba(255, 77, 79, 0.2)', color: '#ff4d4f', borderRadius: '8px', textAlign: 'center' }}>{error}</div>}

                {plan && (
                    <div style={{ marginTop: '30px', animation: 'fadeIn 0.5s ease' }}>
                        <h2 style={{ textAlign: 'center', marginBottom: '20px', color: 'var(--primary)' }}>{i18n.language === 'vi' ? 'Kế Hoạch Của Bạn' : 'Your Plan'}</h2>
                        
                        <div style={{ display: 'flex', gap: '20px', marginBottom: '20px' }}>
                            <div style={{ flex: 1, background: 'rgba(0,0,0,0.3)', padding: '20px', borderRadius: '12px', textAlign: 'center' }}>
                                <i className="fa-solid fa-fire" style={{ fontSize: '2rem', color: '#ff7a45', marginBottom: '10px' }}></i>
                                <h3>{i18n.language === 'vi' ? 'Calo Hàng Ngày' : 'Daily Calories'}</h3>
                                <p style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{plan.dailyCalories}</p>
                            </div>
                            <div style={{ flex: 1, background: 'rgba(0,0,0,0.3)', padding: '20px', borderRadius: '12px', textAlign: 'center' }}>
                                <i className="fa-solid fa-bowl-food" style={{ fontSize: '2rem', color: '#ffc53d', marginBottom: '10px' }}></i>
                                <h3>{i18n.language === 'vi' ? 'Loại Thức Ăn' : 'Food Type'}</h3>
                                <p style={{ fontSize: '1.1rem' }}>{plan.foodTypeRecommendation}</p>
                            </div>
                        </div>

                        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '20px', borderRadius: '12px', marginBottom: '20px' }}>
                            <h3 style={{ marginBottom: '15px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px' }}>
                                <i className="fa-regular fa-clock"></i> {i18n.language === 'vi' ? 'Lịch Cho Ăn' : 'Feeding Schedule'}
                            </h3>
                            {plan.schedule && plan.schedule.map((item, index) => (
                                <div key={index} style={{ display: 'flex', gap: '15px', marginBottom: '10px', alignItems: 'center' }}>
                                    <span style={{ background: 'var(--primary)', color: '#0b1120', padding: '5px 10px', borderRadius: '20px', fontWeight: 'bold', minWidth: '80px', textAlign: 'center' }}>
                                        {item.time}
                                    </span>
                                    <span>{item.meal}</span>
                                </div>
                            ))}
                        </div>

                        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '20px', borderRadius: '12px' }}>
                            <h3 style={{ marginBottom: '15px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px' }}>
                                <i className="fa-regular fa-lightbulb"></i> {i18n.language === 'vi' ? 'Lời Khuyên Hữu Ích' : 'Helpful Tips'}
                            </h3>
                            <ul style={{ paddingLeft: '20px', listStyleType: 'disc' }}>
                                {plan.tips && plan.tips.map((tip, index) => (
                                    <li key={index} style={{ marginBottom: '8px' }}>{tip}</li>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Nutrition;

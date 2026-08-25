import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import ReactMarkdown from 'react-markdown';

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isExpanded, setIsExpanded] = useState(false);
    const { t, i18n } = useTranslation();
    
    // We only initialize with the first message when opening, or just keep it simple
    const [messages, setMessages] = useState([
        { sender: 'bot', text: t('chatbot.hello') }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
    const [imagePreviewUrl, setImagePreviewUrl] = useState(null);

    useEffect(() => {
        if (!selectedImage) {
            setImagePreviewUrl(null);
            return;
        }
        const objectUrl = URL.createObjectURL(selectedImage);
        setImagePreviewUrl(objectUrl);
        return () => URL.revokeObjectURL(objectUrl);
    }, [selectedImage]);

    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isTyping]);

    const toggleChat = () => setIsOpen(!isOpen);
    const toggleExpand = () => setIsExpanded(!isExpanded);

    const sendMessage = async (msgText) => {
        if (!msgText.trim() && !selectedImage) return;

        const newUserMsg = { sender: 'user', text: msgText };
        if (selectedImage) {
            newUserMsg.image = URL.createObjectURL(selectedImage);
        }
        
        setMessages(prev => [...prev, newUserMsg]);
        setIsTyping(true);

        const formData = new FormData();
        formData.append('language', i18n.language);
        if (msgText) formData.append('message', msgText);
        if (selectedImage) formData.append('image', selectedImage);
        
        // Clear input state immediately
        setInputValue('');
        setSelectedImage(null);

        const headers = {};
        const token = localStorage.getItem('token');
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers,
                body: formData
            });
            const data = await res.json();
            
            if (res.ok) {
                setMessages(prev => [...prev, { sender: 'bot', text: data.reply }]);
            } else {
                setMessages(prev => [...prev, { sender: 'bot', text: t('chatbot.error') }]);
            }
        } catch (error) {
            setMessages(prev => [...prev, { sender: 'bot', text: t('chatbot.error_general') }]);
        } finally {
            setIsTyping(false);
        }
    };

    const handleSend = () => {
        if (!inputValue.trim() && !selectedImage) return;
        sendMessage(inputValue.trim());
    };

    const handleImageSelect = (e) => {
        if (e.target.files && e.target.files[0]) {
            setSelectedImage(e.target.files[0]);
            setIsExpanded(true);
        }
    };

    useEffect(() => {
        const handleExternalMessage = (e) => {
            const { message } = e.detail;
            setIsOpen(true);
            setIsExpanded(true);
            sendMessage(message);
        };
        window.addEventListener('open-chatbot', handleExternalMessage);
        return () => window.removeEventListener('open-chatbot', handleExternalMessage);
    }, [i18n.language, t]);

    return (
        <div className="chatbot-widget">
            <button className="chat-toggle" onClick={toggleChat}>
                <i className="fa-solid fa-comment-dots"></i>
            </button>
            <div className={`chat-window ${isOpen ? '' : 'hidden'}`} style={isExpanded ? { width: '80vw', height: '80vh', maxWidth: '800px', maxHeight: '800px' } : {}}>
                <div className="chat-header">
                    <h4>{t('chatbot.title')}</h4>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button onClick={toggleExpand} style={{background:'transparent', border:'none', color:'white', cursor:'pointer'}} title="Expand/Collapse">
                            <i className={`fa-solid ${isExpanded ? 'fa-compress' : 'fa-expand'}`}></i>
                        </button>
                        <button className="close-chat" onClick={toggleChat} style={{background:'transparent', border:'none', color:'white', cursor:'pointer'}}>
                            <i className="fa-solid fa-xmark"></i>
                        </button>
                    </div>
                </div>
                <div className="chat-messages" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {messages.map((msg, i) => (
                        <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start', gap: '5px', width: '100%' }}>
                            {msg.image && (
                                <img src={msg.image} alt="user upload" style={{ maxWidth: '250px', maxHeight: '250px', objectFit: 'cover', borderRadius: '20px' }} />
                            )}
                            {msg.text && (
                                <div className={`message ${msg.sender === 'bot' ? 'bot-message' : 'user-message'}`} 
                                     style={{
                                         background: msg.sender === 'user' ? '#1f1f1f' : 'rgba(255, 255, 255, 0.1)',
                                         color: 'white',
                                         padding: '12px 18px',
                                         borderRadius: '24px',
                                         maxWidth: '80%',
                                         borderBottomRightRadius: msg.sender === 'user' ? '6px' : '24px',
                                         borderBottomLeftRadius: msg.sender === 'bot' ? '6px' : '24px',
                                         overflowWrap: 'break-word'
                                     }}>
                                    {msg.sender === 'bot' ? (
                                        <div className="markdown-content">
                                            <ReactMarkdown>{msg.text}</ReactMarkdown>
                                        </div>
                                    ) : (
                                        <span>{msg.text}</span>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                    {isTyping && (
                        <div className="message bot-message" style={{ alignSelf: 'flex-start', background: 'rgba(255,255,255,0.1)', padding: '10px', borderRadius: '15px', borderBottomLeftRadius: 0}}>
                            <div className="typing-indicator">
                                <div className="typing-dot"></div>
                                <div className="typing-dot"></div>
                                <div className="typing-dot"></div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
                {imagePreviewUrl && (
                    <div style={{ padding: '10px', background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <img src={imagePreviewUrl} alt="preview" style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '8px' }} />
                        <span style={{ color: 'white', flex: 1, fontSize: '0.8rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{selectedImage?.name || ''}</span>
                        <button onClick={() => setSelectedImage(null)} style={{ background: 'transparent', border: 'none', color: '#ff4d4f', cursor: 'pointer' }}><i className="fa-solid fa-times"></i></button>
                    </div>
                )}
                <div className="chat-input" style={{display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.05)', borderTop: '1px solid rgba(255,255,255,0.1)'}}>
                    <label style={{ cursor: 'pointer', padding: '10px', color: 'var(--text-muted)' }}>
                        <i className="fa-solid fa-paperclip"></i>
                        <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleImageSelect} />
                    </label>
                    <input 
                        type="text" 
                        placeholder={t('chatbot.placeholder')} 
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        style={{flex: 1, padding: '15px 10px', background: 'transparent', border: 'none', color: 'white', outline: 'none'}}
                    />
                    <button onClick={handleSend} style={{background: 'transparent', border: 'none', color: 'var(--primary)', cursor: 'pointer', padding: '0 15px'}}>
                        <i className="fa-solid fa-paper-plane"></i>
                    </button>
                </div>
            </div>
        </div>
    );
};
export default Chatbot;

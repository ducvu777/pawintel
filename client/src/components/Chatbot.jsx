import { useState } from 'react';
import { useTranslation } from 'react-i18next';

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const { t, i18n } = useTranslation();
    
    // We only initialize with the first message when opening, or just keep it simple
    const [messages, setMessages] = useState([
        { sender: 'bot', text: t('chatbot.hello') }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);

    const toggleChat = () => setIsOpen(!isOpen);

    const handleSend = async () => {
        if (!inputValue.trim()) return;

        const userMsg = inputValue.trim();
        setMessages(prev => [...prev, { sender: 'user', text: userMsg }]);
        setInputValue('');
        setIsTyping(true);

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: userMsg, language: i18n.language })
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

    return (
        <div className="chatbot-widget">
            <button className="chat-toggle" onClick={toggleChat}>
                <i className="fa-solid fa-comment-dots"></i>
            </button>
            <div className={`chat-window ${isOpen ? '' : 'hidden'}`}>
                <div className="chat-header">
                    <h4>{t('chatbot.title')}</h4>
                    <button className="close-chat" onClick={toggleChat} style={{background:'transparent', border:'none', color:'white', cursor:'pointer'}}>
                        <i className="fa-solid fa-xmark"></i>
                    </button>
                </div>
                <div className="chat-messages" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {messages.map((msg, i) => (
                        <div key={i} className={`message ${msg.sender === 'bot' ? 'bot-message' : 'user-message'}`} 
                             style={{
                                 alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                                 background: msg.sender === 'user' ? 'var(--primary)' : 'rgba(255, 255, 255, 0.1)',
                                 color: 'white',
                                 padding: '10px 15px',
                                 borderRadius: '15px',
                                 maxWidth: '80%',
                                 borderBottomRightRadius: msg.sender === 'user' ? '0' : '15px',
                                 borderBottomLeftRadius: msg.sender === 'bot' ? '0' : '15px'
                             }}>
                            {msg.text}
                        </div>
                    ))}
                    {isTyping && <div className="message bot-message" style={{ alignSelf: 'flex-start', background: 'rgba(255,255,255,0.1)', padding: '10px', borderRadius: '15px', borderBottomLeftRadius: 0}}>...</div>}
                </div>
                <div className="chat-input" style={{display: 'flex'}}>
                    <input 
                        type="text" 
                        placeholder={t('chatbot.placeholder')} 
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        style={{flex: 1, padding: '10px', background: 'transparent', border: 'none', color: 'white', outline: 'none'}}
                    />
                    <button onClick={handleSend} style={{background: 'transparent', border: 'none', color: 'var(--primary)', cursor: 'pointer', padding: '0 10px'}}>
                        <i className="fa-solid fa-paper-plane"></i>
                    </button>
                </div>
            </div>
        </div>
    );
};
export default Chatbot;

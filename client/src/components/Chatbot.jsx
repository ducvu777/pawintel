import { useState } from 'react';

const Chatbot = () => {
    const [isOpen, setIsOpen] = useState(false);

    const toggleChat = () => {
        setIsOpen(!isOpen);
    };

    return (
        <div className="chatbot-widget">
            <button className="chat-toggle" onClick={toggleChat}>
                <i className="fa-solid fa-comment-dots"></i>
            </button>
            <div className={`chat-window ${isOpen ? '' : 'hidden'}`}>
                <div className="chat-header">
                    <h4>PawBot AI</h4>
                    <button className="close-chat" onClick={toggleChat} style={{background:'transparent', border:'none', color:'white', cursor:'pointer'}}>
                        <i className="fa-solid fa-xmark"></i>
                    </button>
                </div>
                <div className="chat-messages">
                    <div className="message bot-message">
                        Hello! I'm PawBot. How can I help you and your furry friend today?
                    </div>
                </div>
                <div className="chat-input">
                    <input type="text" placeholder="Type your question..." />
                    <button><i className="fa-solid fa-paper-plane"></i></button>
                </div>
            </div>
        </div>
    );
};
export default Chatbot;

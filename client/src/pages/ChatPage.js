import React, { useEffect } from 'react';
import ChatContainer from '../components/ChatContainer';
import { useNavigate } from 'react-router-dom';

const ChatPage = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem("userInfo"));
        if (!user) navigate("/");
    }, [navigate]);

    return (
        <div style={{ width: "100%" }}>
            <ChatContainer />
        </div>
    );
}

export default ChatPage;

import React, { useState, useEffect, useRef } from 'react';
import io from 'socket.io-client';
import { encryptMessage, decryptMessage } from '../utils/crypto';
import axios from 'axios';
import styled from 'styled-components';

const ENDPOINT = "http://localhost:5000"; // Server URL
var socket, selectedChatCompare;

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100vh;
  width: 100%;
  padding: 20px;
  background-color: #f0f2f5;
`;

const ChatBox = styled.div`
  flex: 1;
  overflow-y: scroll;
  padding: 10px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  margin-bottom: 20px;
`;

const InputBox = styled.div`
  display: flex;
  gap: 10px;
`;

const MessageBubble = styled.div`
  max-width: 60%;
  padding: 10px;
  margin: 5px;
  border-radius: 10px;
  align-self: ${props => props.isSent ? 'flex-end' : 'flex-start'};
  background-color: ${props => props.isSent ? '#dcf8c6' : '#fff'};
  border: 1px solid #ccc;
`;

const ChatContainer = () => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [socketConnected, setSocketConnected] = useState(false);
    const [typing, setTyping] = useState(false);
    const [isTyping, setIsTyping] = useState(false);

    // Mock User & Chat for starter - in real app, get from Context/Props
    const [user, setUser] = useState(JSON.parse(localStorage.getItem("userInfo")));
    const [selectedChat, setSelectedChat] = useState(null);

    useEffect(() => {
        if (!user) return;

        // DEMO: Auto-select a chat for visualization
        if (!selectedChat) {
            setSelectedChat({
                _id: "demo_chat_id",
                chatName: "Demo Group Chat",
                isGroupChat: true,
                users: []
            });
        }
    }, [user, selectedChat]);

    const messagesEndRef = useRef(null);

    useEffect(() => {
        if (!user) return;
        socket = io(ENDPOINT);
        socket.emit("setup", user);
        socket.on("connected", () => setSocketConnected(true));
        socket.on("typing", () => setIsTyping(true));
        socket.on("stop_typing", () => setIsTyping(false));

        return () => {
            socket.disconnect();
        };
    }, [user]);

    useEffect(() => {
        fetchMessages();
        selectedChatCompare = selectedChat;
    }, [selectedChat]);

    useEffect(() => {
        if (!socket) return;
        socket.on("message_received", (newMessageRecieved) => {
            if (
                !selectedChatCompare ||
                selectedChatCompare._id !== newMessageRecieved.chat._id
            ) {
                // Give notification
            } else {
                // Decrypt before displaying? 
                // Note: The server sends encrypted content. We decrypt on render or here.
                // Let's assume we store it as is and decrypt on render for safety.
                setMessages([...messages, newMessageRecieved]);
            }
        });

        // Handle read receipts update
        socket.on("message_read_update", ({ messageId, userId }) => {
            setMessages(prev => prev.map(msg =>
                msg._id === messageId ? { ...msg, readBy: [...msg.readBy, userId] } : msg
            ));
        });
    });

    const fetchMessages = async () => {
        if (!selectedChat) return;
        try {
            const config = {
                headers: { Authorization: `Bearer ${user.token}` },
            };
            const { data } = await axios.get(`/api/message/${selectedChat._id}`, config);
            setMessages(data);
            socket.emit("join_chat", selectedChat._id);
        } catch (error) {
            console.error("Failed to load messages", error);
        }
    };

    const sendMessage = async (e) => {
        if (e.key === "Enter" && newMessage) {
            socket.emit("stop_typing", selectedChat._id);
            try {
                const encryptedContent = encryptMessage(newMessage);
                const config = {
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${user.token}`,
                    },
                };
                setNewMessage("");
                const { data } = await axios.post(
                    "/api/message",
                    {
                        content: encryptedContent,
                        chatId: selectedChat._id,
                    },
                    config
                );
                socket.emit("new_message", data);
                setMessages([...messages, data]);
            } catch (error) {
                console.error("Failed to send message", error);
            }
        }
    };

    const typingHandler = (e) => {
        setNewMessage(e.target.value);

        // Typing Indicator Logic
        if (!socketConnected) return;

        if (!typing) {
            setTyping(true);
            socket.emit("typing", selectedChat?._id);
        }

        let lastTypingTime = new Date().getTime();
        var timerLength = 3000;
        setTimeout(() => {
            var timeNow = new Date().getTime();
            var timeDiff = timeNow - lastTypingTime;
            if (timeDiff >= timerLength && typing) {
                socket.emit("stop_typing", selectedChat?._id);
                setTyping(false);
            }
        }, timerLength);
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();

        // Mark messages as read provided they are from others
        if (messages.length > 0 && selectedChat) {
            const lastMsg = messages[messages.length - 1];
            if (lastMsg.sender._id !== user._id && !lastMsg.readBy.includes(user._id)) {
                socket.emit("read_message", {
                    messageId: lastMsg._id,
                    userId: user._id,
                    chatId: selectedChat._id
                });
            }
        }
    }, [messages]);

    const logoutHandler = () => {
        localStorage.removeItem("userInfo");
        window.location.href = "/";
    };

    return (
        <Container>
            {/* Basic Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <h2>{selectedChat ? selectedChat.chatName : "Select a Chat"}</h2>
                <button
                    onClick={logoutHandler}
                    style={{ padding: '5px 10px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
                >
                    Logout
                </button>
            </div>

            <ChatBox>
                {messages.map((m, i) => {
                    const isSent = m.sender._id === user._id;
                    const content = decryptMessage(m.content);
                    const isRead = m.readBy.length > 0; // Simplified check

                    return (
                        <div key={m._id} style={{ display: 'flex', flexDirection: 'column' }}>
                            <MessageBubble isSent={isSent}>
                                {content}
                            </MessageBubble>
                            {isSent && <span style={{ fontSize: '0.6rem', alignSelf: 'flex-end' }}>{isRead ? "Read" : "Sent"}</span>}
                        </div>
                    )
                })}
                {isTyping ? <div>Loading...</div> : <></>}
                <div ref={messagesEndRef} />
            </ChatBox>

            <InputBox>
                <input
                    style={{ flex: 1, padding: '10px' }}
                    placeholder="Enter a message.."
                    onChange={typingHandler}
                    value={newMessage}
                    onKeyDown={sendMessage}
                />
            </InputBox>
        </Container>
    );
};

export default ChatContainer;

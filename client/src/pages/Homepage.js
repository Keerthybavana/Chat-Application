import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Login from "../components/Authentication/Login";
import Signup from "../components/Authentication/Signup";
import styled from "styled-components";

const Container = styled.div`
  max-width: 500px;
  margin: 0 auto;
  padding: 20px;
`;

const Box = styled.div`
  background-color: white;
  padding: 20px;
  border-radius: 10px;
  box-shadow: 0 0 10px rgba(0,0,0,0.1);
  margin-top: 20px;
  text-align: center;
`;

const Tabs = styled.div`
  display: flex;
  margin-bottom: 20px;
  border-bottom: 1px solid #ccc;
`;

const Tab = styled.div`
  flex: 1;
  padding: 10px;
  cursor: pointer;
  background-color: ${props => props.active ? '#e0f2fe' : 'transparent'};
  font-weight: ${props => props.active ? 'bold' : 'normal'};
`;

const Homepage = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('login');

    useEffect(() => {
        const user = JSON.parse(localStorage.getItem("userInfo"));
        if (user) navigate("/chats");
    }, [navigate]);

    return (
        <Container>
            <Box>
                <h1 style={{ margin: 0 }}>MERN Chat</h1>
            </Box>
            <Box>
                <Tabs>
                    <Tab active={activeTab === 'login'} onClick={() => setActiveTab('login')}>Login</Tab>
                    <Tab active={activeTab === 'signup'} onClick={() => setActiveTab('signup')}>Sign Up</Tab>
                </Tabs>
                {activeTab === 'login' && <Login />}
                {activeTab === 'signup' && <Signup />}
            </Box>
        </Container>
    );
};

export default Homepage;

import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: 15px;
`;

const Input = styled.input`
  padding: 10px;
  border: 1px solid #ccc;
  border-radius: 5px;
`;

const Button = styled.button`
  padding: 10px;
  background-color: #38bdf8;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  &:hover { background-color: #0ea5e9; }
`;

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const navigate = useNavigate();

    const submitHandler = async () => {
        try {
            const config = { headers: { "Content-Type": "application/json" } };
            const { data } = await axios.post("/api/user/login", { email, password }, config);

            localStorage.setItem("userInfo", JSON.stringify(data));
            navigate("/chats");
        } catch (error) {
            alert("Error Occured: " + (error.response?.data?.message || "Login Failed"));
        }
    };

    return (
        <Container>
            <Input
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />
            <Input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />
            <Button onClick={submitHandler}>Login</Button>
            <Button onClick={() => {
                setEmail("guest@example.com");
                setPassword("123456");
            }} style={{ backgroundColor: '#f87171' }}>Get Guest Credentials</Button>
        </Container>
    );
};

export default Login;

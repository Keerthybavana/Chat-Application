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

const Signup = () => {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmpassword, setConfirmpassword] = useState("");
    const navigate = useNavigate();

    const submitHandler = async () => {
        if (password !== confirmpassword) {
            return alert("Passwords Do Not Match");
        }

        try {
            const config = { headers: { "Content-Type": "application/json" } };
            const { data } = await axios.post("/api/user",
                { username: name, email, password },
                config
            );

            alert("Registration Successful");
            localStorage.setItem("userInfo", JSON.stringify(data));
            navigate("/chats");
        } catch (error) {
            console.error("Signup Error:", error);
            const errorMsg = error.response && error.response.data && error.response.data.message
                ? error.response.data.message
                : error.message;
            alert("Error Occured: " + errorMsg);
        }
    };

    return (
        <Container>
            <Input
                placeholder="Name"
                onChange={(e) => setName(e.target.value)}
            />
            <Input
                placeholder="Email"
                onChange={(e) => setEmail(e.target.value)}
            />
            <Input
                type="password"
                placeholder="Password"
                onChange={(e) => setPassword(e.target.value)}
            />
            <Input
                type="password"
                placeholder="Confirm Password"
                onChange={(e) => setConfirmpassword(e.target.value)}
            />
            <Button onClick={submitHandler}>Sign Up</Button>
        </Container>
    );
};

export default Signup;

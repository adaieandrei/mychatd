import React, { useState } from 'react';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';
import './Login.css';

const Login = () => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      // Email default pentru chat
      await signInWithEmailAndPassword(auth, 'chat@default.com', password);
    } catch (error) {
      setError('Parolă incorectă');
    }
  };

  return (
    <div className="login-container">
      <div className="login-form">
        <h2>Chat PWA</h2>
        <form onSubmit={handleLogin}>
          <input
            type="password"
            placeholder="Introdu parola"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <button type="submit">Intră în Chat</button>
        </form>
        {error && <p className="error">{error}</p>}
        <p className="default-password">XXX</p>
      </div>
    </div>
  );
};

export default Login;
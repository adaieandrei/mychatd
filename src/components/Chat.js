import React, { useState, useEffect, useRef } from 'react';
import { db, auth } from '../firebase';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { signOut } from 'firebase/auth';
import EmojiPicker from 'emoji-picker-react';
import { FaSmile, FaPaperPlane, FaSignOutAlt } from 'react-icons/fa';
import './Chat.css';

const Chat = ({ user }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [nickname, setNickname] = useState('');
  const [hasNickname, setHasNickname] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [inputKey, setInputKey] = useState(0); // Pentru a forța re-render
  const messagesEndRef = useRef(null);
  const emojiPickerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const q = query(collection(db, 'messages'), orderBy('timestamp'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const messagesArray = [];
      querySnapshot.forEach((doc) => {
        messagesArray.push({ ...doc.data(), id: doc.id });
      });
      setMessages(messagesArray);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Închide emoji picker când dai click în afara lui
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target)) {
        setShowEmojiPicker(false);
      }
    };

    if (showEmojiPicker) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showEmojiPicker]);

  const handleNicknameSubmit = (e) => {
    e.preventDefault();
    if (nickname.trim()) {
      setHasNickname(true);
    }
  };

  // Trimite mesajul cu Enter
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage(e);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    
    // Obține valoarea direct din input
    const messageText = inputRef.current?.value?.trim() || '';
    
    if (messageText === '') return;

    // Golește input-ul IMEDIAT
    if (inputRef.current) {
      inputRef.current.value = '';
    }
    setNewMessage('');
    setShowEmojiPicker(false);

    try {
      await addDoc(collection(db, 'messages'), {
        text: messageText,
        nickname: nickname,
        timestamp: serverTimestamp(),
        uid: user.uid
      });
      
      console.log('Mesaj trimis cu succes');
    } catch (error) {
      console.error('Eroare la trimiterea mesajului:', error);
      // Dacă e eroare, pune textul înapoi
      if (inputRef.current) {
        inputRef.current.value = messageText;
      }
      setNewMessage(messageText);
    }
  };

  const onEmojiClick = (emojiObject) => {
    setNewMessage(prev => prev + emojiObject.emoji);
    setShowEmojiPicker(false); // Închide picker-ul după selectarea emoji-ului
  };

  const handleLogout = () => {
    signOut(auth);
  };

  if (!hasNickname) {
    return (
      <div className="nickname-container">
        <div className="nickname-form">
          <h2>Alege-ți un nickname</h2>
          <form onSubmit={handleNicknameSubmit}>
            <input
              type="text"
              placeholder="Introdu nickname-ul"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={20}
              required
            />
            <button type="submit">Intră în Chat</button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-container">
      <div className="chat-header">
        <h2>AinnovChaat</h2>
        <div className="header-info">
          <span>Salut, {nickname}!</span>
          <button onClick={handleLogout} className="logout-btn" title="Logout">
            <FaSignOutAlt />
          </button>
        </div>
      </div>

      <div className="messages-container">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`message ${message.uid === user.uid ? 'own-message' : 'other-message'}`}
          >
            <div className="message-header">
              <span className="nickname">{message.nickname}</span>
              <span className="timestamp">
                {message.timestamp?.toDate().toLocaleTimeString()}
              </span>
            </div>
            <div className="message-text">{message.text}</div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSendMessage} className="message-form">
        <div className="input-container">
          <input
            key={inputKey}
            ref={inputRef}
            type="text"
            defaultValue={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Scrie un mesaj..."
            maxLength={500}
          />
          <button
            type="button"
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className="emoji-btn"
          >
            <FaSmile />
          </button>
          <button type="submit" className="send-btn">
            <FaPaperPlane />
          </button>
        </div>
        {showEmojiPicker && (
          <div className="emoji-picker-container" ref={emojiPickerRef}>
            <EmojiPicker onEmojiClick={onEmojiClick} />
          </div>
        )}
      </form>
    </div>
  );
};

export default Chat;
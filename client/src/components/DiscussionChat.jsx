import { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { FiSend } from 'react-icons/fi';

const DiscussionChat = ({ groupId }) => {
  const { user, token } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [typingUser, setTypingUser] = useState('');
  const socketRef = useRef(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    // Fetch chat history
    const fetchHistory = async () => {
      try {
        const { data } = await api.get(`/messages/group/${groupId}`);
        setMessages(data);
        setTimeout(() => scrollRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
      } catch (err) {
        console.error('Failed to load chat history', err);
      }
    };
    if (user) fetchHistory();

    // Connect to Socket
    const socket = io('http://localhost:5000', {
      auth: { token } // Optional auth if backend verifies it
    });
    socketRef.current = socket;

    socket.emit('join_group', groupId);

    socket.on('receive_message', (msg) => {
      setMessages((prev) => [...prev, msg]);
      // small delay to let render happen then scroll
      setTimeout(() => scrollRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    });

    let typingTimeout;
    socket.on('user_typing', (name) => {
      setTypingUser(name);
      clearTimeout(typingTimeout);
      typingTimeout = setTimeout(() => setTypingUser(''), 2000);
    });

    return () => {
      socket.emit('leave_group', groupId);
      socket.disconnect();
    };
  }, [groupId, token]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!text.trim() || !user) return;

    socketRef.current?.emit('send_message', { groupId, text });
    setText('');
  };

  const handleTyping = (e) => {
    setText(e.target.value);
    if (user) {
      socketRef.current?.emit('typing', { groupId, userName: user.name });
    }
  };

  return (
    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '600px' }}>
       {/* Chat Area */}
      <div style={{ flex: 1, padding: 20, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {messages.length === 0 ? (
          <div className="empty-state" style={{ margin: 'auto' }}>
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((m, i) => {
            const isMe = user && m.sender._id === user.id;
            return (
              <div key={i} style={{ display: 'flex', alignSelf: isMe ? 'flex-end' : 'flex-start', maxWidth: '75%', gap: 8 }}>
                {!isMe && (
                  <div className="avatar avatar-sm" style={{ flexShrink: 0, marginTop: 4 }}>
                    {m.sender.avatar ? <img src={m.sender.avatar} alt="" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} /> : m.sender.name[0]}
                  </div>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start' }}>
                  {!isMe && <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginLeft: 4, marginBottom: 2 }}>{m.sender.name}</span>}
                  <div style={{
                    padding: '10px 14px',
                    borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                    background: isMe ? 'linear-gradient(135deg, var(--accent-purple), var(--accent-blue))' : 'var(--bg-card)',
                    color: isMe ? 'white' : 'var(--text-primary)',
                    boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
                    fontSize: '0.9rem'
                  }}>
                    {m.text}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={scrollRef} />
      </div>

      {/* Typing Indicator */}
      <div style={{ padding: '0 20px', height: 20, fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
        {typingUser ? `${typingUser} is typing...` : ''}
      </div>

      {/* Input Area */}
      <div style={{ padding: 16, borderTop: '1px solid var(--border)' }}>
        {user ? (
          <form onSubmit={handleSend} style={{ display: 'flex', gap: 10 }}>
            <input
              className="input-field"
              placeholder="Type a message..."
              value={text}
              onChange={handleTyping}
              style={{ borderRadius: 'var(--radius-full)', paddingLeft: 20 }}
            />
            <button className="btn btn-primary" style={{ borderRadius: 'var(--radius-full)', width: 44, padding: 0, display: 'flex', justifyContent: 'center' }}>
              <FiSend size={18} style={{ position: 'relative', left: -1, top: 1 }} />
            </button>
          </form>
        ) : (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', padding: 10 }}>
             You must join this group to chat.
          </div>
        )}
      </div>
    </div>
  );
};

export default DiscussionChat;

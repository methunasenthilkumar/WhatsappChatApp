import React, { useEffect, useRef, useState } from 'react';
import MessageBubble from './MessageBubble';

export default function ChatWindow({
  activeContact,
  messages,
  onSend,
  onMessageRead,
  currentUserId,
}) {
  const [text, setText] = useState('');
  const bottomRef = useRef(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  useEffect(() => {
    // Mark last message as read when chat is opened / messages change
    const last = [...messages].reverse().find((m) => m.senderId !== currentUserId);
    if (last) {
      onMessageRead(last.id);
    }
  }, [messages, currentUserId, onMessageRead]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onSend(text.trim());
    setText('');
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const textareaRef = useRef(null);

  const handleInputChange = (e) => {
    setText(e.target.value);
    // Auto-resize textarea
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 100)}px`;
  };

  useEffect(() => {
    // Reset textarea height when text is cleared
    if (textareaRef.current && !text) {
      textareaRef.current.style.height = 'auto';
    }
  }, [text]);

  if (!activeContact) {
    return (
      <div className="chat-window empty">
        <div className="empty-text">
          <div style={{ fontSize: '24px', marginBottom: '12px', opacity: 0.5 }}>💬</div>
          <div>Select a contact to start chatting</div>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-window">
      <div className="chat-header">
        <div className="chat-header-avatar">
          {activeContact.name
            .split(' ')
            .map((p) => p[0])
            .join('')
            .toUpperCase()}
        </div>
        <div className="chat-header-info">
          <div className="chat-header-name">{activeContact.name}</div>
          <div className="chat-header-sub">+{activeContact.phoneNumber}</div>
        </div>
      </div>
      <div className="chat-body">
        {messages.map((m) => (
          <MessageBubble
            key={m.id}
            message={m}
            isOwn={m.senderId === currentUserId}
          />
        ))}
        <div ref={bottomRef} />
      </div>
      <form className="chat-input-row" onSubmit={handleSubmit}>
        <textarea
          ref={textareaRef}
          className="chat-input"
          placeholder="Type a message"
          value={text}
          onChange={handleInputChange}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSubmit(e);
            }
          }}
          rows={1}
        />
        <button type="submit" className="send-btn" disabled={!text.trim()}>
          ➤
        </button>
      </form>
    </div>
  );
}



import React from 'react';

export default function MessageBubble({ message, isOwn }) {
  const renderStatus = () => {
    if (!isOwn) return null;
    if (message.status === 'DELIVERED') {
      return <span className="tick tick-double">✓✓</span>;
    }
    if (message.status === 'READ') {
      return <span className="tick tick-double tick-read">✓✓</span>;
    }
    return <span className="tick">✓</span>;
  };

  return (
    <div className={`message-row ${isOwn ? 'own' : 'other'}`}>
      <div className={`message-bubble ${isOwn ? 'own' : 'other'}`}>
        <div className="message-content">{message.content}</div>
        <div className="message-meta">
          <span className="message-time">
            {new Date(message.createdAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
          {renderStatus()}
        </div>
      </div>
    </div>
  );
}



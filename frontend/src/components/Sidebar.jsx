import React from 'react';

export default function Sidebar({
  contacts,
  activeChatUserId,
  onSelectContact,
  onlineUsers,
  onLogout,
}) {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-title">Chats</div>
        <button type="button" className="sidebar-logout-btn" onClick={onLogout}>
          Logout
        </button>
      </div>
      <div className="sidebar-list">
        {contacts.map((c) => {
          const isActive = activeChatUserId === c.id;
          const isOnline = onlineUsers.includes(c.id);
          return (
            <button
              key={c.id}
              type="button"
              className={`sidebar-item ${isActive ? 'active' : ''}`}
              onClick={() => onSelectContact(c)}
            >
              <div className="sidebar-item-avatar">
                {c.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .toUpperCase()}
              </div>
              <div className="sidebar-item-content">
                <div className="sidebar-item-top">
                  <span className="sidebar-item-name">{c.name}</span>
                  {isOnline && <span className="online-indicator"></span>}
                </div>
                <div className="sidebar-item-sub">+{c.phoneNumber}</div>
              </div>
            </button>
          );
        })}
        {contacts.length === 0 && (
          <div className="sidebar-empty">
            <div>No contacts yet.</div>
            <div style={{ fontSize: '12px', marginTop: '8px', opacity: 0.7 }}>
              Register another user to start chatting
            </div>
          </div>
        )}
      </div>
    </div>
  );
}



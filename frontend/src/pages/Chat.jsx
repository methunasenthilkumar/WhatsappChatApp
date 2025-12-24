import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import {
  getContacts,
  createOrGetChat,
  getMessages,
  postMessageFallback,
} from '../services/api';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';

export default function ChatPage() {
  const { user, logout } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();

  const [contacts, setContacts] = useState([]);
  const [activeContact, setActiveContact] = useState(null);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messagesByChat, setMessagesByChat] = useState({});
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    setLoadingContacts(true);
    getContacts()
      .then((data) => {
        setContacts(data);
        setLoadingContacts(false);
      })
      .catch(() => {
        setLoadingContacts(false);
      });
  }, [user, navigate]);

  useEffect(() => {
    if (!socket || !user) return;

    const handleReceiveMessage = (message) => {
      setMessagesByChat((prev) => {
        const existing = prev[message.chatId] || [];
        return {
          ...prev,
          [message.chatId]: [...existing, message],
        };
      });
    };

    const handleMessageDelivered = ({ messageId, chatId }) => {
      setMessagesByChat((prev) => {
        const messages = prev[chatId] || [];
        return {
          ...prev,
          [chatId]: messages.map((m) =>
            m.id === messageId ? { ...m, status: 'DELIVERED' } : m
          ),
        };
      });
    };

    const handleMessageRead = ({ messageId, chatId }) => {
      setMessagesByChat((prev) => {
        const messages = prev[chatId] || [];
        return {
          ...prev,
          [chatId]: messages.map((m) =>
            m.id === messageId ? { ...m, status: 'READ' } : m
          ),
        };
      });
    };

    const handleUserOnline = ({ userId }) => {
      setOnlineUsers((prev) =>
        prev.includes(userId) ? prev : [...prev, userId]
      );
    };

    const handleUserOffline = ({ userId }) => {
      setOnlineUsers((prev) => prev.filter((id) => id !== userId));
    };

    socket.on('receiveMessage', handleReceiveMessage);
    socket.on('messageDelivered', handleMessageDelivered);
    socket.on('messageRead', handleMessageRead);
    socket.on('userOnline', handleUserOnline);
    socket.on('userOffline', handleUserOffline);

    return () => {
      socket.off('receiveMessage', handleReceiveMessage);
      socket.off('messageDelivered', handleMessageDelivered);
      socket.off('messageRead', handleMessageRead);
      socket.off('userOnline', handleUserOnline);
      socket.off('userOffline', handleUserOffline);
    };
  }, [socket, user]);

  const ensureChat = async (contact) => {
    setLoadingMessages(true);
    try {
      const chat = await createOrGetChat(contact.id);
      setActiveContact(contact);
      setActiveChatId(chat.id);
      if (!messagesByChat[chat.id]) {
        const msgs = await getMessages(chat.id);
        setMessagesByChat((prev) => ({ ...prev, [chat.id]: msgs }));
      }
    } finally {
      setLoadingMessages(false);
    }
  };

  const handleSelectContact = (contact) => {
    ensureChat(contact);
  };

  const handleSendMessage = async (content) => {
    if (!activeChatId || !activeContact || !user) return;

    const tempMessage = {
      id: `temp-${Date.now()}`,
      chatId: activeChatId,
      senderId: user.id,
      receiverId: activeContact.id,
      content,
      status: 'SENT',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setMessagesByChat((prev) => {
      const existing = prev[activeChatId] || [];
      return { ...prev, [activeChatId]: [...existing, tempMessage] };
    });

    const sendViaSocket = () =>
      new Promise((resolve, reject) => {
        if (!socket) return reject(new Error('No socket'));
        socket.emit(
          'sendMessage',
          {
            chatId: activeChatId,
            receiverId: activeContact.id,
            content,
          },
          (res) => {
            if (res?.ok) resolve(res.message);
            else reject(new Error(res?.error || 'Failed to send'));
          }
        );
      });

    try {
      const saved =
        (await sendViaSocket().catch(() => null)) ||
        (await postMessageFallback({
          chatId: activeChatId,
          receiverId: activeContact.id,
          content,
        }));

      setMessagesByChat((prev) => {
        const existing = prev[activeChatId] || [];
        const filtered = existing.filter((m) => m.id !== tempMessage.id);
        return { ...prev, [activeChatId]: [...filtered, saved] };
      });
    } catch {
      setMessagesByChat((prev) => {
        const existing = prev[activeChatId] || [];
        const withError = existing.map((m) =>
          m.id === tempMessage.id ? { ...m, status: 'SENT' } : m
        );
        return { ...prev, [activeChatId]: withError };
      });
    }
  };

  const handleMessageRead = useCallback(
    (messageId) => {
      if (!socket || !messageId) return;
      socket.emit('messageRead', { messageId });
    },
    [socket]
  );

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const activeMessages = activeChatId ? messagesByChat[activeChatId] || [] : [];

  return (
    <div className="app-root">
      <div className="app-shell">
        <Sidebar
          contacts={contacts}
          activeChatUserId={activeContact?.id}
          onSelectContact={handleSelectContact}
          onlineUsers={onlineUsers}
          onLogout={handleLogout}
        />
        <ChatWindow
          activeContact={activeContact}
          messages={activeMessages}
          onSend={handleSendMessage}
          onMessageRead={handleMessageRead}
          currentUserId={user?.id}
        />
      </div>
    </div>
  );
}



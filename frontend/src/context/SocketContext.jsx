import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export function SocketProvider({ children }) {
  const { token, user } = useAuth();
  const [socket, setSocket] = useState(null);

  const socketUrl = useMemo(
    () => import.meta.env.VITE_SOCKET_URL || import.meta.env.VITE_API_BASE_URL,
    []
  );

  useEffect(() => {
    if (!token || !socketUrl) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      return;
    }

    const s = io(socketUrl, {
      auth: { token },
    });

    s.on('connect', () => {
      if (user?.id) {
        s.emit('join', user.id);
      }
    });

    setSocket(s);
    return () => {
      s.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, socketUrl, user?.id]);

  return (
    <SocketContext.Provider value={{ socket }}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket() {
  return useContext(SocketContext);
}





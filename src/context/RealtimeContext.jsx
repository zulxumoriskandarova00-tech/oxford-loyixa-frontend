import React, { createContext, useContext, useEffect, useState } from 'react';
import io from 'socket.io-client';
import { useAuth } from './AuthContext';

const RealtimeContext = createContext();
const SOCKET_URL = 'http://localhost:5000';

export const RealtimeProvider = ({ children }) => {
  const { user, token, logout, updateUser, refreshUser } = useAuth();
  const [socket, setSocket] = useState(null);
  const [liveNotifications, setLiveNotifications] = useState([]);
  const [systemSettings, setSystemSettings] = useState(null);
  const [blockAlert, setBlockAlert] = useState(null); // Warning object if blocked

  // Fetch initial notifications
  const fetchNotifications = async () => {
    if (!token) return;
    try {
      const response = await fetch(`${SOCKET_URL}/api/notifications`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setLiveNotifications(data);
      }
    } catch (e) {
      console.error('Failed to load notifications:', e);
    }
  };

  // Fetch settings
  const fetchSettings = async () => {
    if (!token) return;
    try {
      const response = await fetch(`${SOCKET_URL}/api/admin/settings`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setSystemSettings(data);
      }
    } catch (e) {
      console.error('Failed to load settings:', e);
    }
  };

  useEffect(() => {
    if (token && user) {
      fetchNotifications();
      fetchSettings();

      // Establish Socket Connection
      const newSocket = io(SOCKET_URL, {
        transports: ['websocket'],
        upgrade: false
      });

      newSocket.on('connect', () => {
        console.log('Connected to socket server');
        newSocket.emit('join', { username: user.username, role: user.role });
      });

      // Realtime listener: block account
      newSocket.on('account-blocked', (data) => {
        console.log('Account was blocked by admin:', data);
        updateUser({ status: 'blocked', blockExpiresAt: data.blockExpiresAt });
        setBlockAlert(data);
      });

      // Realtime listener: unblock account
      newSocket.on('account-unblocked', () => {
        console.log('Account was unblocked by admin');
        updateUser({ status: 'active', blockExpiresAt: null });
        setBlockAlert(null);
      });

      // Realtime listener: account deleted
      newSocket.on('account-deleted', () => {
        alert('Your account has been deleted by the administrator.');
        logout();
      });

      // Realtime listener: profile updated by admin
      newSocket.on('profile-updated', (data) => {
        console.log('Profile updated from server:', data);
        updateUser(data);
      });

      // Realtime listener: rewards reset by admin
      newSocket.on('rewards-reset', () => {
        console.log('Rewards reset by admin');
        updateUser({ balance: 0, earnedMoney: 0, completedTests: 0, booksRead: 0 });
        alert('All rewards and progress have been reset by the administrator.');
      });

      // Realtime listener: book added
      newSocket.on('book-added', (book) => {
        console.log('New book added:', book);
        // We trigger notifications update
        fetchNotifications();
      });

      // Realtime listener: settings updated
      newSocket.on('settings-updated', (settings) => {
        console.log('Settings updated:', settings);
        setSystemSettings(settings);
      });

      // Realtime listener: notification received
      newSocket.on('notification-received', (notif) => {
        console.log('Notification received:', notif);
        setLiveNotifications((prev) => [notif, ...prev]);
        
        // Show lightweight browser alert if active
        if (Notification.permission === "granted") {
          new Notification("English Learning Platform", { body: notif.message });
        }
      });

      setSocket(newSocket);

      return () => {
        newSocket.disconnect();
      };
    } else {
      setSocket(null);
      setLiveNotifications([]);
    }
  }, [token, user]);

  // Mark all notifications as read helper
  const markAllAsRead = async () => {
    if (!token) return;
    try {
      // Loop and mark as read
      const unread = liveNotifications.filter(n => !n.read);
      for (const n of unread) {
        await fetch(`${SOCKET_URL}/api/notifications/read`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ notificationId: n._id })
        });
      }
      setLiveNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <RealtimeContext.Provider value={{ socket, liveNotifications, systemSettings, blockAlert, markAllAsRead, refreshNotifications: fetchNotifications }}>
      {children}
    </RealtimeContext.Provider>
  );
};

export const useRealtime = () => {
  const context = useContext(RealtimeContext);
  if (!context) {
    throw new Error('useRealtime must be used within a RealtimeProvider');
  }
  return context;
};

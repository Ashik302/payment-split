// context/homeContext.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import Storage from '@/utils/storage';
import { Alert, Platform } from 'react-native';
import axios from 'axios';

interface User {
  id?: number;
  name?: string;
  email: string;
  password: string;
  phone?: string;
}

interface HomeContextType {
  user: User | undefined;
  showCreateGroupModal: boolean;
  setShowCreateGroupModal: (value: boolean) => void;
  showInviteModal: boolean;
  setShowInviteModal: (value: boolean) => void;
  inviteEmail: string;
  setInviteEmail: (value: string) => void;
  inviteFriend: () => Promise<void>;
  fetchUser: () => void;
}

const HomeContext = createContext<HomeContextType | undefined>(undefined);

export const HomeProvider = ({ children }: { children: React.ReactNode }) => {

const BASE_URL =
  Platform.OS === 'web'
    ? process.env.EXPO_PUBLIC_WEB_API_URL
    : process.env.EXPO_PUBLIC_MOBILE_API_URL;

  const [user, setUser] = useState<User>();
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');

  const fetchUser = async () => {
    const storedUser = await Storage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  };

  const inviteFriend = async () => {
    if (!inviteEmail.trim()) {
      Alert.alert('Validation', 'Email is required');
      return;
    }

    try {
      const response = await axios.post(`${BASE_URL}/user/invite`, {
        to: inviteEmail,
        from: user?.email,
      });

      if (response.status === 200) {
        Alert.alert('Invitation Sent', `Invite sent to ${inviteEmail}`);
        setInviteEmail('');
        setShowInviteModal(false);
      } else {
        Alert.alert('Error', response.data?.message || 'Failed to send invite');
      }
    } catch (error) {
      console.error('Error sending invite:', error);
      Alert.alert('Network Error', 'Please try again later');
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  return (
    <HomeContext.Provider
      value={{
        user,
        showCreateGroupModal,
        setShowCreateGroupModal,
        showInviteModal,
        setShowInviteModal,
        inviteEmail,
        setInviteEmail,
        inviteFriend,
        fetchUser,
      }}
    >
      {children}
    </HomeContext.Provider>
  );
};

export const useHome = () => {
  const context = useContext(HomeContext);
  if (!context) throw new Error('useHome must be used within a HomeProvider');
  return context;
};

import React, { createContext, useContext, useState } from 'react';
import { Alert, Platform } from 'react-native';
import axios from 'axios';

interface Member {
  email: string;
  name?: string;
  id?: number;
}

interface MemberContextType {
  members: Member[];
  emailInput: string;
  notFoundMessage: string;
  setEmailInput: (value: string) => void;
  setNotFoundMessage: (value: string) => void;
  addMemberByEmail: () => Promise<void>;
  removeMember: (email: string) => void;
  clearMembers: () => void;
}

const MemberContext = createContext<MemberContextType | undefined>(undefined);

export const MemberProvider = ({ children }: { children: React.ReactNode }) => {
  const [members, setMembers] = useState<Member[]>([]);
  const [emailInput, setEmailInput] = useState('');
  const [notFoundMessage, setNotFoundMessage] = useState('');

  const BASE_URL =
    Platform.OS === 'web'
      ? process.env.EXPO_PUBLIC_WEB_API_URL
      : process.env.EXPO_PUBLIC_MOBILE_API_URL;

  const checkUserExists = async (email: string) => {
    try {
      const res = await axios.post(`${BASE_URL}/api/user/check`, { email });

      if (!res.data.exists) {
        setNotFoundMessage(
          'We have sent the invitation. If the user signs up, they’ll be added to the group.'
        );
        return null;
      }

      return res.data;
    } catch (err) {
      console.log('Check user error', err);
      setNotFoundMessage('Error checking user. Try again.');
      return null;
    }
  };

  const addMemberByEmail = async () => {
    setNotFoundMessage('');
    const trimmedEmail = emailInput.trim();
    if (!trimmedEmail) return;

    const alreadyAdded = members.find((m) => m.email === trimmedEmail);
    if (alreadyAdded) {
      Alert.alert('Duplicate', 'This email is already added.');
      return;
    }

    const user = await checkUserExists(trimmedEmail);
    if (!user) return;

    setMembers((prev) => [...prev, user]);
    setEmailInput('');
    setNotFoundMessage('');
  };

  const removeMember = (email: string) => {
    setMembers((prev) => prev.filter((m) => m.email !== email));
  };

  const clearMembers = () => {
    setMembers([]);
    setEmailInput('');
    setNotFoundMessage('');
  };

  return (
    <MemberContext.Provider
      value={{
        members,
        emailInput,
        notFoundMessage,
        setEmailInput,
        setNotFoundMessage,
        addMemberByEmail,
        removeMember,
        clearMembers,
      }}
    >
      {children}
    </MemberContext.Provider>
  );
};

export const useMember = () => {
  const context = useContext(MemberContext);
  if (!context) throw new Error('useMember must be used within a MemberProvider');
  return context;
};

import React, { createContext, useContext, useState } from 'react';
import axios from 'axios';
import { Alert, Platform } from 'react-native';

interface Expense {
  id?: number;
  title: string;
  amount: number;
  payerId: number;
  splits?: Array<{
    user: string;
    amount: number;
  }>;
}

interface Member {
  email: string;
  id?: number;
  name?: string;
}

interface Group {
  id: string;
  _id?: string;
  name: string;
  description: string;
  creatorId: number;
  expenses?: Expense[];
  user?: Member[];
  totalExpense?: number;
  totalMembers?: number;
}

interface GroupContextType {
  groups: Group[];
  loading: boolean;
  userCount: number;
  totalAmount: number;
  
  // Core CRUD operations
  fetchGroups: (userId: number) => Promise<void>;
  addGroup: (name: string, description: string, creatorId: number) => Promise<void>;
  deleteGroup: (groupId: string) => Promise<void>;
  
  // Expense operations
  addExpense: (groupId: string, title: string, amount: number, payerId: number) => Promise<void>;
  
  // Member operations
  addMembers: (groupId: string, emails: string[]) => Promise<void>;
  
  // Clear check operation
  clearCheck: (groupId: string) => Promise<any>;
}

const GroupContext = createContext<GroupContextType | undefined>(undefined);

const BASE_URL =
  Platform.OS === 'web'
    ? process.env.EXPO_PUBLIC_WEB_API_URL
    : process.env.EXPO_PUBLIC_MOBILE_API_URL;

export const GroupProvider = ({ children }: { children: React.ReactNode }) => {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(false);
  const [userCount, setUserCount] = useState(0);
  const [totalAmount, setTotalAmount] = useState(0);

  const calculateTotals = (groupsData: Group[]) => {
    const totalUsers = groupsData.reduce((acc, g) => acc + (g.totalMembers || 0), 0);
    const totalExp = groupsData.reduce((acc, g) => acc + (g.totalExpense || 0), 0);
    setUserCount(totalUsers);
    setTotalAmount(totalExp);
  };

  const fetchGroups = async (userId: number) => {
    if (!userId) {
      console.warn('No user ID provided');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.get(`${BASE_URL}/api/group/${userId}`);
      const enrichedGroups = res.data.map((group: Group) => {
        const totalExpense = group.expenses?.reduce((sum, e) => sum + (e.amount || 0), 0) || 0;
        const totalMembers = group.user?.length || 0;
        return {
          ...group,
          totalExpense,
          totalMembers,
        };
      });
      
      setGroups(enrichedGroups);
      calculateTotals(enrichedGroups);
    } catch (error: any) {
      console.error('Error fetching groups:', error);
      const errorMessage = error.response?.data?.message || 'Failed to fetch groups';
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const addGroup = async (name: string, description: string, creatorId: number) => {
    if (!name.trim() || !description.trim() || !creatorId) {
      Alert.alert('Error', 'Please provide all required fields');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post(`${BASE_URL}/api/group/new`, {
        name: name.trim(),
        description: description.trim(),
        creatorId,
      });
      
      const newGroup = {
        ...response.data,
        totalExpense: 0,
        totalMembers: 1, // Creator is automatically a member
      };
      
      const updatedGroups = [...groups, newGroup];
      setGroups(updatedGroups);
      calculateTotals(updatedGroups);
      Alert.alert('Success', `Group "${name}" created successfully!`);
    } catch (error: any) {
      console.error('Error creating group:', error);
      const errorMessage = error.response?.data?.message || 'Failed to create group';
      Alert.alert('Error', errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const deleteGroup = async (groupId: string) => {
    if (!groupId) {
      Alert.alert('Error', 'Invalid group ID');
      return;
    }

    try {
      setLoading(true);
      await axios.delete(`${BASE_URL}/api/group/${groupId}`);
      
      const updatedGroups = groups.filter((g) => g.id !== groupId && g._id !== groupId);
      setGroups(updatedGroups);
      calculateTotals(updatedGroups);
      Alert.alert('Success', 'Group deleted successfully');
    } catch (error: any) {
      console.error('Error deleting group:', error);
      const errorMessage = error.response?.data?.message || 'Failed to delete group';
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const addExpense = async (
    groupId: string,
    title: string,
    amount: number,
    payerId: number
  ) => {
    if (!groupId || !title.trim() || !amount || !payerId) {
      Alert.alert('Error', 'Please provide all required fields');
      return;
    }

    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    try {
      setLoading(true);
      await axios.post(`${BASE_URL}/api/expense/new`, {
        groupId,
        title: title.trim(),
        amount: parseFloat(amount.toString()),
        payerId: parseInt(payerId.toString()),
      });
      
      Alert.alert('Success', 'Expense added successfully!');
      // Refresh groups to get updated data
      await fetchGroups(payerId);
    } catch (error: any) {
      console.error('Error adding expense:', error);
      const errorMessage = error.response?.data?.message || 'Failed to add expense';
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const addMembers = async (groupId: string, emails: string[]) => {
    if (!groupId || !emails || emails.length === 0) {
      Alert.alert('Error', 'Please provide group ID and valid emails');
      return;
    }

    // Validate emails
    const validEmails = emails.filter(email => 
      email && email.trim() && email.includes('@')
    );

    if (validEmails.length === 0) {
      Alert.alert('Error', 'No valid emails provided');
      return;
    }

    try {
      setLoading(true);
      await axios.post(`${BASE_URL}/api/group/user`, {
        groupId,
        emails: validEmails,
      });
      
      Alert.alert('Success', 'Members added successfully!');
      // Refresh groups to get updated member count
      const currentGroup = groups.find(g => g.id === groupId || g._id === groupId);
      if (currentGroup && currentGroup.creatorId) {
        await fetchGroups(currentGroup.creatorId);
      }
    } catch (error: any) {
      console.error('Error adding members:', error);
      const errorMessage = error.response?.data?.message || 'Failed to add members';
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const clearCheck = async (groupId: string) => {
    if (!groupId) {
      Alert.alert('Error', 'Invalid group ID');
      return null;
    }

    try {
      setLoading(true);
      const response = await axios.post(`${BASE_URL}/api/group/clearCheck`, {
        groupId,
      });
      return response.data;
    } catch (error: any) {
      console.error('Error with clear check:', error);
      const errorMessage = error.response?.data?.message || 'Failed to calculate clear check';
      Alert.alert('Error', errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  return (
    <GroupContext.Provider
      value={{
        groups,
        loading,
        userCount,
        totalAmount,
        fetchGroups,
        addGroup,
        deleteGroup,
        addExpense,
        addMembers,
        clearCheck,
      }}
    >
      {children}
    </GroupContext.Provider>
  );
};

export const useGroup = () => {
  const context = useContext(GroupContext);
  if (!context) {
    throw new Error('useGroup must be used within a GroupProvider');
  }
  return context;
};
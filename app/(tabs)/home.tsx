import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Animated,
  Modal,
  TextInput,
  Alert,
  Dimensions,
  Platform
} from 'react-native';
import { useRouter, Redirect } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import Storage from '../../utils/storage';
import AddGroup from '@/components/AddGroup';
import ShowGroups from '@/components/ShowGroup';
import axios from 'axios';

const { width } = Dimensions.get('window');
const isDesktop = width >= 768;

interface User {
  id?: Number;
  name?: string;
  email: string;
  password: string;
  phone?: string;
}

export default function Home() {
  const router = useRouter();

  const [user, setUser] = useState<User>();
  const [inviteEmail, setInviteEmail] = useState('');
  const [showCreateGroupModal, setShowCreateGroupModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);

  
      const BASE_URL: string | undefined =
          Platform.OS === 'web'
              ? process.env.EXPO_PUBLIC_WEB_API_URL
              : process.env.EXPO_PUBLIC_MOBILE_API_URL;

  const animations = [
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
    useRef(new Animated.Value(0)).current,
  ];

  
  const buttons = [
    {
      title: 'Create Group',
      gradient: ['#4c669f', '#3b5998', '#192f6a'],
      onPress: () => setShowCreateGroupModal(true),
    },
    {
      title: 'Invite Friends',
      gradient: ['#ff5f6d', '#ffc371'],
      onPress: () => setShowInviteModal(true),
    },
    {
      title: 'View Expenses',
      gradient: ['#11998e', '#38ef7d'],
      onPress: () => alert('Feature View expenses clicked!'),
    },
  ];

  useEffect(() => {
    const fetchUser = async () => {
      const storedUser = await Storage.getItem('user');
      console.log()
      if (!storedUser) {
        router.push('/signin/new');
      } else {
        console.log('this is the user', storedUser)
        setUser(JSON.parse(storedUser));
      }
    };

    fetchUser();

    buttons.forEach((_, index) => {
      Animated.timing(animations[index], {
        toValue: 1,
        duration: 700,
        delay: index * 300,
        useNativeDriver: true,
      }).start();
    });
  }, []);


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
        console.log(response)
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
  if (!user) return null;

  return (
    <View style={styles.outerContainer}>
      {/* Left fixed profile section */}
      <View style={styles.leftPane}>
        <Text style={styles.profileTitle}>Profile</Text>
        <Text style={styles.profileName}>Welcome, {user?.name || 'User'} 👋</Text>
      </View>

      {/* Middle groups section */}
      <View style={styles.middlePane}>
        <Text style={styles.mainTitle}>Groups</Text>
        <Text style={styles.subtitle}>What would you like to do today?</Text>

        {isDesktop ? (
          <ScrollView contentContainerStyle={styles.groupContainer}>
            <ShowGroups id={user?.id} />
          </ScrollView>
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.mobileGroupScroll}
          >
            <View style={{ width: '100%' }}>
              <ShowGroups id={user?.id} />
            </View>
          </ScrollView>
        )}
      </View>

      {/* Right fixed buttons section */}
      <View style={styles.rightPane}>
        <ScrollView
          horizontal={!isDesktop}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={isDesktop ? styles.rightButtonsContainer : styles.mobileButtonsScroll}
        >
          {buttons.map((btn, index) => {
            const opacity = animations[index];
            const translateY = opacity.interpolate({
              inputRange: [0, 1],
              outputRange: [20, 0],
            });
            return (
              <Animated.View
                key={btn.title}
                style={{
                  opacity,
                  transform: [{ translateY }],
                  marginHorizontal: isDesktop ? 0 : 8,
                }}
              >
                <TouchableOpacity onPress={btn.onPress}>
                  <LinearGradient
                    colors={btn.gradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[styles.button, isDesktop ? {} : { width: 140 }]}
                  >
                    <Text style={styles.buttonText}>{btn.title}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
            );
          })}
        </ScrollView>
      </View>

      {/* Create Group Modal */}
      <Modal visible={showCreateGroupModal} transparent animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <AddGroup id={user?.id} setShowGroup={setShowCreateGroupModal}/> 
          </View>
        </View>
      </Modal>

      {/* Invite Friends Modal */}
      <Modal visible={showInviteModal} transparent animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Invite Friend</Text>
            <TextInput
              placeholder="Friend's Email"
              style={styles.input}
              value={inviteEmail}
              onChangeText={setInviteEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TouchableOpacity style={styles.createButton} onPress={inviteFriend}>
              <Text style={styles.createButtonText}>Send Invite</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowInviteModal(false)}>
              <Text style={styles.closeButton}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    flexDirection: isDesktop ? 'row' : 'column',
    backgroundColor: '#eaf2fb',
    paddingVertical: 20,
    paddingHorizontal: 10,
  },
  leftPane: {
    width: isDesktop ? '20%' : '100%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileTitle: {
    fontWeight: '700',
    fontSize: 18,
    color: '#1f3b66',
    marginBottom: 8,
  },
  profileName: {
    fontSize: 16,
    color: '#3a5068',
  },
  middlePane: {
    flex: 1,
    backgroundColor: '#f0f5fb',
    marginHorizontal: isDesktop ? 15 : 0,
    borderRadius: 12,
    padding: 20,
    minHeight: 400,
  },
  mainTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1f3b66',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#5c6b82',
    marginBottom: 20,
    textAlign: 'center',
  },
  groupContainer: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  groupContent: {
    alignItems: 'center',
  },
  mobileGroupScroll: {
    paddingHorizontal: 20,
  },
  rightPane: {
    width: isDesktop ? '20%' : '100%',
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
    position: 'relative',
    justifyContent: 'center',
  },
  rightButtonsContainer: {
    justifyContent: 'space-around',
  },
  mobileButtonsScroll: {
    paddingHorizontal: 10,
    alignItems: 'center',
  },
  button: {
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 5,
    marginVertical: 6,
    width: 180,
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 10,
    elevation: 6,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
    color: '#1f3b66',
  },
  input: {
    width: '100%',
    borderColor: '#cfd8e3',
    backgroundColor: '#f5f8ff',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    marginBottom: 14,
    color: '#333',
  },
  createButton: {
    backgroundColor: '#007bff',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 24,
    marginTop: 10,
    width: '100%',
    alignItems: 'center',
  },
  createButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  closeButton: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '600',
    color: '#007bff',
  },
});

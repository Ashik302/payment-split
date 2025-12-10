
import { useEffect } from 'react';
import { router } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import Storage from '@/utils/storage'; // Adjust path if different

export default function Index() {
  useEffect(() => {
    const checkLogin = async () => {
      const token = await Storage.getItem('user');
      if (token) {
        router.replace('/(tabs)/home'); // Go to home if logged in
      } else {
        router.replace('/signin/new'); // Go to sign-in if not
      }
    };

    checkLogin();
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" />
    </View>
  );
}

import React, { useState } from 'react';
import {
  View,
  TextInput,
  Button,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useGroup } from '@/context/componentContext/groupContext';

interface AddGroupProps {
  id: number | undefined ;
  setShowGroup: (visible: boolean) => void;
}

const AddGroup: React.FC<AddGroupProps> = ({ id, setShowGroup }) => {
  const [groupName, setGroupName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const { addGroup } = useGroup();

  const handleAddGroup = async () => {
    if (!groupName.trim() || !description.trim()) {
      Alert.alert('Validation', 'Please fill out both fields.');
      return;
    }

    setLoading(true);
    try {
      await addGroup(groupName, description, Number(id));
      setGroupName('');
      setDescription('');
      setShowGroup(false);
    } catch (error) {
      // Already handled in context
    } finally {
      setLoading(false);
    }
  };

  return (
    <View>
      <TextInput
        placeholder="Group Name"
        value={groupName}
        onChangeText={setGroupName}
      />
      <TextInput
        placeholder="Description"
        value={description}
        onChangeText={setDescription}
      />
      {loading ? (
        <ActivityIndicator size="small" />
      ) : (
        <Button title="Add Group" onPress={handleAddGroup} />
      )}
      <Button title="Cancel" onPress={() => setShowGroup(false)} />
    </View>
  );
};

export default AddGroup;

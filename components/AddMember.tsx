import React from 'react';
import {
    Modal,
    View,
    Text,
    TextInput,
    Button,
    FlatList,
    TouchableOpacity,
    Alert,
    StyleSheet,
} from 'react-native';
import { useMember } from '@/context/componentContext/memberContext';

interface Member {
    email: string;
    name?: string;
    id?: number;
}

interface AddMemberModalProps {
    memberModalVisible: boolean;
    setMemberModalVisible: (visible: boolean) => void;
    onSubmitMembers: (members: Member[]) => void;
}

const AddMemberModal: React.FC<AddMemberModalProps> = ({
    memberModalVisible,
    setMemberModalVisible,
    onSubmitMembers,
}) => {
    const {
        members,
        emailInput,
        notFoundMessage,
        setEmailInput,
        addMemberByEmail,
        removeMember,
        clearMembers,
    } = useMember();

    const handleSubmit = () => {
        if (members.length === 0) {
            Alert.alert('Error', 'Please enter at least one valid email');
            return;
        }
        onSubmitMembers(members);
        clearMembers();
        setMemberModalVisible(false);
    };

    return (
        <Modal visible={memberModalVisible} transparent animationType="fade">
            <View style={styles.modalOverlay}>
                <View style={styles.modalContainer}>
                    <Text style={styles.modalTitle}>Add Members</Text>

                    <TextInput
                        placeholder="Enter email"
                        value={emailInput}
                        onChangeText={setEmailInput}
                        style={styles.input}
                        autoCapitalize="none"
                        keyboardType="email-address"
                    />

                    {!!notFoundMessage && <Text style={styles.errorText}>{notFoundMessage}</Text>}

                    <Button title="Add" onPress={addMemberByEmail} />

                    <FlatList
                        data={members}
                        keyExtractor={(item) => item.email}
                        renderItem={({ item }) => (
                            <View style={styles.memberRow}>
                                <Text style={styles.memberEmail}>{item.email}</Text>
                                <TouchableOpacity onPress={() => removeMember(item.email)}>
                                    <Text style={styles.deleteText}>Remove</Text>
                                </TouchableOpacity>
                            </View>
                        )}
                        style={{ marginVertical: 10 }}
                    />

                    <View style={styles.modalButtonRow}>
                        <Button title="Submit" onPress={handleSubmit} />
                        <Button title="Cancel" onPress={() => setMemberModalVisible(false)} />
                    </View>
                </View>
            </View>
        </Modal>
    );
};



const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContainer: {
        backgroundColor: 'white',
        padding: 20,
        borderRadius: 10,
        width: '90%',
        maxHeight: '80%',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        padding: 10,
        marginBottom: 5,
        borderRadius: 5,
    },
    errorText: {
        color: 'red',
        marginBottom: 10,
    },
    memberRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 5,
        borderBottomWidth: 1,
        borderColor: '#eee',
    },
    memberEmail: {
        fontSize: 16,
    },
    deleteText: {
        color: 'red',
    },
    modalButtonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
    },
});

export default AddMemberModal;

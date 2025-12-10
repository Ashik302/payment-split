// AddExpenseModal.js
import React from 'react';
import { Modal, View, Text, TextInput, Button, StyleSheet } from 'react-native';
import Storage from '@/utils/storage';

const AddExpenseModal = ({
  visible,
  onClose,
  onSubmit,
  expenseTitle,
  setExpenseTitle,
  expenseAmount,
  setExpenseAmount,
}) => {

  return (
    <Modal transparent={true} visible={visible} animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>Add Expense</Text>
          <TextInput
            placeholder="Title"
            value={expenseTitle}
            onChangeText={setExpenseTitle}
            style={styles.input}
          />
          <TextInput
            placeholder="Amount"
            value={expenseAmount}
            onChangeText={setExpenseAmount}
            keyboardType="numeric"
            style={styles.input}
          />
          <View style={styles.modalButtonRow}>
            <Button title="Cancel" onPress={onClose} />
            <Button title="Submit" onPress={onSubmit} />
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
    paddingHorizontal: 20,
  },
  modalContainer: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 20,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 15,
    textAlign: 'center',
  },
  input: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    marginBottom: 12,
  },
  modalButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});

export default AddExpenseModal;

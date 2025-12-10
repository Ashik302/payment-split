import React, { useEffect, useState } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    ActivityIndicator,
    Alert,
    StyleSheet,
    Modal,
    ScrollView,
    Dimensions,
    Platform
} from 'react-native';
import axios from 'axios';
import Icon from 'react-native-vector-icons/FontAwesome';
import AddMemberModal from './AddMember';
import AddExpenseModal from './AddExpenseModel';
import { FontAwesome, MaterialIcons, Feather } from '@expo/vector-icons'; // Or use your icon library
import ClearCheck from './ClearCheck';


const { width } = Dimensions.get('window');
const isWeb = width > 768;

const BASE_URL =
    Platform.OS === 'web'
        ? process.env.EXPO_PUBLIC_WEB_API_URL
        : process.env.EXPO_PUBLIC_MOBILE_API_URL;

const ShowGroups = ({ id }) => {
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(false);
    const [userCount, setUserCount] = useState(0);
    const [totalAmount, setTotalAmount] = useState(0);
    const [selectedGroupId, setSelectedGroupId] = useState(null);

    const [expenseModalVisible, setExpenseModalVisible] = useState(false);
    const [memberModalVisible, setMemberModalVisible] = useState(false);
    const [detailsModalVisible, setDetailsModalVisible] = useState(false);
    const [splitModalVisible, setSplitModalVisible] = useState(false);

    const [expenseTitle, setExpenseTitle] = useState('');
    const [expenseAmount, setExpenseAmount] = useState('');
    const [selectedGroup, setSelectedGroup] = useState(null);
    const [selectedExpense, setSelectedExpense] = useState(null);
    const [clearCheckModalVisible, setClearCheckModalVisible] = useState(false);
    const [clearCheckData, setClearCheckData] = useState(null);
    const fetchGroups = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${BASE_URL}/api/group/${id}`);
            const enrichedGroups = res.data.map((group) => {
                const totalExpense = group.expenses?.reduce((sum, e) => sum + e.amount, 0) || 0;
                const totalMembers = group.user?.length || 0; // Updated to use 'user' instead of 'groupUsers'
                return {
                    ...group,
                    totalExpense,
                    totalMembers,
                };
            });
            console.log(enrichedGroups);
            setGroups(enrichedGroups);
            setUserCount(enrichedGroups.reduce((acc, g) => acc + g.totalMembers, 0));
            setTotalAmount(enrichedGroups.reduce((acc, g) => acc + g.totalExpense, 0));
        } catch (error) {
            console.error('Error fetching groups:', error);
            Alert.alert('Error', 'Failed to load groups');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            fetchGroups();
        }
    }, [id]);

    const handleAddExpense = (groupId) => {
        setSelectedGroupId(groupId);
        setExpenseModalVisible(true);
    };

    const handleAddMember = (groupId) => {
        setSelectedGroupId(groupId);
        console.log("this is the group id ", selectedGroupId)
        console.log("this is the group id ", groupId)
        setMemberModalVisible(true);
    };

    const handleViewDetails = (group) => {
        setSelectedGroup(group);
        setDetailsModalVisible(true);
    };

    const handleExpenseClick = (expense) => {
        setSelectedExpense(expense);
        setSplitModalVisible(true);
    };

    const submitExpense = async () => {
        if (!expenseTitle || !expenseAmount || !id) {
            Alert.alert('Error', 'Please fill all expense fields');
            return;
        }
        try {
            await axios.post(`${BASE_URL}/api/expense/new`, {
                title: expenseTitle,
                amount: parseFloat(expenseAmount),
                payerId: parseInt(id),
                groupId: selectedGroupId,
            });
            Alert.alert('Success', 'Expense added successfully');
            setExpenseModalVisible(false);
            setExpenseTitle('');
            setExpenseAmount('');
            await fetchGroups();
        } catch (error) {
            console.error('Error adding expense:', error);
            Alert.alert('Error', 'Failed to add expense');
        }
    };

    const handleSubmitMembers = async (members) => {
        const emails = members.map((m) => m.email.trim()).filter(Boolean);
        if (emails.length === 0) {
            Alert.alert('Error', 'No valid emails to submit');
            return;
        }
        try {
            await axios.post(`${BASE_URL}/api/group/user`, {
                emails,
                groupId: selectedGroupId,
            });
            Alert.alert('Success', 'Members added successfully');
            setMemberModalVisible(false);
            await fetchGroups();
        } catch (error) {
            console.error('Failed to add members:', error);
            Alert.alert('Error', 'Failed to add members');
        }
    };
const deleteGroup = async (group) => {
    const groupId = group.id;
    const hasExpenses = group.expenses && group.expenses.length > 0;

    const message = hasExpenses
        ? 'This group has expenses. Are you sure you want to delete it?'
        : 'Are you sure you want to delete this group?';

    const confirm = window.confirm(message);

    if (!confirm) return;

    try {
        const response = await axios.delete(`${BASE_URL}/api/group/${groupId}`);
        console.log('Group deleted:', response.data);
        await fetchGroups(); // Refresh group list
    } catch (error) {
        console.error('Error deleting group:', error);
        alert('Failed to delete group');
    }
};


    const handleClearCheck = async (group) => {
        setLoading(true);
        try {
            const response = await axios.post(`${BASE_URL}/api/group/clearCheck`, {
                groupId: group.id
            });

            // Set the clear check data and show modal
            setClearCheckData(response.data);
            setClearCheckModalVisible(true);

        } catch (error) {
            console.error('Error fetching clear check data:', error);
            Alert.alert('Error', 'Failed to calculate group balance');
        } finally {
            setLoading(false);
        }
    };


    const renderExpenseItem = ({ item }) => (
        <TouchableOpacity
            style={styles.expenseItem}
            onPress={() => handleExpenseClick(item)}
        >
            <View style={styles.expenseHeader}>
                <Text style={styles.expenseTitle}>{item.title}</Text>
                <Text style={styles.expenseAmount}>Rs. {item.amount.toFixed(2)}</Text>
            </View>
            <Text style={styles.expenseSubtext}>Tap to view split details</Text>
        </TouchableOpacity>
    );

    const renderSplitItem = ({ item }) => (
        <View style={styles.splitItem}>
            <View style={styles.splitUser}>
                <Icon name="user" size={16} color="#666" />
                <Text style={styles.splitUserName}>{item.user}</Text>
            </View>
            <Text style={styles.splitAmount}>Rs. {item.amount.toFixed(2)}</Text>
        </View>
    );

    const renderGroupItem = ({ item }) => (
        <View style={[styles.card, isWeb && styles.cardWeb]}>
            <View style={styles.headerRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
                    <Text style={styles.groupName}>{item.name}</Text>

                    <TouchableOpacity onPress={() => handleClearCheck(item)} style={styles.clearButton}>
                        <Text style={styles.clearButtonText}>Clear Check</Text>
                    </TouchableOpacity>
                </View>

                {item.creatorId === parseInt(id) && (
                    <TouchableOpacity onPress={() => deleteGroup(item)} style={styles.deleteIcon}>
                        <Icon name="trash" size={20} color="#dc3545" />
                    </TouchableOpacity>
                )}
            </View>

            <Text style={styles.groupDescription}>{item.description}</Text>

            <View style={styles.infoRow}>
                <View style={styles.metaItem}>
                    <Icon name="users" size={16} color="#333" />
                    <Text style={styles.metaText}> {item.totalMembers} members</Text>
                </View>
                <View style={styles.metaItem}>
                    <Icon name="money" size={16} color="#333" />
                    <Text style={styles.metaText}> Rs. {item.totalExpense.toFixed(2)}</Text>
                </View>
                <View style={styles.metaItem}>
                    <Icon name="list" size={16} color="#333" />
                    <Text style={styles.metaText}> {item.expenses?.length || 0} expenses</Text>
                </View>
            </View>

            <View style={styles.iconRow}>
                <TouchableOpacity onPress={() => handleAddMember(item.id)} style={styles.iconButton}>
                    <FontAwesome name="user-plus" size={18} color="#007bff" />
                    <Text style={styles.iconLabel}>Member</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => handleAddExpense(item.id)} style={styles.iconButton}>
                    <MaterialIcons name="attach-money" size={20} color="#28a745" />
                    <Text style={styles.iconLabel}>Expense</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => handleViewDetails(item)} style={styles.iconButton}>
                    <Feather name="info" size={18} color="#6c757d" />
                    <Text style={styles.iconLabel}>Details</Text>
                </TouchableOpacity>
            </View>

        </View>
    );

    return (
        <View style={[styles.container, isWeb && styles.containerWeb]}>
            <Text style={styles.title}>Your Groups</Text>

            <View style={styles.totalsRow}>
                <Text style={styles.totalText}>Total Users: {userCount}</Text>
                <Text style={styles.totalText}>Total Amount: Rs. {totalAmount.toFixed(2)}</Text>
            </View>

            {loading ? (
                <ActivityIndicator size="large" color="#007bff" />
            ) : (
                <FlatList
                    data={groups}
                    keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
                    renderItem={renderGroupItem}
                    ListEmptyComponent={<Text style={styles.emptyText}>No groups found.</Text>}
                    contentContainerStyle={styles.list}
                    numColumns={isWeb ? 2 : 1}
                    key={isWeb ? 'web' : 'mobile'}
                />
            )}

            {/* Group Details Modal */}
            <Modal
                visible={detailsModalVisible}
                animationType="slide"
                presentationStyle="pageSheet"
                onRequestClose={() => setDetailsModalVisible(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>
                            {selectedGroup?.name} - Expenses
                        </Text>
                        <TouchableOpacity
                            onPress={() => setDetailsModalVisible(false)}
                            style={styles.closeButton}
                        >
                            <Icon name="times" size={24} color="#666" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.modalContent}>
                        <Text style={styles.modalSubtitle}>
                            Total: Rs. {selectedGroup?.totalExpense?.toFixed(2) || '0.00'}
                        </Text>

                        {selectedGroup?.expenses?.length > 0 ? (
                            <FlatList
                                data={selectedGroup.expenses}
                                keyExtractor={(item, index) => index.toString()}
                                renderItem={renderExpenseItem}
                                showsVerticalScrollIndicator={false}
                            />
                        ) : (
                            <Text style={styles.noExpensesText}>No expenses found</Text>
                        )}
                    </View>
                </View>
            </Modal>

            {/* Expense Split Modal */}
            <Modal
                visible={splitModalVisible}
                animationType="fade"
                transparent={true}
                onRequestClose={() => setSplitModalVisible(false)}
            >
                <View style={styles.splitModalOverlay}>
                    <View style={styles.splitModalContainer}>
                        <View style={styles.splitModalHeader}>
                            <Text style={styles.splitModalTitle}>
                                {selectedExpense?.title} - Split Details
                            </Text>
                            <TouchableOpacity
                                onPress={() => setSplitModalVisible(false)}
                                style={styles.closeButton}
                            >
                                <Icon name="times" size={20} color="#666" />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.splitModalContent}>
                            <Text style={styles.splitTotalAmount}>
                                Total Amount: Rs. {selectedExpense?.amount?.toFixed(2) || '0.00'}
                            </Text>

                            {selectedExpense?.splits?.length > 0 ? (
                                <FlatList
                                    data={selectedExpense.splits}
                                    keyExtractor={(item, index) => index.toString()}
                                    renderItem={renderSplitItem}
                                    showsVerticalScrollIndicator={false}
                                />
                            ) : (
                                <Text style={styles.noSplitsText}>No split details available</Text>
                            )}
                        </View>
                    </View>
                </View>
            </Modal>

            <AddExpenseModal
                visible={expenseModalVisible}
                onClose={() => setExpenseModalVisible(false)}
                onSubmit={submitExpense}
                expenseTitle={expenseTitle}
                setExpenseTitle={setExpenseTitle}
                expenseAmount={expenseAmount}
                setExpenseAmount={setExpenseAmount}
            />

            <AddMemberModal
                memberModalVisible={memberModalVisible}
                setMemberModalVisible={setMemberModalVisible}
                onSubmitMembers={handleSubmitMembers}
            />
            <Modal
                visible={clearCheckModalVisible}
                animationType="slide"
                presentationStyle="pageSheet"
                onRequestClose={() => setClearCheckModalVisible(false)}
            >
                <ClearCheck
                    data={clearCheckData}
                    onClose={() => setClearCheckModalVisible(false)}
                />
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
        paddingTop: 20,
    },
    containerWeb: {
        maxWidth: 1200,
        alignSelf: 'center',
        width: '100%',
    },
    title: {
        fontSize: 28,
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: 16,
        color: '#212529',
    },
    totalsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginHorizontal: 20,
        marginBottom: 20,
        padding: 16,
        backgroundColor: '#fff',
        borderRadius: 12,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    totalText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#495057',
    },
    list: {
        paddingBottom: 20,
        paddingHorizontal: 10,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 16,
        marginBottom: 16,
        marginHorizontal: 16,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 5,
        elevation: 3,
        flexShrink: 1,
    },

    cardWeb: {
        flex: 1,
        maxWidth: '48%',
        margin: 8,
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
    },
    groupName: {
        fontSize: 22,
        fontWeight: '700',
        color: '#212529',
        flex: 1,
    },
    groupDescription: {
        fontSize: 14,
        color: '#6c757d',
        marginBottom: 12,
        fontStyle: 'italic',
    },
    deleteIcon: {
        padding: 8,
        borderRadius: 6,
        backgroundColor: '#f8d7da',
    },
    infoRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        marginBottom: 16,
    },
    metaItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginRight: 20,
        marginBottom: 8,
    },
    metaText: {
        fontSize: 14,
        marginLeft: 6,
        color: '#495057',
        fontWeight: '500',
    },
    buttonRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 10,
        marginTop: 10,
    },
    buttonRowWeb: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    memberButton: {
        backgroundColor: '#007bff',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 8,
        flex: 1,
        marginRight: 4,
        alignItems: 'center',
    },
    expenseButton: {
        backgroundColor: '#28a745',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 8,
        flex: 1,
        marginHorizontal: 4,
        alignItems: 'center',
    },
    detailsButton: {
        backgroundColor: '#17a2b8',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 8,
        flex: 1,
        marginLeft: 4,
        alignItems: 'center',
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 40,
        color: '#6c757d',
        fontSize: 18,
    },

    // Modal Styles
    modalContainer: {
        flex: 1,
        backgroundColor: '#fff',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#e9ecef',
        backgroundColor: '#f8f9fa',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#212529',
        flex: 1,
    },
    modalSubtitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#495057',
        marginBottom: 16,
        textAlign: 'center',
        backgroundColor: '#e3f2fd',
        padding: 12,
        borderRadius: 8,
    },
    closeButton: {
        padding: 8,
        borderRadius: 6,
        backgroundColor: '#e9ecef',
    },
    modalContent: {
        flex: 1,
        padding: 20,
    },

    // Expense Item Styles
    expenseItem: {
        backgroundColor: '#f8f9fa',
        padding: 16,
        marginVertical: 6,
        borderRadius: 10,
        borderLeftWidth: 4,
        borderLeftColor: '#28a745',
    },
    expenseHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    expenseTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#212529',
        flex: 1,
    },
    expenseAmount: {
        fontSize: 16,
        fontWeight: '700',
        color: '#28a745',
    },
    expenseSubtext: {
        fontSize: 12,
        color: '#6c757d',
        fontStyle: 'italic',
    },
    noExpensesText: {
        textAlign: 'center',
        marginTop: 40,
        color: '#6c757d',
        fontSize: 16,
    },

    // Split Modal Styles
    splitModalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    splitModalContainer: {
        backgroundColor: '#fff',
        borderRadius: 12,
        width: '90%',
        maxWidth: 400,
        maxHeight: '70%',
    },
    splitModalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#e9ecef',
    },
    splitModalTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#212529',
        flex: 1,
    },
    splitModalContent: {
        padding: 16,
    },
    splitTotalAmount: {
        fontSize: 16,
        fontWeight: '600',
        color: '#495057',
        textAlign: 'center',
        marginBottom: 16,
        backgroundColor: '#fff3cd',
        padding: 12,
        borderRadius: 8,
    },

    // Split Item Styles
    splitItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 12,
        marginVertical: 4,
        backgroundColor: '#f8f9fa',
        borderRadius: 8,
    },
    splitUser: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    splitUserName: {
        fontSize: 14,
        color: '#495057',
        marginLeft: 8,
        fontWeight: '500',
    },
    splitAmount: {
        fontSize: 14,
        fontWeight: '600',
        color: '#28a745',
    },
    noSplitsText: {
        textAlign: 'center',
        marginTop: 20,
        color: '#6c757d',
        fontSize: 14,
    },
    clearButton: {
        marginLeft: 10,
        marginRight: 10, // spacing between Clear Check and delete icon
        paddingVertical: 4,
        paddingHorizontal: 8,
        backgroundColor: '#f0ad4e',
        borderRadius: 4,
    },

    clearButtonText: {
        color: 'white',
        fontSize: 12,
        fontWeight: '600',
    },
    iconRow: {
        flexDirection: 'row',
        justifyContent: 'flex-start',
        alignItems: 'center',
        gap: 12, // or use marginRight on each iconButton
        flexWrap: 'nowrap',
        overflow: 'hidden',
    },
    iconButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#e9ecef',
        paddingVertical: 6,
        paddingHorizontal: 10,
        borderRadius: 6,
        flexShrink: 1,
        minWidth: 0,
    },


    iconLabel: {
        marginLeft: 6,
        fontSize: 13,
        color: '#007bff',
        fontWeight: '500',
    },


});

export default ShowGroups;
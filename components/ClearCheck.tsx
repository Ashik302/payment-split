import React from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Feather from 'react-native-vector-icons/Feather';

const { width } = Dimensions.get('window');
const isWeb = width > 768;

const ClearCheck = ({ data, onClose }) => {
    if (!data) {
        return (
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.title}>Clear Check</Text>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Icon name="times" size={24} color="#666" />
                    </TouchableOpacity>
                </View>
                <View style={styles.noDataContainer}>
                    <Text style={styles.noDataText}>No data available</Text>
                </View>
            </View>
        );
    }

    const { totalExpense, fairShare, balances, transactions } = data;

    const renderBalanceItem = ({ item }) => {
        const [userId, userInfo] = item;
        const isPositive = userInfo.balance >= 0;
        
        return (
            <View style={[styles.balanceCard, isPositive ? styles.positiveBalance : styles.negativeBalance]}>
                <View style={styles.balanceHeader}>
                    <View style={styles.userInfo}>
                        <Icon name="user-circle" size={24} color={isPositive ? "#28a745" : "#dc3545"} />
                        <Text style={styles.userName}>{userInfo.name}</Text>
                    </View>
                    <View style={styles.balanceAmount}>
                        <Text style={[styles.balanceText, { color: isPositive ? "#28a745" : "#dc3545" }]}>
                            {isPositive ? "+" : ""}Rs. {Math.abs(userInfo.balance).toFixed(2)}
                        </Text>
                    </View>
                </View>
                
                <View style={styles.balanceDetails}>
                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Paid:</Text>
                        <Text style={styles.detailValue}>Rs. {userInfo.paid.toFixed(2)}</Text>
                    </View>
                    <View style={styles.detailRow}>
                        <Text style={styles.detailLabel}>Fair Share:</Text>
                        <Text style={styles.detailValue}>Rs. {fairShare.toFixed(2)}</Text>
                    </View>
                </View>
                
                <View style={styles.statusContainer}>
                    {isPositive ? (
                        <View style={styles.statusBadge}>
                            <Feather name="trending-up" size={14} color="#28a745" />
                            <Text style={[styles.statusText, { color: "#28a745" }]}>Should Receive</Text>
                        </View>
                    ) : (
                        <View style={styles.statusBadge}>
                            <Feather name="trending-down" size={14} color="#dc3545" />
                            <Text style={[styles.statusText, { color: "#dc3545" }]}>Should Pay</Text>
                        </View>
                    )}
                </View>
            </View>
        );
    };

    const renderTransactionItem = ({ item, index }) => (
        <View style={styles.transactionCard}>
            <View style={styles.transactionHeader}>
                <View style={styles.transactionNumber}>
                    <Text style={styles.transactionNumberText}>{index + 1}</Text>
                </View>
                <View style={styles.transactionDetails}>
                    <View style={styles.transactionFlow}>
                        <View style={styles.fromUser}>
                            <Icon name="user" size={16} color="#dc3545" />
                            <Text style={styles.fromUserText}>{item.from}</Text>
                        </View>
                        
                        <View style={styles.arrow}>
                            <MaterialIcons name="arrow-forward" size={20} color="#6c757d" />
                        </View>
                        
                        <View style={styles.toUser}>
                            <Icon name="user" size={16} color="#28a745" />
                            <Text style={styles.toUserText}>{item.to}</Text>
                        </View>
                    </View>
                    
                    <View style={styles.transactionAmount}>
                        <MaterialIcons name="attach-money" size={18} color="#ffc107" />
                        <Text style={styles.amountText}>Rs. {item.amount.toFixed(2)}</Text>
                    </View>
                </View>
            </View>
        </View>
    );

    const balanceEntries = Object.entries(balances);

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Clear Check</Text>
                <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                    <Icon name="times" size={24} color="#666" />
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                {/* Summary Section */}
                <View style={styles.summaryContainer}>
                    <View style={styles.summaryCard}>
                        <Icon name="calculator" size={24} color="#007bff" />
                        <View style={styles.summaryInfo}>
                            <Text style={styles.summaryLabel}>Total Expense</Text>
                            <Text style={styles.summaryValue}>Rs. {totalExpense.toFixed(2)}</Text>
                        </View>
                    </View>
                    
                    <View style={styles.summaryCard}>
                        <Icon name="users" size={24} color="#17a2b8" />
                        <View style={styles.summaryInfo}>
                            <Text style={styles.summaryLabel}>Fair Share</Text>
                            <Text style={styles.summaryValue}>Rs. {fairShare.toFixed(2)}</Text>
                        </View>
                    </View>
                </View>

                {/* Balances Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Icon name="balance-scale" size={20} color="#495057" />
                        <Text style={styles.sectionTitle}>Individual Balances</Text>
                    </View>
                    
                    <FlatList
                        data={balanceEntries}
                        keyExtractor={([userId]) => userId}
                        renderItem={renderBalanceItem}
                        scrollEnabled={false}
                        ItemSeparatorComponent={() => <View style={styles.separator} />}
                    />
                </View>

                {/* Transactions Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Icon name="exchange" size={20} color="#495057" />
                        <Text style={styles.sectionTitle}>Settlement Transactions</Text>
                        <View style={styles.transactionCount}>
                            <Text style={styles.transactionCountText}>{transactions.length}</Text>
                        </View>
                    </View>
                    
                    {transactions.length > 0 ? (
                        <FlatList
                            data={transactions}
                            keyExtractor={(item, index) => index.toString()}
                            renderItem={renderTransactionItem}
                            scrollEnabled={false}
                            ItemSeparatorComponent={() => <View style={styles.separator} />}
                        />
                    ) : (
                        <View style={styles.noTransactionsContainer}>
                            <Icon name="check-circle" size={48} color="#28a745" />
                            <Text style={styles.noTransactionsText}>All Settled!</Text>
                            <Text style={styles.noTransactionsSubtext}>No transactions needed</Text>
                        </View>
                    )}
                </View>
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e9ecef',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: '#212529',
    },
    closeButton: {
        padding: 8,
        borderRadius: 8,
        backgroundColor: '#e9ecef',
    },
    content: {
        flex: 1,
        padding: 16,
    },
    
    // Summary Styles
    summaryContainer: {
        flexDirection: isWeb ? 'row' : 'column',
        gap: 12,
        marginBottom: 24,
    },
    summaryCard: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 12,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    summaryInfo: {
        marginLeft: 16,
        flex: 1,
    },
    summaryLabel: {
        fontSize: 14,
        color: '#6c757d',
        fontWeight: '500',
    },
    summaryValue: {
        fontSize: 20,
        fontWeight: '700',
        color: '#212529',
        marginTop: 4,
    },
    
    // Section Styles
    section: {
        marginBottom: 24,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        paddingHorizontal: 4,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#495057',
        marginLeft: 12,
        flex: 1,
    },
    transactionCount: {
        backgroundColor: '#007bff',
        borderRadius: 12,
        minWidth: 24,
        height: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    transactionCountText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    
    // Balance Card Styles
    balanceCard: {
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 12,
        borderLeftWidth: 4,
    },
    positiveBalance: {
        borderLeftColor: '#28a745',
    },
    negativeBalance: {
        borderLeftColor: '#dc3545',
    },
    balanceHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    userName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#212529',
        marginLeft: 12,
    },
    balanceAmount: {
        alignItems: 'flex-end',
    },
    balanceText: {
        fontSize: 18,
        fontWeight: '700',
    },
    balanceDetails: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    detailRow: {
        flex: 1,
    },
    detailLabel: {
        fontSize: 12,
        color: '#6c757d',
        fontWeight: '500',
    },
    detailValue: {
        fontSize: 14,
        color: '#495057',
        fontWeight: '600',
        marginTop: 2,
    },
    statusContainer: {
        alignItems: 'flex-start',
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 16,
        backgroundColor: '#f8f9fa',
    },
    statusText: {
        fontSize: 12,
        fontWeight: '500',
        marginLeft: 4,
    },
    
    // Transaction Card Styles
    transactionCard: {
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#ffc107',
    },
    transactionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    transactionNumber: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#007bff',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    transactionNumberText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '600',
    },
    transactionDetails: {
        flex: 1,
    },
    transactionFlow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    fromUser: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    fromUserText: {
        fontSize: 14,
        color: '#dc3545',
        fontWeight: '500',
        marginLeft: 6,
    },
    arrow: {
        marginHorizontal: 8,
    },
    toUser: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
        justifyContent: 'flex-end',
    },
    toUserText: {
        fontSize: 14,
        color: '#28a745',
        fontWeight: '500',
        marginLeft: 6,
    },
    transactionAmount: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    amountText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#212529',
        marginLeft: 4,
    },
    
    // No Data Styles
    noDataContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 40,
    },
    noDataText: {
        fontSize: 18,
        color: '#6c757d',
        textAlign: 'center',
    },
    noTransactionsContainer: {
        alignItems: 'center',
        padding: 40,
        backgroundColor: '#fff',
        borderRadius: 12,
    },
    noTransactionsText: {
        fontSize: 18,
        fontWeight: '600',
        color: '#28a745',
        marginTop: 12,
    },
    noTransactionsSubtext: {
        fontSize: 14,
        color: '#6c757d',
        marginTop: 4,
    },
    
    // Separator
    separator: {
        height: 12,
    },
});

export default ClearCheck;
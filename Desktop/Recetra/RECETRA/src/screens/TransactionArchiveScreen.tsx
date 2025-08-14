import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  Dimensions,
} from 'react-native';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { mockReceipts, getReceiptsByOrganization } from '../data/mockData';

const { width } = Dimensions.get('window');

/**
 * Transaction Archive Screen Component
 * Allows encoders to view and track all transactions including Paymongo payments and manual receipts
 * 
 * Features:
 * - View all transactions for the organization
 * - Filter by transaction type (Paymongo vs Manual)
 * - Filter by payment status
 * - View transaction details
 * - Track notification status
 * - Export transaction data
 */
const TransactionArchiveScreen: React.FC = () => {
  const { user } = useAuth();
  const [filterType, setFilterType] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedTransaction, setSelectedTransaction] = useState<any>(null);
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [showResendModal, setShowResendModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [resendTransaction, setResendTransaction] = useState<any>(null);

  /**
   * Gets all transactions for the user's organization
   * @returns Array of transactions
   */
  const getTransactions = () => {
    if (!user) return [];
    return getReceiptsByOrganization(user.organization);
  };

  /**
   * Filters transactions based on selected filters
   * @returns Filtered list of transactions
   */
  const getFilteredTransactions = () => {
    const transactions = getTransactions();
    
    return transactions.filter(transaction => {
      const typeMatch = filterType === 'all' || 
        (filterType === 'paymongo' && transaction.paymentMethod === 'Paymongo') ||
        (filterType === 'manual' && transaction.paymentMethod !== 'Paymongo');
      
      const statusMatch = filterStatus === 'all' || transaction.paymentStatus === filterStatus;
      
      return typeMatch && statusMatch;
    });
  };

  /**
   * Gets transaction type display name
   * @param transaction - Transaction object
   * @returns Formatted transaction type
   */
  const getTransactionType = (transaction: any) => {
    return transaction.paymentMethod === 'Paymongo' ? 'Paymongo Payment' : 'Manual Receipt';
  };

  /**
   * Gets transaction type color
   * @param transaction - Transaction object
   * @returns Color for transaction type badge
   */
  const getTransactionTypeColor = (transaction: any) => {
    return transaction.paymentMethod === 'Paymongo' ? '#10b981' : '#f59e0b';
  };

  /**
   * Handles viewing transaction details
   * @param transaction - Transaction to view
   */
  const handleViewTransaction = (transaction: any) => {
    setSelectedTransaction(transaction);
    setShowTransactionModal(true);
  };

  /**
   * Handles resending notifications
   * @param transaction - Transaction to resend notifications for
   */
  const handleResendNotifications = (transaction: any) => {
    setResendTransaction(transaction);
    setShowResendModal(true);
  };

  /**
   * Handles exporting transaction data
   */
  const handleExportData = () => {
    setShowExportModal(true);
  };

  /**
   * Custom Transaction Detail Modal
   */
  const TransactionDetailModal: React.FC = () => (
    <Modal
      visible={showTransactionModal}
      transparent={true}
      animationType="fade"
      onRequestClose={() => setShowTransactionModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Transaction Details</Text>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowTransactionModal(false)}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          {selectedTransaction && (
            <ScrollView style={styles.modalBody}>
              <View style={styles.transactionCard}>
                <View style={styles.transactionHeader}>
                  <Text style={styles.transactionNumber}>{selectedTransaction.receiptNumber}</Text>
                  <View style={[
                    styles.statusBadgeLarge, 
                    { backgroundColor: selectedTransaction.paymentStatus === 'completed' ? '#10b981' : 
                      selectedTransaction.paymentStatus === 'pending' ? '#f59e0b' : '#ef4444' }
                  ]}>
                    <Text style={styles.statusTextLarge}>{selectedTransaction.paymentStatus}</Text>
                  </View>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Payer</Text>
                  <Text style={styles.detailValue}>{selectedTransaction.payer}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Amount</Text>
                  <Text style={styles.detailValueAmount}>₱{selectedTransaction.amount.toLocaleString()}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Purpose</Text>
                  <Text style={styles.detailValue}>{selectedTransaction.purpose}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Category</Text>
                  <Text style={styles.detailValue}>{selectedTransaction.category}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Payment Method</Text>
                  <Text style={styles.detailValue}>{selectedTransaction.paymentMethod}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Issued By</Text>
                  <Text style={styles.detailValue}>{selectedTransaction.issuedBy}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Date</Text>
                  <Text style={styles.detailValue}>
                    {new Date(selectedTransaction.issuedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Time</Text>
                  <Text style={styles.detailValue}>
                    {new Date(selectedTransaction.issuedAt).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Email Status</Text>
                  <View style={styles.detailValue}>
                    <View style={[
                      styles.notificationStatusBadge,
                      { backgroundColor: selectedTransaction.emailStatus === 'sent' ? '#10b981' : '#ef4444' }
                    ]}>
                      <Text style={styles.notificationStatusText}>
                        {selectedTransaction.emailStatus === 'sent' ? '✓ Sent' : '✗ Failed'}
                      </Text>
                    </View>
                  </View>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>SMS Status</Text>
                  <View style={styles.detailValue}>
                    <View style={[
                      styles.notificationStatusBadge,
                      { backgroundColor: selectedTransaction.smsStatus === 'sent' ? '#10b981' : '#ef4444' }
                    ]}>
                      <Text style={styles.notificationStatusText}>
                        {selectedTransaction.smsStatus === 'sent' ? '✓ Sent' : '✗ Failed'}
                      </Text>
                    </View>
                  </View>
                </View>
                
                <TouchableOpacity
                  style={styles.resendButton}
                  onPress={() => {
                    setShowTransactionModal(false);
                    handleResendNotifications(selectedTransaction);
                  }}
                >
                  <Text style={styles.resendButtonText}>Resend Notifications</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );

  /**
   * Custom Resend Notifications Modal
   */
  const ResendNotificationsModal: React.FC = () => (
    <Modal
      visible={showResendModal}
      transparent={true}
      animationType="fade"
      onRequestClose={() => setShowResendModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Resend Notifications</Text>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowResendModal(false)}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          {resendTransaction && (
            <View style={styles.modalBody}>
              <View style={styles.resendCard}>
                <Text style={styles.resendTitle}>
                  Resend notifications for receipt {resendTransaction.receiptNumber}?
                </Text>
                
                <View style={styles.notificationOptions}>
                  <View style={styles.notificationOption}>
                    <View style={styles.notificationIcon}>
                      <Text style={styles.notificationIconText}>📧</Text>
                    </View>
                    <View style={styles.notificationOptionContent}>
                      <Text style={styles.notificationOptionTitle}>Email Notification</Text>
                      <Text style={styles.notificationOptionText}>
                        Send receipt details to payer's email
                      </Text>
                    </View>
                  </View>
                  
                  <View style={styles.notificationOption}>
                    <View style={styles.notificationIcon}>
                      <Text style={styles.notificationIconText}>📱</Text>
                    </View>
                    <View style={styles.notificationOptionContent}>
                      <Text style={styles.notificationOptionTitle}>SMS Notification</Text>
                      <Text style={styles.notificationOptionText}>
                        Send receipt details via SMS
                      </Text>
                    </View>
                  </View>
                </View>
                
                <View style={styles.modalButtons}>
                  <TouchableOpacity
                    style={[styles.modalButton, styles.cancelButton]}
                    onPress={() => setShowResendModal(false)}
                  >
                    <Text style={styles.cancelButtonText}>Cancel</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={[styles.modalButton, styles.confirmButton]}
                    onPress={() => {
                      // Simulate resending notifications
                      setTimeout(() => {
                        setShowResendModal(false);
                        // Show success message
                        setShowExportModal(true);
                      }, 1000);
                    }}
                  >
                    <Text style={styles.confirmButtonText}>Resend</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        </View>
      </View>
    </Modal>
  );

  /**
   * Custom Export Data Modal
   */
  const ExportDataModal: React.FC = () => (
    <Modal
      visible={showExportModal}
      transparent={true}
      animationType="fade"
      onRequestClose={() => setShowExportModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Export Transaction Data</Text>
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowExportModal(false)}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.modalBody}>
            <View style={styles.exportCard}>
              <View style={styles.exportIcon}>
                <Text style={styles.exportIconText}>📊</Text>
              </View>
              
              <Text style={styles.exportTitle}>Export to CSV</Text>
              <Text style={styles.exportText}>
                Export {getFilteredTransactions().length} transactions to CSV format for reporting and analysis.
              </Text>
              
              <View style={styles.exportOptions}>
                <View style={styles.exportOption}>
                  <Text style={styles.exportOptionTitle}>Include Fields:</Text>
                  <Text style={styles.exportOptionText}>
                    • Receipt Number{'\n'}
                    • Payer Information{'\n'}
                    • Amount & Purpose{'\n'}
                    • Payment Status{'\n'}
                    • Date & Time{'\n'}
                    • Notification Status
                  </Text>
                </View>
              </View>
              
              <View style={styles.modalButtons}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.cancelButton]}
                  onPress={() => setShowExportModal(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.modalButton, styles.confirmButton]}
                  onPress={() => {
                    // Simulate export
                    setTimeout(() => {
                      setShowExportModal(false);
                      // Show success message
                      setShowExportModal(true);
                    }, 1000);
                  }}
                >
                  <Text style={styles.confirmButtonText}>Export</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );

  /**
   * Component to display transaction item
   * @param transaction - Transaction to display
   */
  const TransactionItem: React.FC<{ transaction: any }> = ({ transaction }) => (
    <TouchableOpacity
      style={styles.transactionItem}
      onPress={() => handleViewTransaction(transaction)}
    >
      <View style={styles.transactionHeader}>
        <Text style={styles.transactionNumber}>{transaction.receiptNumber}</Text>
        <View style={[
          styles.typeBadge,
          { backgroundColor: getTransactionTypeColor(transaction) }
        ]}>
          <Text style={styles.typeBadgeText}>
            {getTransactionType(transaction)}
          </Text>
        </View>
      </View>
      
      <View style={styles.transactionDetails}>
        <Text style={styles.transactionPayer}>{transaction.payer}</Text>
        <Text style={styles.transactionAmount}>₱{transaction.amount.toLocaleString()}</Text>
      </View>
      
      <View style={styles.transactionInfo}>
        <Text style={styles.transactionPurpose}>{transaction.purpose}</Text>
        <Text style={styles.transactionDate}>
          {new Date(transaction.issuedAt).toLocaleDateString()}
        </Text>
      </View>
      
      <View style={styles.transactionStatus}>
        <View style={[
          styles.statusBadge,
          { backgroundColor: transaction.paymentStatus === 'completed' ? '#10b981' : 
            transaction.paymentStatus === 'pending' ? '#f59e0b' : '#ef4444' }
        ]}>
          <Text style={styles.statusText}>{transaction.paymentStatus}</Text>
        </View>
        
        <View style={styles.notificationStatus}>
          <View style={[
            styles.notificationDot,
            { backgroundColor: transaction.emailStatus === 'sent' ? '#10b981' : '#ef4444' }
          ]} />
          <View style={[
            styles.notificationDot,
            { backgroundColor: transaction.smsStatus === 'sent' ? '#10b981' : '#ef4444' }
          ]} />
        </View>
      </View>
    </TouchableOpacity>
  );

  const filteredTransactions = getFilteredTransactions();

  return (
    <Layout title="Transaction Archive" showBackButton={true}>
      <ScrollView style={styles.container}>
        <View style={styles.content}>
          {/* Header Actions */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.exportButton}
              onPress={handleExportData}
            >
              <Text style={styles.exportButtonText}>Export Data</Text>
            </TouchableOpacity>
          </View>

          {/* Filters */}
          <View style={styles.filtersContainer}>
            <View style={styles.filterRow}>
              <Text style={styles.filterLabel}>Filter by Type:</Text>
              <View style={styles.filterButtons}>
                {['all', 'paymongo', 'manual'].map(type => (
                  <TouchableOpacity
                    key={type}
                    style={[
                      styles.filterButton,
                      filterType === type && styles.filterButtonActive
                    ]}
                    onPress={() => setFilterType(type)}
                  >
                    <Text style={[
                      styles.filterButtonText,
                      filterType === type && styles.filterButtonTextActive
                    ]}>
                      {type === 'all' ? 'All' : 
                       type === 'paymongo' ? 'Paymongo' : 'Manual'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.filterRow}>
              <Text style={styles.filterLabel}>Filter by Status:</Text>
              <View style={styles.filterButtons}>
                {['all', 'completed', 'pending', 'failed'].map(status => (
                  <TouchableOpacity
                    key={status}
                    style={[
                      styles.filterButton,
                      filterStatus === status && styles.filterButtonActive
                    ]}
                    onPress={() => setFilterStatus(status)}
                  >
                    <Text style={[
                      styles.filterButtonText,
                      filterStatus === status && styles.filterButtonTextActive
                    ]}>
                      {status.charAt(0).toUpperCase() + status.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          {/* Statistics */}
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{filteredTransactions.length}</Text>
              <Text style={styles.statLabel}>Total Transactions</Text>
            </View>
            
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                ₱{filteredTransactions.reduce((sum, t) => sum + t.amount, 0).toLocaleString()}
              </Text>
              <Text style={styles.statLabel}>Total Amount</Text>
            </View>
            
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                {filteredTransactions.filter(t => t.paymentMethod === 'Paymongo').length}
              </Text>
              <Text style={styles.statLabel}>Paymongo Payments</Text>
            </View>
            
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                {filteredTransactions.filter(t => t.paymentMethod !== 'Paymongo').length}
              </Text>
              <Text style={styles.statLabel}>Manual Receipts</Text>
            </View>
          </View>

          {/* Transactions List */}
          <View style={styles.transactionsContainer}>
            <Text style={styles.sectionTitle}>
              Transactions ({filteredTransactions.length})
            </Text>
            
            {filteredTransactions.map(transaction => (
              <TransactionItem key={transaction.id} transaction={transaction} />
            ))}
            
            {filteredTransactions.length === 0 && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyStateText}>No transactions found</Text>
                <Text style={styles.emptyStateSubtext}>
                  Try adjusting your filters or check back later
                </Text>
              </View>
            )}
          </View>

          {/* Information */}
          <View style={styles.infoContainer}>
            <Text style={styles.infoTitle}>Transaction Archive</Text>
            <Text style={styles.infoText}>
              • View all transactions for your organization{'\n'}
              • Track Paymongo payments and manual receipts{'\n'}
              • Monitor notification status (email/SMS){'\n'}
              • Export transaction data for reporting{'\n'}
              • Filter by transaction type and status
            </Text>
          </View>
        </View>
      </ScrollView>
      
      <TransactionDetailModal />
      <ResendNotificationsModal />
      <ExportDataModal />
    </Layout>
  );
};

/**
 * Styles for the TransactionArchiveScreen component
 * Uses a clean, professional design with consistent spacing and colors
 */
const styles = StyleSheet.create({
  // Main container
  container: {
    flex: 1,
  },
  
  // Content area
  content: {
    padding: 16,
  },
  
  // Header section
  header: {
    marginBottom: 20,
  },
  
  // Export button
  exportButton: {
    backgroundColor: '#1e3a8a',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  
  // Export button text
  exportButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  
  // Filters container
  filtersContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  
  // Filter row
  filterRow: {
    marginBottom: 12,
  },
  
  // Filter label
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  
  // Filter buttons container
  filterButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  
  // Filter button
  filterButton: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  
  // Active filter button
  filterButtonActive: {
    backgroundColor: '#1e3a8a',
  },
  
  // Filter button text
  filterButtonText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
  
  // Active filter button text
  filterButtonTextActive: {
    color: 'white',
  },
  
  // Statistics container
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  
  // Stat card
  statCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    width: '48%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    alignItems: 'center',
  },
  
  // Stat value
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e3a8a',
    marginBottom: 4,
  },
  
  // Stat label
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
  
  // Transactions container
  transactionsContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  
  // Section title
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 16,
  },
  
  // Transaction item
  transactionItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  
  // Transaction header
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  
  // Transaction number
  transactionNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  
  // Type badge
  typeBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  
  // Type badge text
  typeBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: 'white',
  },
  
  // Transaction details
  transactionDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  
  // Transaction payer
  transactionPayer: {
    fontSize: 14,
    color: '#6b7280',
  },
  
  // Transaction amount
  transactionAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e3a8a',
  },
  
  // Transaction info
  transactionInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  
  // Transaction purpose
  transactionPurpose: {
    fontSize: 12,
    color: '#9ca3af',
    flex: 1,
  },
  
  // Transaction date
  transactionDate: {
    fontSize: 12,
    color: '#9ca3af',
  },
  
  // Transaction status
  transactionStatus: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  
  // Status badge
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  
  // Status text
  statusText: {
    fontSize: 10,
    fontWeight: '600',
    color: 'white',
  },
  
  // Notification status
  notificationStatus: {
    flexDirection: 'row',
  },
  
  // Notification dot
  notificationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: 4,
  },
  
  // Empty state
  emptyState: {
    padding: 32,
    alignItems: 'center',
  },
  
  // Empty state text
  emptyStateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
    marginBottom: 8,
  },
  
  // Empty state subtitle
  emptyStateSubtext: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
  },
  
  // Information container
  infoContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  
  // Information title
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  
  // Information text
  infoText: {
    fontSize: 12,
    color: '#6b7280',
    lineHeight: 18,
  },

  // Modal overlay
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },

  // Modal content
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    width: width * 0.85,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },

  // Modal header
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },

  // Modal title
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#374151',
  },

  // Close button
  closeButton: {
    padding: 8,
  },

  // Close button text
  closeButtonText: {
    fontSize: 24,
    color: '#6b7280',
  },

  // Modal body
  modalBody: {
    padding: 16,
  },

  // Transaction card
  transactionCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },

  // Transaction header
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },

  // Transaction number
  transactionNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e3a8a',
  },

  // Status badge large
  statusBadgeLarge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
  },

  // Status text large
  statusTextLarge: {
    fontSize: 12,
    fontWeight: '600',
    color: 'white',
  },

  // Detail row
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },

  // Detail label
  detailLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#4b5563',
  },

  // Detail value
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },

  // Detail value amount
  detailValueAmount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1e3a8a',
  },

  // Resend button
  resendButton: {
    backgroundColor: '#1e3a8a',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },

  // Resend button text
  resendButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },

  // Resend card
  resendCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },

  // Resend title
  resendTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 12,
    textAlign: 'center',
  },

  // Notification options
  notificationOptions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },

  // Notification option
  notificationOption: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '45%',
  },

  // Notification icon
  notificationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e0e7ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },

  // Notification icon text
  notificationIconText: {
    fontSize: 20,
  },

  // Notification option content
  notificationOptionContent: {
    flex: 1,
  },

  // Notification option title
  notificationOptionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },

  // Notification option text
  notificationOptionText: {
    fontSize: 12,
    color: '#6b7280',
  },

  // Modal buttons
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 16,
  },

  // Modal button
  modalButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
  },

  // Cancel button
  cancelButton: {
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },

  // Cancel button text
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },

  // Confirm button
  confirmButton: {
    backgroundColor: '#1e3a8a',
  },

  // Confirm button text
  confirmButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },

  // Export card
  exportCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
  },

  // Export icon
  exportIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#e0e7ff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },

  // Export icon text
  exportIconText: {
    fontSize: 30,
  },

  // Export title
  exportTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 8,
  },

  // Export text
  exportText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 16,
  },

  // Export options
  exportOptions: {
    marginBottom: 16,
  },

  // Export option
  exportOption: {
    marginBottom: 8,
  },

  // Export option title
  exportOptionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 4,
  },

  // Export option text
  exportOptionText: {
    fontSize: 12,
    color: '#6b7280',
    lineHeight: 18,
  },
});

export default TransactionArchiveScreen;

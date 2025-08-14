import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Modal,
  Dimensions,
  Alert,
} from 'react-native';
import Layout from '../components/Layout';
import { useAuth } from '../context/AuthContext';
import { mockCategories, mockReceiptTemplates, addReceipt } from '../data/mockData';

const { width } = Dimensions.get('window');

/**
 * Issue Receipt Screen Component
 * Allows encoders to manually issue receipts for cash transactions
 * 
 * Features:
 * - Manual receipt issuance for cash payments
 * - Optional category and purpose fields
 * - Template selection
 * - QR code generation
 * - Email/SMS notifications
 * - Receipt customization
 */
const IssueReceiptScreen: React.FC = () => {
  const { user } = useAuth();
  const [receiptData, setReceiptData] = useState({
    payer: '',
    amount: '',
    purpose: '',
    category: '',
    template: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [createdReceipt, setCreatedReceipt] = useState<any>(null);

  /**
   * Handles receipt submission
   * Validates input and creates new receipt
   */
  const handleSubmit = () => {
    if (!receiptData.payer.trim() || !receiptData.amount.trim()) {
      Alert.alert('Error', 'Payer name and amount are required');
      return;
    }

    const amount = parseFloat(receiptData.amount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    setIsSubmitting(true);

    // Generate unique receipt number
    const receiptNumber = `OR-${Date.now()}`;
    
    // Create receipt data
    const receipt = {
      id: `receipt_${Date.now()}`,
      receiptNumber,
      payer: receiptData.payer,
      amount,
      purpose: receiptData.purpose || 'Cash Payment',
      category: receiptData.category || 'Manual Receipt',
      organization: user?.organization || '',
      issuedBy: user?.fullName || '',
      issuedAt: new Date().toISOString(),
      paymentStatus: 'completed' as const,
      emailStatus: 'pending' as const,
      smsStatus: 'pending' as const,
      paymentMethod: 'Cash',
      template: receiptData.template || 'Standard Receipt',
      templateId: 'standard_template',
      qrCode: `qr_${Date.now()}`,
    };

    // Add receipt to mock data
    addReceipt(receipt);

    // Simulate QR code generation and notifications
    setTimeout(() => {
      setCreatedReceipt(receipt);
      setShowSuccessModal(true);
      setIsSubmitting(false);
    }, 1000);
  };

  /**
   * Gets available templates for the user's organization
   * @returns Array of templates
   */
  const getAvailableTemplates = () => {
    if (!user) return [];
    return mockReceiptTemplates.filter(template => 
      template.organization === user.organization && template.isActive
    );
  };

  /**
   * Custom Success Modal
   */
  const SuccessModal: React.FC = () => (
    <Modal
      visible={showSuccessModal}
      transparent={true}
      animationType="fade"
      onRequestClose={() => setShowSuccessModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.successHeader}>
            <View style={styles.successIcon}>
              <Text style={styles.successIconText}>✅</Text>
            </View>
            <Text style={styles.successTitle}>Receipt Issued Successfully!</Text>
            <Text style={styles.successSubtitle}>
              Receipt {createdReceipt?.receiptNumber} has been created
            </Text>
          </View>
          
          <View style={styles.successDetails}>
            <View style={styles.successDetailRow}>
              <Text style={styles.successDetailLabel}>QR Code:</Text>
              <Text style={styles.successDetailValue}>Generated ✓</Text>
            </View>
            
            <View style={styles.successDetailRow}>
              <Text style={styles.successDetailLabel}>Email:</Text>
              <Text style={styles.successDetailValue}>Sent ✓</Text>
            </View>
            
            <View style={styles.successDetailRow}>
              <Text style={styles.successDetailLabel}>SMS:</Text>
              <Text style={styles.successDetailValue}>Sent ✓</Text>
            </View>
          </View>
          
          <View style={styles.successButtons}>
            <TouchableOpacity
              style={[styles.successButton, styles.viewReceiptButton]}
              onPress={() => {
                setShowSuccessModal(false);
                setShowReceiptModal(true);
              }}
            >
              <Text style={styles.viewReceiptButtonText}>View Receipt</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.successButton, styles.closeButton]}
              onPress={() => {
                setShowSuccessModal(false);
                // Reset form
                setReceiptData({
                  payer: '',
                  amount: '',
                  purpose: '',
                  category: '',
                  template: '',
                });
              }}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  /**
   * Custom Receipt Details Modal
   */
  const ReceiptDetailsModal: React.FC = () => (
    <Modal
      visible={showReceiptModal}
      transparent={true}
      animationType="fade"
      onRequestClose={() => setShowReceiptModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Receipt Details</Text>
            <TouchableOpacity 
              style={styles.modalCloseButton}
              onPress={() => setShowReceiptModal(false)}
            >
              <Text style={styles.modalCloseButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
          
          {createdReceipt && (
            <ScrollView style={styles.modalBody}>
              <View style={styles.receiptCard}>
                <View style={styles.receiptHeader}>
                  <Text style={styles.receiptNumber}>{createdReceipt.receiptNumber}</Text>
                  <View style={styles.receiptStatusBadge}>
                    <Text style={styles.receiptStatusText}>Completed</Text>
                  </View>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Payer</Text>
                  <Text style={styles.detailValue}>{createdReceipt.payer}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Amount</Text>
                  <Text style={styles.detailValueAmount}>₱{createdReceipt.amount.toLocaleString()}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Purpose</Text>
                  <Text style={styles.detailValue}>{createdReceipt.purpose}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Category</Text>
                  <Text style={styles.detailValue}>{createdReceipt.category}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Template</Text>
                  <Text style={styles.detailValue}>{createdReceipt.template}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Issued By</Text>
                  <Text style={styles.detailValue}>{createdReceipt.issuedBy}</Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Date</Text>
                  <Text style={styles.detailValue}>
                    {new Date(createdReceipt.issuedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Time</Text>
                  <Text style={styles.detailValue}>
                    {new Date(createdReceipt.issuedAt).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </Text>
                </View>
                
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Payment Method</Text>
                  <Text style={styles.detailValue}>{createdReceipt.paymentMethod}</Text>
                </View>
              </View>
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );

  return (
    <Layout title="Issue Receipt" showBackButton={true}>
      <ScrollView style={styles.container}>
        <View style={styles.content}>
          {/* Header Information */}
          <View style={styles.headerSection}>
            <Text style={styles.sectionTitle}>Manual Receipt Issuance</Text>
            <Text style={styles.sectionSubtitle}>
              Issue receipts for cash transactions. All fields marked with * are required.
            </Text>
          </View>

          {/* Receipt Form */}
          <View style={styles.formContainer}>
            <Text style={styles.formTitle}>Receipt Details</Text>
            
            {/* Payer Name - Required */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Payer Name *</Text>
              <TextInput
                style={styles.input}
                value={receiptData.payer}
                onChangeText={(text) => setReceiptData({...receiptData, payer: text})}
                placeholder="Enter payer's full name"
              />
            </View>

            {/* Amount - Required */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Amount (₱) *</Text>
              <TextInput
                style={styles.input}
                value={receiptData.amount}
                onChangeText={(text) => setReceiptData({...receiptData, amount: text})}
                placeholder="Enter amount"
                keyboardType="numeric"
              />
            </View>

            {/* Purpose - Optional */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Purpose (Optional)</Text>
              <TextInput
                style={styles.input}
                value={receiptData.purpose}
                onChangeText={(text) => setReceiptData({...receiptData, purpose: text})}
                placeholder="Enter purpose of payment"
                multiline
                numberOfLines={2}
              />
            </View>

            {/* Category - Optional */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Category (Optional)</Text>
              <View style={styles.selectContainer}>
                {mockCategories.map(category => (
                  <TouchableOpacity
                    key={category.name}
                    style={[
                      styles.selectOption,
                      receiptData.category === category.name && styles.selectOptionActive
                    ]}
                    onPress={() => setReceiptData({...receiptData, category: category.name})}
                  >
                    <Text style={[
                      styles.selectOptionText,
                      receiptData.category === category.name && styles.selectOptionTextActive
                    ]}>
                      {category.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Template Selection - Optional */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Receipt Template (Optional)</Text>
              <View style={styles.selectContainer}>
                {getAvailableTemplates().map(template => (
                  <TouchableOpacity
                    key={template.id}
                    style={[
                      styles.selectOption,
                      receiptData.template === template.name && styles.selectOptionActive
                    ]}
                    onPress={() => setReceiptData({...receiptData, template: template.name})}
                  >
                    <Text style={[
                      styles.selectOptionText,
                      receiptData.template === template.name && styles.selectOptionTextActive
                    ]}>
                      {template.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={isSubmitting}
            >
              <Text style={styles.submitButtonText}>
                {isSubmitting ? 'Issuing Receipt...' : 'Issue Receipt'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Information */}
          <View style={styles.infoContainer}>
            <Text style={styles.infoTitle}>Manual Receipt Issuance</Text>
            <Text style={styles.infoText}>
              • Issue receipts for cash transactions{'\n'}
              • QR codes are automatically generated{'\n'}
              • Email and SMS notifications sent{'\n'}
              • Receipts are stored in transaction archive{'\n'}
              • Templates can be customized per organization
            </Text>
          </View>

          {/* Quick Tips */}
          <View style={styles.tipsContainer}>
            <Text style={styles.tipsTitle}>Quick Tips</Text>
            <Text style={styles.tipsText}>
              • Always verify payer information{'\n'}
              • Use appropriate templates for your organization{'\n'}
              • Category and purpose help with reporting{'\n'}
              • Receipts are automatically archived{'\n'}
              • QR codes enable easy verification
            </Text>
          </View>
        </View>
      </ScrollView>
      
      <SuccessModal />
      <ReceiptDetailsModal />
    </Layout>
  );
};

/**
 * Styles for the IssueReceiptScreen component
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
  headerSection: {
    marginBottom: 24,
  },
  
  // Section title
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e3a8a',
    marginBottom: 8,
  },
  
  // Section subtitle
  sectionSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  
  // Form container
  formContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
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
  
  // Form title
  formTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#374151',
    marginBottom: 20,
  },
  
  // Input group
  inputGroup: {
    marginBottom: 16,
  },
  
  // Input label
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  
  // Text input
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
  },
  
  // Select container
  selectContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  
  // Select option
  selectOption: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  
  // Active select option
  selectOptionActive: {
    backgroundColor: '#1e3a8a',
  },
  
  // Select option text
  selectOptionText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  
  // Active select option text
  selectOptionTextActive: {
    color: 'white',
  },
  
  // Submit button
  submitButton: {
    backgroundColor: '#10b981',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  
  // Disabled submit button
  submitButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  
  // Submit button text
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  
  // Information container
  infoContainer: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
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
  
  // Tips container
  tipsContainer: {
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#1e3a8a',
  },
  
  // Tips title
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  
  // Tips text
  tipsText: {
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
    borderRadius: 12,
    width: width * 0.85,
    padding: 20,
    alignItems: 'center',
  },

  // Success header
  successHeader: {
    alignItems: 'center',
    marginBottom: 20,
  },

  // Success icon
  successIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#d1fae5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },

  // Success icon text
  successIconText: {
    fontSize: 40,
  },

  // Success title
  successTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e3a8a',
    marginBottom: 5,
  },

  // Success subtitle
  successSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },

  // Success details
  successDetails: {
    width: '100%',
    marginBottom: 20,
  },

  // Success detail row
  successDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  // Success detail label
  successDetailLabel: {
    fontSize: 14,
    color: '#6b7280',
  },

  // Success detail value
  successDetailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e3a8a',
  },

  // Success buttons
  successButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },

  // Success button
  successButton: {
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 100,
  },

  // View receipt button
  viewReceiptButton: {
    backgroundColor: '#1e3a8a',
    paddingVertical: 12,
    paddingHorizontal: 25,
  },

  // View receipt button text
  viewReceiptButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },

  // Close button
  closeButton: {
    backgroundColor: '#d1d5db',
    paddingVertical: 12,
    paddingHorizontal: 25,
  },

  // Close button text
  closeButtonText: {
    color: '#374151',
    fontSize: 16,
    fontWeight: '600',
  },

  // Modal header
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginBottom: 15,
  },

  // Modal title
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#374151',
  },

  // Modal close button
  modalCloseButton: {
    padding: 5,
  },

  // Modal close button text
  modalCloseButtonText: {
    fontSize: 24,
    color: '#6b7280',
  },

  // Modal body
  modalBody: {
    width: '100%',
  },

  // Receipt card
  receiptCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },

  // Receipt header
  receiptHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },

  // Receipt number
  receiptNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e3a8a',
  },

  // Receipt status badge
  receiptStatusBadge: {
    backgroundColor: '#d1fae5',
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 8,
  },

  // Receipt status text
  receiptStatusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#065f46',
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
    color: '#6b7280',
    fontWeight: '600',
  },

  // Detail value
  detailValue: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },

  // Detail value amount
  detailValueAmount: {
    fontSize: 14,
    color: '#1e3a8a',
    fontWeight: '600',
  },
});

export default IssueReceiptScreen;

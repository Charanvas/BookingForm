import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  CreditCard, 
  Plus, 
  Calendar,
  DollarSign,
  FileText
} from 'lucide-react';
import { paymentAPI } from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';
import Modal from '../ui/Modal';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const PaymentManagement = ({ bookingId, totalAmount, onPaymentUpdate }) => {
  const [payments, setPayments] = useState([]);
  const [summary, setSummary] = useState({ totalPaid: 0 });
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPayment, setNewPayment] = useState({
    amount: '',
    paymentMode: 'bank_transfer',
    transactionReference: '',
    paymentDate: new Date().toISOString().split('T')[0],
    remarks: ''
  });

  useEffect(() => {
    fetchPayments();
  }, [bookingId]);

  const fetchPayments = async () => {
    try {
      const response = await paymentAPI.getBookingPayments(bookingId);
      setPayments(response.data.payments);
      setSummary(response.data.summary);
    } catch (error) {
      toast.error('Failed to fetch payments');
    } finally {
      setLoading(false);
    }
  };

  const handleAddPayment = async (e) => {
    e.preventDefault();
    try {
      await paymentAPI.createPayment({
        bookingId,
        ...newPayment,
        amount: parseFloat(newPayment.amount)
      });
      toast.success('Payment recorded successfully');
      setShowAddModal(false);
      setNewPayment({
        amount: '',
        paymentMode: 'bank_transfer',
        transactionReference: '',
        paymentDate: new Date().toISOString().split('T')[0],
        remarks: ''
      });
      fetchPayments();
      onPaymentUpdate?.();
    } catch (error) {
      toast.error('Failed to record payment');
    }
  };

  const remainingAmount = totalAmount - summary.totalPaid;

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-blue-50 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <DollarSign className="w-8 h-8 text-blue-600" />
            <div>
              <p className="text-sm text-gray-600">Total Amount</p>
              <p className="text-xl font-bold text-blue-600">₹{totalAmount?.toLocaleString('en-IN')}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-green-50 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <CreditCard className="w-8 h-8 text-green-600" />
            <div>
              <p className="text-sm text-gray-600">Paid</p>
              <p className="text-xl font-bold text-green-600">₹{summary.totalPaid?.toLocaleString('en-IN')}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-red-50 rounded-lg p-4">
          <div className="flex items-center space-x-3">
            <DollarSign className="w-8 h-8 text-red-600" />
            <div>
              <p className="text-sm text-gray-600">Remaining</p>
              <p className="text-xl font-bold text-red-600">₹{remainingAmount?.toLocaleString('en-IN')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Add Payment Button */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-800">Payment History</h3>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn-primary flex items-center space-x-2"
        >
          <Plus className="w-5 h-5" />
          <span>Add Payment</span>
        </button>
      </div>

      {/* Payments List */}
      {payments.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <CreditCard className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <p>No payments recorded yet</p>
        </div>
      ) : (
        <div className="space-y-4">
          {payments.map((payment, index) => {
            return (
              <motion.div
                key={payment.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white border rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="font-semibold text-gray-800">₹{parseFloat(payment.amount).toLocaleString('en-IN')}</span>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        Paid
                      </span>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-600">
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4" />
                        <span>{format(new Date(payment.paymentDate), 'MMM dd, yyyy')}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <CreditCard className="w-4 h-4" />
                        <span>{payment.paymentMode.replace('_', ' ').toUpperCase()}</span>
                      </div>
                      {payment.transactionReference && (
                        <div className="flex items-center space-x-2">
                          <FileText className="w-4 h-4" />
                          <span>Ref: {payment.transactionReference}</span>
                        </div>
                      )}
                      <div className="text-xs text-gray-500">
                        {payment.id === 'initial' ? 'Initial Booking' : `Payment #${payment.paymentNumber}`}
                      </div>
                    </div>
                    
                    {payment.remarks && (
                      <p className="text-sm text-gray-600 mt-2 italic">{payment.remarks}</p>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Add Payment Modal */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="Add Payment">
        <form onSubmit={handleAddPayment} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Amount <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              value={newPayment.amount}
              onChange={(e) => setNewPayment({ ...newPayment, amount: e.target.value })}
              className="input-field"
              placeholder="Enter amount"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Mode <span className="text-red-500">*</span>
            </label>
            <select
              value={newPayment.paymentMode}
              onChange={(e) => setNewPayment({ ...newPayment, paymentMode: e.target.value })}
              className="input-field"
              required
            >
              <option value="bank_transfer">Bank Transfer</option>
              <option value="cheque">Cheque</option>
              <option value="dd">Demand Draft</option>
              <option value="online">Online Payment</option>
              <option value="cash">Cash</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Transaction Reference
            </label>
            <input
              type="text"
              value={newPayment.transactionReference}
              onChange={(e) => setNewPayment({ ...newPayment, transactionReference: e.target.value })}
              className="input-field"
              placeholder="Transaction/Cheque number"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={newPayment.paymentDate}
              onChange={(e) => setNewPayment({ ...newPayment, paymentDate: e.target.value })}
              className="input-field"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Remarks
            </label>
            <textarea
              value={newPayment.remarks}
              onChange={(e) => setNewPayment({ ...newPayment, remarks: e.target.value })}
              className="input-field"
              rows="3"
              placeholder="Additional notes"
            />
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={() => setShowAddModal(false)}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary flex-1">
              Add Payment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PaymentManagement;
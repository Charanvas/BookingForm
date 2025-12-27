import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  User,
  Mail,
  Phone,
  Calendar
} from 'lucide-react';
import { userAPI } from '../../services/api';
import LoadingSpinner from '../common/LoadingSpinner';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const ApprovalQueue = () => {
  const [pendingUsers, setPendingUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPendingUsers();
  }, []);

  const fetchPendingUsers = async () => {
    try {
      const response = await userAPI.getPendingUsers();
      setPendingUsers(response.data.users);
    } catch (error) {
      toast.error('Failed to fetch pending users');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to approve ${userName}?`)) return;

    try {
      await userAPI.approveUser(userId);
      toast.success('User approved successfully');
      fetchPendingUsers();
    } catch (error) {
      toast.error('Failed to approve user');
    }
  };

  const handleReject = async (userId, userName) => {
    if (!window.confirm(`Are you sure you want to reject ${userName}?`)) return;

    try {
      await userAPI.rejectUser(userId);
      toast.success('User rejected successfully');
      fetchPendingUsers();
    } catch (error) {
      toast.error('Failed to reject user');
    }
  };

  const getRoleBadge = (role) => {
    const badges = {
      user: 'bg-blue-100 text-blue-800',
      channel_partner: 'bg-green-100 text-green-800',
      staff: 'bg-purple-100 text-purple-800',
    };
    return badges[role] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">Approval Queue</h1>
            <p className="text-gray-600 mt-1">Review and approve pending user registrations</p>
          </div>
          <div className="bg-white rounded-xl shadow-md px-6 py-3">
            <div className="flex items-center space-x-3">
              <Clock className="w-6 h-6 text-yellow-600" />
              <div>
                <p className="text-sm text-gray-600">Pending Approvals</p>
                <p className="text-2xl font-bold text-yellow-600">{pendingUsers.length}</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {pendingUsers.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-xl shadow-md p-12 text-center"
        >
          <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
          <h3 className="text-2xl font-semibold text-gray-800 mb-2">All Caught Up!</h3>
          <p className="text-gray-600">There are no pending user approvals at the moment.</p>
        </motion.div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pendingUsers.map((user, index) => (
            <motion.div
              key={user.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="card hover:shadow-2xl transition-shadow"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                    <User className="w-7 h-7 text-primary-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-800">{user.fullName}</h3>
                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-semibold ${getRoleBadge(user.role)}`}>
                      {user.role === 'channel_partner' ? 'Channel Partner' : 
                       user.role === 'staff' ? 'Staff' : 'User/Buyer'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Mail className="w-4 h-4 flex-shrink-0" />
                  <span className="truncate">{user.email}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Phone className="w-4 h-4 flex-shrink-0" />
                  <span>{user.mobile}</span>
                </div>
                {user.alternateEmail && (
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Mail className="w-4 h-4 flex-shrink-0" />
                    <span className="truncate">{user.alternateEmail}</span>
                  </div>
                )}
                {user.alternateMobile && (
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    <Phone className="w-4 h-4 flex-shrink-0" />
                    <span>{user.alternateMobile}</span>
                  </div>
                )}
                {user.reraId && (
                  <div className="flex items-center space-x-2 text-sm">
                    <span className="text-gray-600">RERA ID:</span>
                    <span className="font-semibold text-gray-800">{user.reraId}</span>
                  </div>
                )}
                <div className="flex items-center space-x-2 text-sm text-gray-500 pt-2 border-t">
                  <Calendar className="w-4 h-4" />
                  <span>Registered: {format(new Date(user.createdAt), 'MMM dd, yyyy HH:mm')}</span>
                </div>
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={() => handleApprove(user.id, user.fullName)}
                  className="flex-1 bg-green-600 text-white px-4 py-2.5 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center space-x-2 font-medium"
                >
                  <CheckCircle className="w-5 h-5" />
                  <span>Approve</span>
                </button>
                <button
                  onClick={() => handleReject(user.id, user.fullName)}
                  className="flex-1 bg-red-600 text-white px-4 py-2.5 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center space-x-2 font-medium"
                >
                  <XCircle className="w-5 h-5" />
                  <span>Reject</span>
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ApprovalQueue;
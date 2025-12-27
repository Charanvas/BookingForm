import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Download,
  CheckCircle,
  XCircle,
  Edit,
  Calendar,
  DollarSign,
  Home,
  User,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  FileText
} from 'lucide-react';
import { bookingAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';
import PaymentManagement from './PaymentManagement';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const BookingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('details');

  useEffect(() => {
    fetchBookingDetails();
  }, [id]);

  const fetchBookingDetails = async () => {
    try {
      const response = await bookingAPI.getBookingById(id);
      setBooking(response.data.booking);
    } catch (error) {
      toast.error('Failed to fetch booking details');
      navigate('/bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!window.confirm('Are you sure you want to approve this booking?')) return;

    try {
      await bookingAPI.approveBooking(id);
      toast.success('Booking approved successfully');
      fetchBookingDetails();
    } catch (error) {
      toast.error('Failed to approve booking');
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;

    try {
      await bookingAPI.cancelBooking(id);
      toast.success('Booking cancelled successfully');
      fetchBookingDetails();
    } catch (error) {
      toast.error('Failed to cancel booking');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      approved: 'bg-green-100 text-green-800 border-green-300',
      rejected: 'bg-red-100 text-red-800 border-red-300',
      completed: 'bg-blue-100 text-blue-800 border-blue-300',
      cancelled: 'bg-gray-100 text-gray-800 border-gray-300',
    };
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-300';
  };

  if (loading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!booking) {
    return null;
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <button
          onClick={() => navigate('/bookings')}
          className="flex items-center space-x-2 text-gray-600 hover:text-gray-800 mb-4"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Bookings</span>
        </button>

        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              Booking Details
            </h1>
            <p className="text-gray-600">
              Booking Number: <span className="font-semibold text-primary-600">{booking.bookingNumber}</span>
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <span className={`px-4 py-2 rounded-lg border-2 font-semibold ${getStatusColor(booking.status)}`}>
              {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
            </span>

            {user?.role === 'admin' && booking.status === 'pending' && (
              <>
                <button
                  onClick={handleApprove}
                  className="btn-primary flex items-center space-x-2"
                >
                  <CheckCircle className="w-5 h-5" />
                  <span>Approve</span>
                </button>
              </>
            )}

            {(user?.role === 'admin' || booking.userId === user?.id) && 
             !['cancelled', 'completed'].includes(booking.status) && (
              <button
                onClick={handleCancel}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2"
              >
                <XCircle className="w-5 h-5" />
                <span>Cancel</span>
              </button>
            )}

            <button className="btn-secondary flex items-center space-x-2">
              <Download className="w-5 h-5" />
              <span>Download</span>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 mt-6 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab('details')}
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              activeTab === 'details'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Booking Details
          </button>
          <button
            onClick={() => setActiveTab('payments')}
            className={`px-4 py-2 rounded-md font-medium transition-colors ${
              activeTab === 'payments'
                ? 'bg-white text-primary-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-800'
            }`}
          >
            Payment Management
          </button>
        </div>
      </motion.div>

      {/* Tab Content */}
      {activeTab === 'details' && (
        <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Applicant Information */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="card"
          >
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800">Applicant Information</h3>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <InfoItem label="Full Name" value={`${booking.applicantTitle} ${booking.applicantFullName}`} />
              <InfoItem label="Parent/Spouse Name" value={booking.applicantParentSpouseName} />
              <InfoItem label="Date of Birth" value={format(new Date(booking.applicantDOB), 'MMM dd, yyyy')} />
              <InfoItem label="Age" value={`${booking.applicantAge} years`} />
              <InfoItem 
                label="Mobile" 
                value={booking.applicantMobile} 
                icon={<Phone className="w-4 h-4" />}
              />
              <InfoItem label="Alternate Mobile" value={booking.applicantAlternateMobile} />
              <InfoItem 
                label="Email" 
                value={booking.applicantEmail}
                icon={<Mail className="w-4 h-4" />}
              />
              <InfoItem label="Alternate Email" value={booking.applicantAlternateEmail} />
              <InfoItem label="PAN" value={booking.applicantPAN} />
              <InfoItem label="Aadhaar" value={booking.applicantAadhaar} />
              <InfoItem label="Occupation" value={booking.applicantOccupationType} />
              <InfoItem label="Organization" value={booking.applicantOrganization} />
              <InfoItem label="Designation" value={booking.applicantDesignation} />
            </div>

            {booking.applicantAddress && (
              <div className="mt-6 pt-6 border-t">
                <div className="flex items-center space-x-2 mb-3">
                  <MapPin className="w-5 h-5 text-gray-600" />
                  <h4 className="font-semibold text-gray-800">Address</h4>
                </div>
                <p className="text-gray-700">
                  {booking.applicantAddress.street}, {booking.applicantAddress.city},<br />
                  {booking.applicantAddress.state}, {booking.applicantAddress.country} - {booking.applicantAddress.pincode}
                </p>
              </div>
            )}
          </motion.div>

          {/* Co-Applicant Information */}
          {booking.coApplicant && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="card"
            >
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-semibold text-gray-800">Co-Applicant Information</h3>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <InfoItem label="Full Name" value={`${booking.coApplicant.title} ${booking.coApplicant.fullName}`} />
                <InfoItem label="Parent/Spouse Name" value={booking.coApplicant.parentSpouseName} />
                <InfoItem label="Date of Birth" value={booking.coApplicant.dob ? format(new Date(booking.coApplicant.dob), 'MMM dd, yyyy') : '-'} />
                <InfoItem label="Mobile" value={booking.coApplicant.mobile} />
                <InfoItem label="Email" value={booking.coApplicant.email} />
                <InfoItem label="PAN" value={booking.coApplicant.pan} />
                <InfoItem label="Aadhaar" value={booking.coApplicant.aadhaar} />
              </div>
            </motion.div>
          )}

          {/* Property Details */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="card"
          >
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <Home className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800">Property Details</h3>
            </div>

            {booking.property && (
              <div className="grid md:grid-cols-2 gap-6">
                <InfoItem label="Project Name" value={booking.property.projectName} />
                <InfoItem label="Tower/Block" value={`${booking.property.tower} ${booking.property.block || ''}`} />
                <InfoItem label="Floor" value={booking.property.floor} />
                <InfoItem label="Apartment No" value={booking.property.apartmentNo} />
                <InfoItem label="Facing" value={booking.property.facing} />
                <InfoItem label="Saleable Area" value={`${booking.property.saleableArea} sq.ft`} />
                <InfoItem label="Carpet Area" value={`${booking.property.carpetArea} sq.ft`} />
                <InfoItem label="Car Parking" value={booking.property.carParkingCount} />
              </div>
            )}
          </motion.div>

          {/* Payment Details */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="card"
          >
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800">Payment Information</h3>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <InfoItem label="Booking Amount" value={`₹${parseFloat(booking.bookingAmount).toLocaleString('en-IN')}`} />
              <InfoItem label="Payment Mode" value={booking.paymentMode.replace('_', ' ').toUpperCase()} />
              <InfoItem label="Transaction Reference" value={booking.transactionReference || '-'} />
              <InfoItem label="Due Date" value={booking.dueDate ? format(new Date(booking.dueDate), 'MMM dd, yyyy') : '-'} />
              <InfoItem label="Finance Mode" value={booking.financeMode.replace('_', ' ').toUpperCase()} />
              <InfoItem label="Preferred Bank" value={booking.preferredBank || '-'} />
              <InfoItem label="Purchase Purpose" value={booking.purchasePurpose.replace('_', ' ').toUpperCase()} />
            </div>
          </motion.div>

          {/* Source Information */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="card"
          >
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                <FileText className="w-6 h-6 text-orange-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800">Source Information</h3>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <InfoItem label="Marketing Source" value={booking.marketingSource || '-'} />
              <InfoItem label="Channel Partner" value={booking.channelPartner?.fullName || '-'} />
              <InfoItem label="Channel Partner RERA ID" value={booking.channelPartnerReraId || '-'} />
              {booking.referralDetails && (
                <div className="md:col-span-2">
                  <InfoItem label="Referral Details" value={booking.referralDetails} />
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Pricing Summary */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="card sticky top-6"
          >
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800">Pricing Summary</h3>
            </div>

            <div className="space-y-3">
              <PriceItem label="Base Price" amount={booking.basePrice} />
              <PriceItem label="Floor Rise Charges" amount={booking.floorRiseCharges} />
              <PriceItem label="Facing Charges" amount={booking.facingCharges} />
              <PriceItem label="Premium View Charges" amount={booking.premiumViewCharges} />
              <PriceItem label="Amenities Charges" amount={booking.amenitiesCharges} />
              <PriceItem label="Club Membership" amount={booking.clubMembership} />
              <PriceItem label="Legal Charges" amount={booking.legalCharges} />
              
              <div className="border-t-2 border-gray-300 pt-3">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-800">Total Sale Consideration</span>
                  <span className="text-2xl font-bold text-primary-600">
                    ₹{parseFloat(booking.totalSaleConsideration).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="bg-blue-50 rounded-lg p-4 mt-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-700">Initial Booking Amount</span>
                  <span className="font-semibold text-blue-600">
                    ₹{parseFloat(booking.bookingAmount).toLocaleString('en-IN')}
                  </span>
                </div>
                {booking.Payments && booking.Payments.length > 0 && (
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-700">Additional Payments</span>
                    <span className="font-semibold text-green-600">
                      ₹{booking.Payments.reduce((sum, payment) => sum + parseFloat(payment.amount), 0).toLocaleString('en-IN')}
                    </span>
                  </div>
                )}
                <div className="flex justify-between items-center mb-2 border-t pt-2">
                  <span className="text-sm text-gray-700 font-semibold">Total Paid</span>
                  <span className="font-bold text-green-600">
                    ₹{(parseFloat(booking.bookingAmount) + (booking.Payments ? booking.Payments.reduce((sum, payment) => sum + parseFloat(payment.amount), 0) : 0)).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">Remaining Amount</span>
                  <span className="font-semibold text-red-600">
                    ₹{(parseFloat(booking.totalSaleConsideration) - parseFloat(booking.bookingAmount) - (booking.Payments ? booking.Payments.reduce((sum, payment) => sum + parseFloat(payment.amount), 0) : 0)).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Timeline */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="card"
          >
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800">Timeline</h3>
            </div>

            <div className="space-y-4">
              <TimelineItem
                label="Booking Created"
                date={format(new Date(booking.createdAt), 'MMM dd, yyyy HH:mm')}
              />
              {booking.signatureDate && (
                <TimelineItem
                  label="Signed"
                  date={format(new Date(booking.signatureDate), 'MMM dd, yyyy')}
                  place={booking.signaturePlace}
                />
              )}
              <TimelineItem
                label="Last Updated"
                date={format(new Date(booking.updatedAt), 'MMM dd, yyyy HH:mm')}
              />
            </div>
          </motion.div>

          {/* Legal Compliance */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="card"
          >
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                <FileText className="w-6 h-6 text-yellow-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800">Legal Compliance</h3>
            </div>

            <div className="space-y-3">
              <ComplianceItem label="Terms & Conditions" accepted={booking.termsAccepted} />
              <ComplianceItem label="GST Acknowledged" accepted={booking.gstAcknowledged} />
              <ComplianceItem label="TDS Acknowledged" accepted={booking.tdsAcknowledged} />
              <ComplianceItem label="Cancellation Policy" accepted={booking.cancellationPolicyAccepted} />
              <ComplianceItem label="Maintenance Charges" accepted={booking.maintenanceChargesAcknowledged} />
            </div>
          </motion.div>
        </div>
      </div>
      )}

      {/* Payment Management Tab */}
      {activeTab === 'payments' && (
        <div className="mt-6">
          <PaymentManagement 
            bookingId={booking.id}
            totalAmount={parseFloat(booking.totalSaleConsideration)}
            onPaymentUpdate={fetchBookingDetails}
          />
        </div>
      )}
    </div>
  );
};

// Helper Components
const InfoItem = ({ label, value, icon }) => (
  <div>
    <p className="text-sm text-gray-600 mb-1">{label}</p>
    <div className="flex items-center space-x-2">
      {icon}
      <p className="font-medium text-gray-800">{value || '-'}</p>
    </div>
  </div>
);

const PriceItem = ({ label, amount }) => {
  if (!amount || parseFloat(amount) === 0) return null;
  
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-gray-700">{label}</span>
      <span className="font-semibold text-gray-800">
        ₹{parseFloat(amount).toLocaleString('en-IN')}
      </span>
    </div>
  );
};

const TimelineItem = ({ label, date, place }) => (
  <div className="flex items-start space-x-3">
    <div className="w-2 h-2 bg-primary-600 rounded-full mt-2"></div>
    <div>
      <p className="font-medium text-gray-800">{label}</p>
      <p className="text-sm text-gray-600">{date}</p>
      {place && <p className="text-xs text-gray-500">{place}</p>}
    </div>
  </div>
);

const ComplianceItem = ({ label, accepted }) => (
  <div className="flex items-center justify-between">
    <span className="text-sm text-gray-700">{label}</span>
    {accepted ? (
      <CheckCircle className="w-5 h-5 text-green-600" />
    ) : (
      <XCircle className="w-5 h-5 text-red-600" />
    )}
  </div>
);

export default BookingDetails;
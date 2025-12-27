import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { 
  ChevronRight, 
  ChevronLeft, 
  Check, 
  User, 
  Home, 
  DollarSign, 
  FileText,
  Save,
  Filter,
  RotateCcw,
  AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';
import { bookingAPI, propertyAPI, userAPI } from '../../services/api';

const BookingForm = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [properties, setProperties] = useState([]);
  const [filteredProperties, setFilteredProperties] = useState([]);
  const [projectNames, setProjectNames] = useState([]);
  const [selectedProject, setSelectedProject] = useState('');
  const [channelPartners, setChannelPartners] = useState([]);
  const [staffMembers, setStaffMembers] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showRestoreDialog, setShowRestoreDialog] = useState(false);
  
  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    defaultValues: {
      // Applicant Information
      applicantTitle: 'Mr',
      applicantFullName: '',
      applicantParentSpouseName: '',
      applicantDOB: '',
      applicantMobile: '',
      applicantAlternateMobile: '',
      applicantEmail: '',
      applicantAlternateEmail: '',
      applicantPAN: '',
      applicantAadhaar: '',
      // Address
      street: '',
      city: '',
      state: '',
      country: 'India',
      pincode: '',
      // Property Selection
      propertyId: '',
      // Pricing
      basePricePerSqft: 0,
      basePrice: 0,
      floorRiseCharges: 0,
      facingCharges: 0,
      premiumViewCharges: 0,
      floorRiseChargesPerSqft: 0,
      facingChargesPerSqft: 0,
      premiumViewChargesPerSqft: 0,
      amenitiesCharges: 0,
      amenitiesChargesPerSqft: 0,
      clubMembership: 0,
      clubMembershipPerSqft: 0,
      legalCharges: 0,
      legalChargesPerSqft: 0,
      additionalCharges: 0,
      totalSaleConsideration: 0,
      // Payment
      bookingAmount: 0,
      paymentMode: 'bank_transfer',
      transactionReference: '',
      dueDate: '',
      // Finance
      financeMode: 'own_funds',
      preferredBank: '',
      purchasePurpose: 'own_use',
      // Source
      marketingSource: '',
      referralDetails: '',
      channelPartnerId: '',
      channelPartnerReraId: '',
      staffId: '',
      // Legal
      termsAccepted: false,
      gstAcknowledged: false,
      tdsAcknowledged: false,
      cancellationPolicyAccepted: false,
      maintenanceChargesAcknowledged: false,
      // Signature
      signaturePlace: '',
      // Co-Applicant
      hasCoApplicant: false,
    }
  });

  const watchPropertyId = watch('propertyId');
  const watchChannelPartnerId = watch('channelPartnerId');
  const watchStaffId = watch('staffId');
  const watchHasCoApplicant = watch('hasCoApplicant');
  const watchFinanceMode = watch('financeMode');
  const watchBookingAmount = watch('bookingAmount');
  const watchTotalSale = watch('totalSaleConsideration');

  // Form persistence (simplified)
  const saveToStorage = (data) => {
    try {
      localStorage.setItem('booking_form_draft', JSON.stringify(data));
    } catch (e) {}
  };

  const loadFromStorage = () => {
    try {
      const saved = localStorage.getItem('booking_form_draft');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  };

  const clearStorage = () => {
    try {
      localStorage.removeItem('booking_form_draft');
    } catch (e) {}
  };

  const hasSavedData = () => {
    return localStorage.getItem('booking_form_draft') !== null;
  };

  useEffect(() => {
    if (hasSavedData()) {
      setShowRestoreDialog(true);
    }
    fetchData();
  }, []);

  // Auto-save form data
  useEffect(() => {
    const subscription = watch((data) => {
      if (data.applicantFullName || data.applicantEmail || data.propertyId) {
        saveToStorage(data);
      }
    });
    return () => subscription.unsubscribe();
  }, [watch]);

  useEffect(() => {
    if (watchPropertyId) {
      const property = properties.find(p => p.id === watchPropertyId);
      setSelectedProperty(property);
      if (property) {
        calculateTotal(property);
      }
    } else {
      setSelectedProperty(null);
    }
  }, [watchPropertyId, properties]);

  useEffect(() => {
    if (watchChannelPartnerId) {
      const cp = channelPartners.find(c => c.id === watchChannelPartnerId);
      if (cp) {
        setValue('channelPartnerReraId', cp.reraId || '');
      }
    }
  }, [watchChannelPartnerId, channelPartners]);

  const handleRestoreForm = () => {
    const savedData = loadFromStorage();
    if (savedData) {
      Object.keys(savedData).forEach(key => {
        setValue(key, savedData[key]);
      });
      toast.success('Form data restored successfully');
    }
    setShowRestoreDialog(false);
  };

  const handleDiscardSaved = () => {
    clearStorage();
    setShowRestoreDialog(false);
  };

  // Filter properties by project
  useEffect(() => {
    if (selectedProject) {
      const filtered = properties.filter(p => p.projectName === selectedProject);
      setFilteredProperties(filtered);
      // Reset property selection if current selection is not in filtered list
      if (watchPropertyId) {
        const isInFiltered = filtered.some(p => p.id === watchPropertyId);
        if (!isInFiltered) {
          setValue('propertyId', '');
        }
      }
    } else {
      setFilteredProperties(properties);
    }
  }, [selectedProject, properties, watchPropertyId]);

  const fetchData = async () => {
    try {
      const [propertiesRes, channelPartnersRes, staffRes, projectsRes] = await Promise.all([
        propertyAPI.getAvailableProperties(),
        userAPI.getChannelPartners(),
        userAPI.getStaffMembers(),
        propertyAPI.getProjectNames()
      ]);
      setProperties(propertiesRes.data.properties);
      setFilteredProperties(propertiesRes.data.properties);
      setChannelPartners(channelPartnersRes.data.channelPartners);
      setStaffMembers(staffRes.data.staffMembers);
      setProjectNames(projectsRes.data.projectNames);
    } catch (error) {
      toast.error('Failed to load form data');
    }
  };

  const calculateTotal = (property) => {
    const saleableArea = parseFloat(property.saleableArea);
    const basePricePerSqft = parseFloat(property.basePricePerSqft);
    const floorRiseCharges = parseFloat(property.floorRiseCharges || 0);
    const facingChargesPerSqft = parseFloat(property.facingChargesPerSqft || 0);
    const premiumViewChargesPerSqft = parseFloat(property.premiumViewChargesPerSqft || 0);
    const amenitiesChargesPerSqft = parseFloat(property.amenitiesCharges || 0) / saleableArea;
    const clubMembershipPerSqft = parseFloat(property.clubMembership || 0) / saleableArea;
    const legalChargesPerSqft = parseFloat(property.legalCharges || 0) / saleableArea;
    const additionalCharge = parseFloat(property.additionalCharges || 0);

    setValue('basePricePerSqft', basePricePerSqft);
    setValue('floorRiseCharges', floorRiseCharges);
    setValue('facingChargesPerSqft', facingChargesPerSqft);
    setValue('premiumViewChargesPerSqft', premiumViewChargesPerSqft);
    setValue('amenitiesChargesPerSqft', amenitiesChargesPerSqft);
    setValue('clubMembershipPerSqft', clubMembershipPerSqft);
    setValue('legalChargesPerSqft', legalChargesPerSqft);

    const basePrice = basePricePerSqft * saleableArea;
    const facingTotal = facingChargesPerSqft * saleableArea;
    const premiumViewTotal = premiumViewChargesPerSqft * saleableArea;
    const amenitiesTotal = amenitiesChargesPerSqft * saleableArea;
    const clubMembershipTotal = clubMembershipPerSqft * saleableArea;
    const legalTotal = legalChargesPerSqft * saleableArea;
    const additionalCharges = additionalCharge/1000;
    
    setValue('basePrice', basePrice);
    setValue('facingCharges', facingTotal);
    setValue('premiumViewCharges', premiumViewTotal);
    setValue('amenitiesCharges', amenitiesTotal);
    setValue('clubMembership', clubMembershipTotal);
    setValue('legalCharges', legalTotal);
    setValue('additionalCharges', additionalCharges);

    const total = basePrice + floorRiseCharges + facingTotal + premiumViewTotal + amenitiesTotal + clubMembershipTotal + legalTotal + additionalCharges;
    setValue('totalSaleConsideration', total);
  };

  const steps = [
    { number: 1, title: 'Applicant Info', icon: User },
    { number: 2, title: 'Property Selection', icon: Home },
    { number: 3, title: 'Pricing & Payment', icon: DollarSign },
    { number: 4, title: 'Legal & Signature', icon: FileText },
  ];

 const nextStep = () => {
  // Validate applicant info on step 1
  if (currentStep === 1) {
    const requiredFields = [
      'applicantFullName',
      'applicantDOB',
      'applicantMobile',
      'applicantEmail',
      'applicantPAN',
      'applicantAadhaar',
      'street',
      'city',
      'state',
      'pincode'
    ];
    
    const emptyFields = requiredFields.filter(field => {
      const value = watch(field);
      return !value || value === '';
    });
    
    if (emptyFields.length > 0) {
      toast.error('Please fill all required fields in Applicant Information');
      return;
    }
  }

  // Validate property selection on step 2
  if (currentStep === 2) {
    if (!watchPropertyId) {
      toast.error('Please select a property before proceeding');
      return;
    }
  }

  // Validate booking amount on step 3
  if (currentStep === 3) {
    if (!watchBookingAmount || parseFloat(watchBookingAmount) <= 0) {
      toast.error('Please enter a valid booking amount');
      return;
    }
    if (parseFloat(watchBookingAmount) > parseFloat(watchTotalSale)) {
      toast.error('Booking amount cannot exceed total sale consideration');
      return;
    }
  }

  // Validate legal acceptance on step 4
  if (currentStep === 4) {
    const termsAccepted = watch('termsAccepted');
    const gstAcknowledged = watch('gstAcknowledged');
    const tdsAcknowledged = watch('tdsAcknowledged');
    const cancellationPolicyAccepted = watch('cancellationPolicyAccepted');
    const maintenanceChargesAcknowledged = watch('maintenanceChargesAcknowledged');
    
    if (!termsAccepted || !gstAcknowledged || !tdsAcknowledged || 
        !cancellationPolicyAccepted || !maintenanceChargesAcknowledged) {
      toast.error('Please accept all terms and conditions');
      return;
    }
    
    if (!watch('signaturePlace')) {
      toast.error('Please provide place of signing');
      return;
    }
  }

  if (currentStep < steps.length) {
    setCurrentStep(currentStep + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
};

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      console.log('📝 Form data before processing:', data);

      // Validate required fields
      if (!data.propertyId) {
        toast.error('Please select a property');
        setLoading(false);
        return;
      }

      if (!data.applicantFullName || !data.applicantEmail || !data.applicantMobile) {
        toast.error('Please fill all required applicant information');
        setLoading(false);
        return;
      }

      if (!data.applicantDOB || !data.applicantPAN || !data.applicantAadhaar) {
        toast.error('Please provide DOB, PAN, and Aadhaar');
        setLoading(false);
        return;
      }

      if (!data.street || !data.city || !data.state || !data.pincode) {
        toast.error('Please provide complete address');
        setLoading(false);
        return;
      }

      if (!data.signaturePlace) {
        toast.error('Please provide place of signing');
        setLoading(false);
        return;
      }

      // Prepare booking data
      const bookingData = {
        // Applicant Information
        applicantTitle: data.applicantTitle || 'Mr',
        applicantFullName: data.applicantFullName.trim(),
        applicantParentSpouseName: data.applicantParentSpouseName?.trim() || null,
        applicantDOB: data.applicantDOB,
        applicantMobile: data.applicantMobile.trim(),
        applicantAlternateMobile: data.applicantAlternateMobile?.trim() || null,
        applicantEmail: data.applicantEmail.trim(),
        applicantAlternateEmail: data.applicantAlternateEmail?.trim() || null,
        applicantPAN: data.applicantPAN.trim().toUpperCase(),
        applicantAadhaar: data.applicantAadhaar.trim(),
        applicantOccupationType: data.applicantOccupationType?.trim() || null,
        applicantOrganization: data.applicantOrganization?.trim() || null,
        applicantDesignation: data.applicantDesignation?.trim() || null,
        
        // Address
        applicantAddress: {
          street: data.street.trim(),
          city: data.city.trim(),
          state: data.state.trim(),
          country: data.country || 'India',
          pincode: data.pincode.trim()
        },

        // Property
        propertyId: data.propertyId,

        // Pricing
        basePrice: parseFloat(data.basePrice) || 0,
        floorRiseCharges: parseFloat(data.floorRiseCharges) || 0,
        facingCharges: parseFloat(data.facingCharges) || 0,
        premiumViewCharges: parseFloat(data.premiumViewCharges) || 0,
        amenitiesCharges: parseFloat(data.amenitiesCharges) || 0,
        clubMembership: parseFloat(data.clubMembership) || 0,
        legalCharges: parseFloat(data.legalCharges) || 0,
        totalSaleConsideration: parseFloat(data.totalSaleConsideration) || 0,

        // Payment
        bookingAmount: parseFloat(data.bookingAmount) || 0,
        paymentMode: data.paymentMode || 'bank_transfer',
        transactionReference: data.transactionReference?.trim() || null,
        dueDate: data.dueDate || null,

        // Finance
        financeMode: data.financeMode || 'own_funds',
        preferredBank: data.preferredBank?.trim() || null,
        purchasePurpose: data.purchasePurpose || 'own_use',

        // Source
        marketingSource: data.marketingSource?.trim() || null,
        referralDetails: data.referralDetails?.trim() || null,
        channelPartnerId: data.channelPartnerId || null,
        channelPartnerReraId: data.channelPartnerReraId?.trim() || null,
        staffId: data.staffId || null,

        // Legal
        termsAccepted: Boolean(data.termsAccepted),
        gstAcknowledged: Boolean(data.gstAcknowledged),
        tdsAcknowledged: Boolean(data.tdsAcknowledged),
        cancellationPolicyAccepted: Boolean(data.cancellationPolicyAccepted),
        maintenanceChargesAcknowledged: Boolean(data.maintenanceChargesAcknowledged),

        // Signature
        signaturePlace: data.signaturePlace.trim(),
        signatureDate: new Date().toISOString().split('T')[0],
        applicantSignature: 'digital_signature'
      };

      // Handle co-applicant
      if (data.hasCoApplicant && data.coApplicantFullName?.trim()) {
        bookingData.coApplicant = {
          title: data.coApplicantTitle || 'Mr',
          fullName: data.coApplicantFullName.trim(),
          parentSpouseName: data.coApplicantParentSpouseName?.trim() || null,
          dob: data.coApplicantDOB || null,
          mobile: data.coApplicantMobile?.trim() || null,
          email: data.coApplicantEmail?.trim() || null,
          pan: data.coApplicantPAN?.trim().toUpperCase() || null,
          aadhaar: data.coApplicantAadhaar?.trim() || null
        };
      }

      console.log('✅ Processed booking data:', bookingData);

      const response = await bookingAPI.createBooking(bookingData);
      clearStorage(); // Clear saved data on successful submission
      toast.success('Booking created successfully!');
      navigate(`/bookings/${response.data.booking.id}`);
    } catch (error) {
      console.error('❌ Booking error:', error);
      console.error('Error response:', error.response?.data);
      
      const errorMessage = error.response?.data?.error || 
                          error.response?.data?.details || 
                          'Failed to create booking';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Restore Form Dialog */}
      {showRestoreDialog && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-xl p-6 max-w-md mx-4"
          >
            <div className="flex items-center space-x-3 mb-4">
              <RotateCcw className="w-6 h-6 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-800">Restore Previous Progress</h3>
            </div>
            <p className="text-gray-600 mb-6">
              We found a previously saved booking form. Would you like to restore your progress?
            </p>
            <div className="flex space-x-3">
              <button
                onClick={handleDiscardSaved}
                className="btn-secondary flex-1"
              >
                Start Fresh
              </button>
              <button
                onClick={handleRestoreForm}
                className="btn-primary flex-1"
              >
                Restore Progress
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Property Booking Form</h1>
        <p className="text-gray-600">Complete the form below to book your property</p>
      </motion.div>

      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {steps.map((step, index) => (
            <React.Fragment key={step.number}>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="flex flex-col items-center"
              >
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 ${
                    currentStep >= step.number
                      ? 'bg-primary-600 text-white shadow-lg'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {currentStep > step.number ? (
                    <Check className="w-6 h-6" />
                  ) : (
                    <step.icon className="w-6 h-6" />
                  )}
                </div>
                <p
                  className={`mt-2 text-sm font-medium ${
                    currentStep >= step.number ? 'text-primary-600' : 'text-gray-500'
                  }`}
                >
                  {step.title}
                </p>
              </motion.div>
              {index < steps.length - 1 && (
                <div
                  className={`flex-1 h-1 mx-4 rounded transition-all duration-300 ${
                    currentStep > step.number ? 'bg-primary-600' : 'bg-gray-200'
                  }`}
                />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Form Content */}
      <form onSubmit={handleSubmit(onSubmit)}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStep}
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -50, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="card"
          >
            {currentStep === 1 && (
              <ApplicantInfoStep 
                register={register} 
                errors={errors} 
                watch={watch}
                setValue={setValue}
              />
            )}
            {currentStep === 2 && (
              <PropertySelectionStep 
                register={register} 
                errors={errors}
                properties={filteredProperties}
                allProperties={properties}
                selectedProperty={selectedProperty}
                projectNames={projectNames}
                selectedProject={selectedProject}
                setSelectedProject={setSelectedProject}
              />
            )}
            {currentStep === 3 && (
              <PricingPaymentStep 
                register={register} 
                errors={errors}
                watch={watch}
                setValue={setValue}
                selectedProperty={selectedProperty}
                channelPartners={channelPartners}
                staffMembers={staffMembers}
              />
            )}
            {currentStep === 4 && (
              <LegalSignatureStep 
                register={register} 
                errors={errors}
              />
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-8">
          {currentStep > 1 && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={prevStep}
              className="btn-secondary flex items-center space-x-2"
            >
              <ChevronLeft className="w-5 h-5" />
              <span>Previous</span>
            </motion.button>
          )}

          <div className="ml-auto">
            {currentStep < steps.length ? (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="button"
                onClick={nextStep}
                className="btn-primary flex items-center space-x-2"
              >
                <span>Next</span>
                <ChevronRight className="w-5 h-5" />
              </motion.button>
            ) : (
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                type="submit"
                disabled={loading}
                className="btn-primary flex items-center space-x-2"
              >
                <Save className="w-5 h-5" />
                <span>{loading ? 'Submitting...' : 'Submit Booking'}</span>
              </motion.button>
            )}
          </div>
        </div>
      </form>
    </div>
  );
};

// Step Components
const ApplicantInfoStep = ({ register, errors, watch, setValue }) => {
  const hasCoApplicant = watch('hasCoApplicant');

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold text-gray-800 border-b pb-3">
        Applicant Information
      </h3>

      <div className="grid md:grid-cols-3 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Title <span className="text-red-500">*</span>
          </label>
          <select {...register('applicantTitle', { required: true })} className="input-field">
            <option value="Mr">Mr</option>
            <option value="Mrs">Mrs</option>
            <option value="Ms">Ms</option>
            <option value="Dr">Dr</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Full Name <span className="text-red-500">*</span>
          </label>
          <input
            {...register('applicantFullName', { required: 'Full name is required' })}
            className="input-field"
            placeholder="Enter full name"
          />
          {errors.applicantFullName && (
            <p className="text-red-500 text-sm mt-1">{errors.applicantFullName.message}</p>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Parent/Spouse Name
          </label>
          <input
            {...register('applicantParentSpouseName')}
            className="input-field"
            placeholder="Enter parent/spouse name"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Date of Birth <span className="text-red-500">*</span>
          </label>
          <input
            type="date"
            {...register('applicantDOB', { required: 'DOB is required' })}
            className="input-field"
            max={new Date().toISOString().split('T')[0]}
          />
          {errors.applicantDOB && (
            <p className="text-red-500 text-sm mt-1">{errors.applicantDOB.message}</p>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Mobile Number <span className="text-red-500">*</span>
          </label>
          <input
            type="tel"
            {...register('applicantMobile', { 
              required: 'Mobile is required',
              pattern: {
                value: /^[0-9]{10}$/,
                message: 'Invalid mobile number (10 digits required)'
              }
            })}
            className="input-field"
            placeholder="9876543210"
            maxLength={10}
          />
          {errors.applicantMobile && (
            <p className="text-red-500 text-sm mt-1">{errors.applicantMobile.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Alternate Mobile
          </label>
          <input
            type="tel"
            {...register('applicantAlternateMobile', {
              pattern: {
                value: /^[0-9]{10}$/,
                message: 'Invalid mobile number'
              }
            })}
            className="input-field"
            placeholder="9876543210"
            maxLength={10}
          />
          {errors.applicantAlternateMobile && (
            <p className="text-red-500 text-sm mt-1">{errors.applicantAlternateMobile.message}</p>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            {...register('applicantEmail', { 
              required: 'Email is required',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address'
              }
            })}
            className="input-field"
            placeholder="you@example.com"
          />
          {errors.applicantEmail && (
            <p className="text-red-500 text-sm mt-1">{errors.applicantEmail.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Alternate Email
          </label>
          <input
            type="email"
            {...register('applicantAlternateEmail', {
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Invalid email address'
              }
            })}
            className="input-field"
            placeholder="alternate@example.com"
          />
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            PAN Number <span className="text-red-500">*</span>
          </label>
          <input
            {...register('applicantPAN', { 
              required: 'PAN is required',
              pattern: {
                value: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
                message: 'Invalid PAN format (e.g., ABCDE1234F)'
              }
            })}
            className="input-field uppercase"
            placeholder="ABCDE1234F"
            maxLength={10}
          />
          {errors.applicantPAN && (
            <p className="text-red-500 text-sm mt-1">{errors.applicantPAN.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Aadhaar Number <span className="text-red-500">*</span>
          </label>
          <input
            {...register('applicantAadhaar', { 
              required: 'Aadhaar is required',
              pattern: {
                value: /^[0-9]{12}$/,
                message: 'Invalid Aadhaar number (12 digits required)'
              }
            })}
            className="input-field"
            placeholder="123456789012"
            maxLength={12}
          />
          {errors.applicantAadhaar && (
            <p className="text-red-500 text-sm mt-1">{errors.applicantAadhaar.message}</p>
          )}
        </div>
      </div>

      <h4 className="text-lg font-semibold text-gray-800 mt-8 mb-4">Address Details</h4>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Street Address <span className="text-red-500">*</span>
          </label>
          <input
            {...register('street', { required: 'Street address is required' })}
            className="input-field"
            placeholder="Building, Street"
          />
          {errors.street && (
            <p className="text-red-500 text-sm mt-1">{errors.street.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            City <span className="text-red-500">*</span>
          </label>
          <input
            {...register('city', { required: 'City is required' })}
            className="input-field"
            placeholder="City"
          />
          {errors.city && (
            <p className="text-red-500 text-sm mt-1">{errors.city.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            State <span className="text-red-500">*</span>
          </label>
          <input
            {...register('state', { required: 'State is required' })}
            className="input-field"
            placeholder="State"
          />
          {errors.state && (
            <p className="text-red-500 text-sm mt-1">{errors.state.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Country <span className="text-red-500">*</span>
          </label>
          <input
            {...register('country', { required: 'Country is required' })}
            className="input-field"
            placeholder="Country"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Pincode <span className="text-red-500">*</span>
          </label>
          <input
            {...register('pincode', { 
              required: 'Pincode is required',
              pattern: {
                value: /^[0-9]{6}$/,
                message: 'Invalid pincode (6 digits required)'
              }
            })}
            className="input-field"
            placeholder="400001"
            maxLength={6}
          />
          {errors.pincode && (
            <p className="text-red-500 text-sm mt-1">{errors.pincode.message}</p>
          )}
        </div>
      </div>

      {/* Co-Applicant Section */}
      <div className="mt-8 pt-8 border-t">
        <div className="flex items-center space-x-3 mb-6">
          <input
            type="checkbox"
            {...register('hasCoApplicant')}
            className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
          />
          <label className="text-lg font-semibold text-gray-800">
            Add Co-Applicant
          </label>
        </div>

        {hasCoApplicant && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-6"
          >
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title
                </label>
                <select {...register('coApplicantTitle')} className="input-field">
                  <option value="Mr">Mr</option>
                  <option value="Mrs">Mrs</option>
                  <option value="Ms">Ms</option>
                  <option value="Dr">Dr</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Full Name
                </label>
                <input
                  {...register('coApplicantFullName')}
                  className="input-field"
                  placeholder="Enter full name"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Parent/Spouse Name
                </label>
                <input
                  {...register('coApplicantParentSpouseName')}
                  className="input-field"
                  placeholder="Enter parent/spouse name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Date of Birth
                </label>
                <input
                  type="date"
                  {...register('coApplicantDOB')}
                  className="input-field"
                  max={new Date().toISOString().split('T')[0]}
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  {...register('coApplicantMobile', {
                    pattern: {
                      value: /^[0-9]{10}$/,
                      message: 'Invalid mobile number'
                    }
                  })}
                  className="input-field"
                  placeholder="9876543210"
                  maxLength={10}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  {...register('coApplicantEmail', {
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email address'
                    }
                  })}
                  className="input-field"
                  placeholder="email@example.com"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  PAN Number
                </label>
                <input
                  {...register('coApplicantPAN', {
                    pattern: {
                      value: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
                      message: 'Invalid PAN format'
                    }
                  })}
                  className="input-field uppercase"
                  placeholder="ABCDE1234F"
                  maxLength={10}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Aadhaar Number
                </label>
                <input
                  {...register('coApplicantAadhaar', {
                    pattern: {
                      value: /^[0-9]{12}$/,
                      message: 'Invalid Aadhaar number'
                    }
                  })}
                  className="input-field"
                  placeholder="123456789012"
                  maxLength={12}
                />
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

const PropertySelectionStep = ({ register, errors, properties, allProperties, selectedProperty, projectNames, selectedProject, setSelectedProject }) => {
  const [showAddProperty, setShowAddProperty] = useState(false);
  const [newProperty, setNewProperty] = useState({
    projectName: selectedProject || '',
    tower: '',
    block: '',
    floor: '',
    apartmentNo: '',
    facing: '',
    saleableArea: '',
    carpetArea: '',
    carParkingCount: 0,
    basePricePerSqft: '',
    floorRiseChargesPerSqft: 0,
    facingChargesPerSqft: 0,
    premiumViewChargesPerSqft: 0,
    amenitiesCharges: 0,
    clubMembership: 0,
    legalCharges: 0
  });
  const [addingProperty, setAddingProperty] = useState(false);

  const handleAddProperty = async () => {
    setAddingProperty(true);
    try {
      const response = await propertyAPI.createProperty(newProperty);
      toast.success('Property added successfully');
      setShowAddProperty(false);
      // Refresh properties list
      window.location.reload();
    } catch (error) {
      toast.error('Failed to add property');
    } finally {
      setAddingProperty(false);
    }
  };
  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold text-gray-800 border-b pb-3">
        Property Selection
      </h3>

      {/* Project Filter */}
      <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded-lg">
        <div className="flex items-start space-x-3">
          <Filter className="w-5 h-5 text-blue-600 mt-0.5" />
          <div className="flex-1">
            <label className="block text-sm font-semibold text-blue-900 mb-2">
              Filter by Project (Optional)
            </label>
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="input-field"
            >
              <option value="">All Projects ({allProperties.length} properties)</option>
              {projectNames.map(project => (
                <option key={project} value={project}>
                  {project} ({allProperties.filter(p => p.projectName === project).length} properties)
                </option>
              ))}
            </select>
            <p className="text-xs text-blue-700 mt-1">
              Select a project to filter properties, or leave blank to see all available properties
            </p>
          </div>
        </div>
      </div>

      {/* Property Selection */}
      <div>
        <div className="flex justify-between items-center mb-2">
          <label className="block text-sm font-medium text-gray-700">
            Select Property <span className="text-red-500">*</span>
          </label>
          <button
            type="button"
            onClick={() => setShowAddProperty(true)}
            className="text-sm bg-primary-600 text-white px-3 py-1 rounded hover:bg-primary-700"
          >
            + Add New Property
          </button>
        </div>
        {properties.length === 0 ? (
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
            <p className="text-sm text-yellow-800">
              {selectedProject 
                ? `No available properties found in "${selectedProject}". Try selecting a different project or clear the filter.`
                : 'No properties available. Please contact admin to add properties.'}
            </p>
          </div>
        ) : (
          <>
            <select
              {...register('propertyId', { required: 'Please select a property' })}
              className="input-field"
            >
              <option value="">-- Select a property ({properties.length} available) --</option>
              {properties.map(property => (
                <option key={property.id} value={property.id}>
                  {property.projectName} - Tower {property.tower} - Floor {property.floor} - Unit {property.apartmentNo} ({property.facing}) - {property.saleableArea} sq.ft
                </option>
              ))}
            </select>
            {errors.propertyId && (
              <p className="text-red-500 text-sm mt-1">{errors.propertyId.message}</p>
            )}
          </>
        )}
      </div>

      {!selectedProperty && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
          <p className="text-sm text-yellow-800">
            ⚠️ Please select a property to see details and continue
          </p>
        </div>
      )}

      {selectedProperty && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-primary-50 to-blue-50 rounded-xl p-6 mt-6"
        >
          <h4 className="text-lg font-semibold text-gray-800 mb-4">Property Details</h4>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div className="bg-white rounded-lg p-4">
              <p className="text-sm text-gray-600">Project Name</p>
              <p className="font-semibold text-gray-800">{selectedProperty.projectName}</p>
            </div>
            
            <div className="bg-white rounded-lg p-4">
              <p className="text-sm text-gray-600">Tower / Block</p>
              <p className="font-semibold text-gray-800">
                {selectedProperty.tower} {selectedProperty.block && `/ ${selectedProperty.block}`}
              </p>
            </div>
            
            <div className="bg-white rounded-lg p-4">
              <p className="text-sm text-gray-600">Floor</p>
              <p className="font-semibold text-gray-800">{selectedProperty.floor}</p>
            </div>
            
            <div className="bg-white rounded-lg p-4">
              <p className="text-sm text-gray-600">Apartment No</p>
              <p className="font-semibold text-gray-800">{selectedProperty.apartmentNo}</p>
            </div>
            
            <div className="bg-white rounded-lg p-4">
              <p className="text-sm text-gray-600">Facing</p>
              <p className="font-semibold text-gray-800">{selectedProperty.facing}</p>
            </div>
            
            <div className="bg-white rounded-lg p-4">
              <p className="text-sm text-gray-600">Saleable Area</p>
              <p className="font-semibold text-gray-800">{selectedProperty.saleableArea} sq.ft</p>
            </div>
            
            <div className="bg-white rounded-lg p-4">
              <p className="text-sm text-gray-600">Carpet Area</p>
              <p className="font-semibold text-gray-800">{selectedProperty.carpetArea} sq.ft</p>
            </div>
            
            <div className="bg-white rounded-lg p-4">
              <p className="text-sm text-gray-600">Car Parking</p>
              <p className="font-semibold text-gray-800">{selectedProperty.carParkingCount}</p>
            </div>
            
            {selectedProperty.balconyArea && selectedProperty.balconyArea > 0 && (
              <div className="bg-white rounded-lg p-4">
                <p className="text-sm text-gray-600">Balcony Area</p>
                <p className="font-semibold text-gray-800">{selectedProperty.balconyArea} sq.ft</p>
              </div>
            )}
            
            {selectedProperty.utilityArea && selectedProperty.utilityArea > 0 && (
              <div className="bg-white rounded-lg p-4">
                <p className="text-sm text-gray-600">Utility Area</p>
                <p className="font-semibold text-gray-800">{selectedProperty.utilityArea} sq.ft</p>
              </div>
            )}
            
            {selectedProperty.commonArea && selectedProperty.commonArea > 0 && (
              <div className="bg-white rounded-lg p-4">
                <p className="text-sm text-gray-600">Common Area</p>
                <p className="font-semibold text-gray-800">{selectedProperty.commonArea} sq.ft</p>
              </div>
            )}
            
            <div className="bg-white rounded-lg p-4 md:col-span-2">
              <p className="text-sm text-gray-600">Base Price per SFT</p>
              <p className="text-xl font-bold text-primary-600">₹{parseFloat(selectedProperty.basePricePerSqft).toLocaleString('en-IN')}</p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Add Property Modal */}
      {showAddProperty && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Add New Property</h3>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Project Name *</label>
                <input
                  value={newProperty.projectName}
                  onChange={(e) => setNewProperty({...newProperty, projectName: e.target.value})}
                  className="input-field"
                  placeholder="Project name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tower *</label>
                <input
                  value={newProperty.tower}
                  onChange={(e) => setNewProperty({...newProperty, tower: e.target.value})}
                  className="input-field"
                  placeholder="Tower"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Block</label>
                <input
                  value={newProperty.block}
                  onChange={(e) => setNewProperty({...newProperty, block: e.target.value})}
                  className="input-field"
                  placeholder="Block"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Floor *</label>
                <input
                  value={newProperty.floor}
                  onChange={(e) => setNewProperty({...newProperty, floor: e.target.value})}
                  className="input-field"
                  placeholder="Floor"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Apartment No *</label>
                <input
                  value={newProperty.apartmentNo}
                  onChange={(e) => setNewProperty({...newProperty, apartmentNo: e.target.value})}
                  className="input-field"
                  placeholder="Apartment number"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Facing *</label>
                <select
                  value={newProperty.facing}
                  onChange={(e) => setNewProperty({...newProperty, facing: e.target.value})}
                  className="input-field"
                >
                  <option value="">Select facing</option>
                  <option value="North">North</option>
                  <option value="South">South</option>
                  <option value="East">East</option>
                  <option value="West">West</option>
                  <option value="North-East">North-East</option>
                  <option value="North-West">North-West</option>
                  <option value="South-East">South-East</option>
                  <option value="South-West">South-West</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Saleable Area (sq.ft) *</label>
                <input
                  type="number"
                  value={newProperty.saleableArea}
                  onChange={(e) => setNewProperty({...newProperty, saleableArea: e.target.value})}
                  className="input-field"
                  placeholder="Saleable area"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Carpet Area (sq.ft) *</label>
                <input
                  type="number"
                  value={newProperty.carpetArea}
                  onChange={(e) => setNewProperty({...newProperty, carpetArea: e.target.value})}
                  className="input-field"
                  placeholder="Carpet area"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Car Parking</label>
                <input
                  type="number"
                  value={newProperty.carParkingCount}
                  onChange={(e) => setNewProperty({...newProperty, carParkingCount: parseInt(e.target.value) || 0})}
                  className="input-field"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Base Price/SqFt *</label>
                <input
                  type="number"
                  value={newProperty.basePricePerSqft}
                  onChange={(e) => setNewProperty({...newProperty, basePricePerSqft: e.target.value})}
                  className="input-field"
                  placeholder="Price per sq.ft"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Floor Rise Charges/SqFt</label>
                <input
                  type="number"
                  value={newProperty.floorRiseChargesPerSqft}
                  onChange={(e) => setNewProperty({...newProperty, floorRiseChargesPerSqft: parseFloat(e.target.value) || 0})}
                  className="input-field"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Facing Charges/SqFt</label>
                <input
                  type="number"
                  value={newProperty.facingChargesPerSqft}
                  onChange={(e) => setNewProperty({...newProperty, facingChargesPerSqft: parseFloat(e.target.value) || 0})}
                  className="input-field"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Premium View Charges/SqFt</label>
                <input
                  type="number"
                  value={newProperty.premiumViewChargesPerSqft}
                  onChange={(e) => setNewProperty({...newProperty, premiumViewChargesPerSqft: parseFloat(e.target.value) || 0})}
                  className="input-field"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Amenities Charges</label>
                <input
                  type="number"
                  value={newProperty.amenitiesCharges}
                  onChange={(e) => setNewProperty({...newProperty, amenitiesCharges: parseFloat(e.target.value) || 0})}
                  className="input-field"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Club Membership</label>
                <input
                  type="number"
                  value={newProperty.clubMembership}
                  onChange={(e) => setNewProperty({...newProperty, clubMembership: parseFloat(e.target.value) || 0})}
                  className="input-field"
                  placeholder="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Legal Charges</label>
                <input
                  type="number"
                  value={newProperty.legalCharges}
                  onChange={(e) => setNewProperty({...newProperty, legalCharges: parseFloat(e.target.value) || 0})}
                  className="input-field"
                  placeholder="0"
                />
              </div>
            </div>
            
            <div className="flex space-x-3 mt-6">
              <button
                type="button"
                onClick={() => setShowAddProperty(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleAddProperty}
                disabled={addingProperty}
                className="btn-primary flex-1"
              >
                {addingProperty ? 'Adding...' : 'Add Property'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Continue in next message...
const PricingPaymentStep = ({ register, errors, watch, setValue, selectedProperty, channelPartners, staffMembers }) => {
  const totalSaleConsideration = watch('totalSaleConsideration');
  const bookingAmount = watch('bookingAmount');
  const financeMode = watch('financeMode');
  const basePricePerSqft = watch('basePricePerSqft');
  const floorRiseChargesPerSqft = watch('floorRiseChargesPerSqft');
  const facingChargesPerSqft = watch('facingChargesPerSqft');
  const premiumViewChargesPerSqft = watch('premiumViewChargesPerSqft');
  const amenitiesChargesPerSqft = watch('amenitiesChargesPerSqft');
  const clubMembershipPerSqft = watch('clubMembershipPerSqft');
  const legalChargesPerSqft = watch('legalChargesPerSqft');

  const recalculateTotal = () => {
    if (!selectedProperty) return;
    
    const saleableArea = parseFloat(selectedProperty.saleableArea);
    const basePrice = parseFloat(basePricePerSqft || 0) * saleableArea;
    const floorRiseTotal = parseFloat(watch('floorRiseCharges') || 0);
    const facingTotal = parseFloat(facingChargesPerSqft || 0) * saleableArea;
    const premiumViewTotal = parseFloat(premiumViewChargesPerSqft || 0) * saleableArea;
    const amenitiesTotal = parseFloat(amenitiesChargesPerSqft || 0) * saleableArea;
    const clubMembershipTotal = parseFloat(clubMembershipPerSqft || 0) * saleableArea;
    const legalTotal = parseFloat(legalChargesPerSqft || 0) * saleableArea;
    const additionalCharges = parseFloat(watch('additionalCharges') || 100000);
    
    // Set the calculated totals in hidden fields for form submission
    setValue('basePrice', basePrice);
    setValue('floorRiseCharges', floorRiseTotal);
    setValue('facingCharges', facingTotal);
    setValue('premiumViewCharges', premiumViewTotal);
    setValue('amenitiesCharges', amenitiesTotal);
    setValue('clubMembership', clubMembershipTotal);
    setValue('legalCharges', legalTotal);
    setValue('additionalCharges', additionalCharges);
    
    const total = basePrice + floorRiseTotal + facingTotal + premiumViewTotal + amenitiesTotal + clubMembershipTotal + legalTotal + additionalCharges;
    setValue('totalSaleConsideration', total);
  };

  React.useEffect(() => {
    recalculateTotal();
  }, [basePricePerSqft, watch('floorRiseCharges'), facingChargesPerSqft, premiumViewChargesPerSqft, amenitiesChargesPerSqft, clubMembershipPerSqft, legalChargesPerSqft, watch('additionalCharges'), selectedProperty]);

  const remainingAmount = totalSaleConsideration && bookingAmount 
    ? parseFloat(totalSaleConsideration) - parseFloat(bookingAmount || 0)
    : 0;

  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold text-gray-800 border-b pb-3">
        Pricing & Payment Details
      </h3>

      {selectedProperty && (
        <div className="bg-gradient-to-br from-green-50 to-teal-50 rounded-xl p-6">
          <h4 className="text-lg font-semibold text-gray-800 mb-4">Price Breakdown (Editable)</h4>
          
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              {/* Hidden fields for calculated totals */}
              <input type="hidden" {...register('basePrice')} />
              <input type="hidden" {...register('facingCharges')} />
              <input type="hidden" {...register('premiumViewCharges')} />
              <input type="hidden" {...register('amenitiesCharges')} />
              <input type="hidden" {...register('clubMembership')} />
              <input type="hidden" {...register('legalCharges')} />
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Base Price (₹/sq.ft) - Total: ₹{((parseFloat(watch('basePricePerSqft') || 0) * parseFloat(selectedProperty.saleableArea)).toLocaleString('en-IN'))}
                </label>
                <input
                  type="number"
                  step="0.01"
                  {...register('basePricePerSqft')}
                  className="input-field"
                  placeholder="Rate per sq.ft"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Floor Rise Charges (₹) - Total Amount
                </label>
                <input
                  type="number"
                  step="0.01"
                  {...register('floorRiseCharges')}
                  className="input-field"
                  placeholder="Total floor rise charges"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Facing Charges (₹/sq.ft) - Total: ₹{((parseFloat(facingChargesPerSqft || 0) * parseFloat(selectedProperty.saleableArea)).toLocaleString('en-IN'))}
                </label>
                <input
                  type="number"
                  step="0.01"
                  {...register('facingChargesPerSqft')}
                  className="input-field"
                  placeholder="Rate per sq.ft"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Premium View Charges (₹/sq.ft) - Total: ₹{((parseFloat(premiumViewChargesPerSqft || 0) * parseFloat(selectedProperty.saleableArea)).toLocaleString('en-IN'))}
                </label>
                <input
                  type="number"
                  step="0.01"
                  {...register('premiumViewChargesPerSqft')}
                  className="input-field"
                  placeholder="Rate per sq.ft"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amenities & Infrastructure (₹/sq.ft) - Total: ₹{((parseFloat(watch('amenitiesChargesPerSqft') || 0) * parseFloat(selectedProperty.saleableArea)).toLocaleString('en-IN'))}
                </label>
                <input
                  type="number"
                  step="0.01"
                  {...register('amenitiesChargesPerSqft')}
                  className="input-field"
                  placeholder="Rate per sq.ft"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Club Membership (₹/sq.ft) - Total: ₹{((parseFloat(watch('clubMembershipPerSqft') || 0) * parseFloat(selectedProperty.saleableArea)).toLocaleString('en-IN'))}
                </label>
                <input
                  type="number"
                  step="0.01"
                  {...register('clubMembershipPerSqft')}
                  className="input-field"
                  placeholder="Rate per sq.ft"
                />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Legal & Documentation Charges (₹/sq.ft) - Total: ₹{((parseFloat(watch('legalChargesPerSqft') || 0) * parseFloat(selectedProperty.saleableArea)).toLocaleString('en-IN'))}
                </label>
                <input
                  type="number"
                  step="0.01"
                  {...register('legalChargesPerSqft')}
                  className="input-field"
                  placeholder="Rate per sq.ft"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Additional Charges (₹) - Fixed: ₹1,00,000
                </label>
                <input
                  type="number"
                  step="0.01"
                  {...register('additionalCharges')}
                  className="input-field"
                  placeholder="100000"
                  defaultValue={100000}
                />
              </div>
            </div>
            
            <div className="border-t-2 border-gray-300 pt-3 flex justify-between items-center bg-white rounded-lg p-4">
              <span className="text-lg font-bold text-gray-800">Total Sale Consideration</span>
              <span className="text-2xl font-bold text-primary-600">
                ₹{parseFloat(totalSaleConsideration || 0).toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>
      )}

      <h4 className="text-lg font-semibold text-gray-800 mt-8">Payment Information</h4>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Booking Amount <span className="text-red-500">*</span>
          </label>
          <input
            type="number"
            step="0.01"
            {...register('bookingAmount', { 
              required: 'Booking amount is required',
              min: { value: 1, message: 'Amount must be greater than 0' },
              validate: value => {
                if (parseFloat(value) > parseFloat(totalSaleConsideration)) {
                  return 'Booking amount cannot exceed total sale consideration';
                }
                return true;
              }
            })}
            className="input-field"
            placeholder="Enter booking amount"
          />
          {errors.bookingAmount && (
            <p className="text-red-500 text-sm mt-1">{errors.bookingAmount.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Mode <span className="text-red-500">*</span>
          </label>
          <select {...register('paymentMode', { required: true })} className="input-field">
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
            {...register('transactionReference')}
            className="input-field"
            placeholder="Transaction/Cheque number"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Payment Due Date
          </label>
          <input
            type="date"
            {...register('dueDate')}
            className="input-field"
            min={new Date().toISOString().split('T')[0]}
          />
        </div>
      </div>

      {bookingAmount && totalSaleConsideration && remainingAmount > 0 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
          <p className="text-sm text-gray-700">
            <span className="font-semibold">Remaining Amount: </span>
            ₹{remainingAmount.toLocaleString('en-IN')}
          </p>
        </div>
      )}

      <h4 className="text-lg font-semibold text-gray-800 mt-8">Finance Details</h4>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Finance Mode <span className="text-red-500">*</span>
          </label>
          <select {...register('financeMode', { required: true })} className="input-field">
            <option value="own_funds">Own Funds</option>
            <option value="home_loan">Home Loan</option>
            <option value="both">Both</option>
          </select>
        </div>

        {(financeMode === 'home_loan' || financeMode === 'both') && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Preferred Bank
            </label>
            <input
              {...register('preferredBank')}
              className="input-field"
              placeholder="Bank name"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Purchase Purpose <span className="text-red-500">*</span>
          </label>
          <select {...register('purchasePurpose', { required: true })} className="input-field">
            <option value="own_use">Own Use</option>
            <option value="investment">Investment</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>

      <h4 className="text-lg font-semibold text-gray-800 mt-8">Source of Booking</h4>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Marketing Source
          </label>
          <select {...register('marketingSource')} className="input-field">
            <option value="">Select source</option>
            <option value="website">Website</option>
            <option value="social_media">Social Media</option>
            <option value="referral">Referral</option>
            <option value="advertisement">Advertisement</option>
            <option value="channel_partner">Channel Partner</option>
            <option value="direct_walk_in">Direct Walk-in</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Channel Partner
          </label>
          <select {...register('channelPartnerId')} className="input-field">
            <option value="">Select channel partner</option>
            {channelPartners.map(cp => (
              <option key={cp.id} value={cp.id}>
                {cp.fullName} {cp.reraId && `- ${cp.reraId}`}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Staff Member
          </label>
          <select {...register('staffId')} className="input-field">
            <option value="">Select staff member</option>
            {staffMembers.map(staff => (
              <option key={staff.id} value={staff.id}>
                {staff.fullName}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Referral Details
          </label>
          <textarea
            {...register('referralDetails')}
            className="input-field"
            rows="3"
            placeholder="Enter referral details if any"
          />
        </div>
      </div>
    </div>
  );
};

const LegalSignatureStep = ({ register, errors }) => {
  return (
    <div className="space-y-6">
      <h3 className="text-xl font-semibold text-gray-800 border-b pb-3">
        Legal & Compliance
      </h3>

      <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
        <p className="text-sm text-gray-700">
          Please read and accept all terms and conditions before proceeding.
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex items-start space-x-3">
          <input
            type="checkbox"
            {...register('termsAccepted', { required: 'You must accept terms and conditions' })}
            className="mt-1 w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
          />
          <label className="text-sm text-gray-700">
            I accept the <span className="text-primary-600 font-semibold cursor-pointer">Terms and Conditions</span> of the property booking and understand all the clauses mentioned therein. <span className="text-red-500">*</span>
          </label>
        </div>
        {errors.termsAccepted && (
          <p className="text-red-500 text-sm ml-8">{errors.termsAccepted.message}</p>
        )}

        <div className="flex items-start space-x-3">
          <input
            type="checkbox"
            {...register('gstAcknowledged', { required: 'GST acknowledgement is required' })}
            className="mt-1 w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
          />
          <label className="text-sm text-gray-700">
            I acknowledge that GST will be applicable as per government regulations and will be charged separately. <span className="text-red-500">*</span>
          </label>
        </div>
        {errors.gstAcknowledged && (
          <p className="text-red-500 text-sm ml-8">{errors.gstAcknowledged.message}</p>
        )}

        <div className="flex items-start space-x-3">
          <input
            type="checkbox"
            {...register('tdsAcknowledged', { required: 'TDS acknowledgement is required' })}
            className="mt-1 w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
          />
          <label className="text-sm text-gray-700">
            I acknowledge that TDS will be deducted as per Income Tax regulations. <span className="text-red-500">*</span>
          </label>
        </div>
        {errors.tdsAcknowledged && (
          <p className="text-red-500 text-sm ml-8">{errors.tdsAcknowledged.message}</p>
        )}

        <div className="flex items-start space-x-3">
          <input
            type="checkbox"
            {...register('cancellationPolicyAccepted', { required: 'Cancellation policy acceptance is required' })}
            className="mt-1 w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
          />
          <label className="text-sm text-gray-700">
            I have read and accept the <span className="text-primary-600 font-semibold cursor-pointer">Cancellation Policy</span>. <span className="text-red-500">*</span>
          </label>
        </div>
        {errors.cancellationPolicyAccepted && (
          <p className="text-red-500 text-sm ml-8">{errors.cancellationPolicyAccepted.message}</p>
        )}

        <div className="flex items-start space-x-3">
          <input
            type="checkbox"
            {...register('maintenanceChargesAcknowledged', { required: 'Maintenance charges acknowledgement is required' })}
            className="mt-1 w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
          />
          <label className="text-sm text-gray-700">
            I acknowledge and agree to pay maintenance charges and corpus fund as applicable. <span className="text-red-500">*</span>
          </label>
        </div>
        {errors.maintenanceChargesAcknowledged && (
          <p className="text-red-500 text-sm ml-8">{errors.maintenanceChargesAcknowledged.message}</p>
        )}
      </div>

      <h4 className="text-lg font-semibold text-gray-800 mt-8">Signature</h4>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Place of Signing <span className="text-red-500">*</span>
        </label>
        <input
          {...register('signaturePlace', { required: 'Place is required' })}
          className="input-field"
          placeholder="City"
        />
        {errors.signaturePlace && (
          <p className="text-red-500 text-sm mt-1">{errors.signaturePlace.message}</p>
        )}
      </div>

      <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
        <p className="text-gray-600 mb-2 font-semibold">Digital Signature</p>
        <p className="text-sm text-gray-500">
          By submitting this form, you agree that your submission constitutes your electronic signature.
        </p>
        <p className="text-xs text-gray-400 mt-2">
          Date: {new Date().toLocaleDateString('en-IN')}
        </p>
      </div>

      <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded">
        <p className="text-sm text-gray-700">
          <span className="font-semibold">Note:</span> All information provided will be verified. Please ensure accuracy before submission.
        </p>
      </div>
    </div>
  );
};

export default BookingForm;
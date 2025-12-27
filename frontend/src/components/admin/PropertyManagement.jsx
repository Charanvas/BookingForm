import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Filter, 
  Plus, 
  Edit, 
  Trash2, 
  Home,
  X
} from 'lucide-react';
import { propertyAPI } from '../../services/api';
import { useForm } from 'react-hook-form';
import LoadingSpinner from '../common/LoadingSpinner';
import toast from 'react-hot-toast';

const PropertyManagement = () => {
  const [properties, setProperties] = useState([]);
  const [filteredProperties, setFilteredProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editingProperty, setEditingProperty] = useState(null);

  useEffect(() => {
    fetchProperties();
  }, []);

  useEffect(() => {
    filterProperties();
  }, [searchTerm, statusFilter, properties]);

  const fetchProperties = async () => {
    try {
      const response = await propertyAPI.getAllProperties();
      setProperties(response.data.properties);
      setFilteredProperties(response.data.properties);
    } catch (error) {
      toast.error('Failed to fetch properties');
    } finally {
      setLoading(false);
    }
  };

  const filterProperties = () => {
    let filtered = [...properties];

    if (searchTerm) {
      filtered = filtered.filter(property =>
        property.projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.tower.toLowerCase().includes(searchTerm.toLowerCase()) ||
        property.apartmentNo.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(property => property.status === statusFilter);
    }

    setFilteredProperties(filtered);
  };

  const handleAddProperty = () => {
    setEditingProperty(null);
    setShowModal(true);
  };

  const handleEditProperty = (property) => {
    setEditingProperty(property);
    setShowModal(true);
  };

  const handleDeleteProperty = async (propertyId) => {
    if (!window.confirm('Are you sure you want to delete this property?')) return;

    try {
      await propertyAPI.deleteProperty(propertyId);
      toast.success('Property deleted successfully');
      fetchProperties();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to delete property');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      available: 'bg-green-100 text-green-800',
      booked: 'bg-yellow-100 text-yellow-800',
      sold: 'bg-blue-100 text-blue-800',
      blocked: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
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
            <h1 className="text-3xl font-bold text-gray-800">Property Management</h1>
            <p className="text-gray-600 mt-1">Manage all properties in the system</p>
          </div>
          <button
            onClick={handleAddProperty}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>Add Property</span>
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-md p-6">
            <p className="text-sm text-gray-600 mb-1">Total Properties</p>
            <p className="text-2xl font-bold text-gray-800">{properties.length}</p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <p className="text-sm text-gray-600 mb-1">Available</p>
            <p className="text-2xl font-bold text-green-600">
              {properties.filter(p => p.status === 'available').length}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <p className="text-sm text-gray-600 mb-1">Booked</p>
            <p className="text-2xl font-bold text-yellow-600">
              {properties.filter(p => p.status === 'booked').length}
            </p>
          </div>
          <div className="bg-white rounded-xl shadow-md p-6">
            <p className="text-sm text-gray-600 mb-1">Sold</p>
            <p className="text-2xl font-bold text-blue-600">
              {properties.filter(p => p.status === 'sold').length}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by project, tower, or apartment number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>

            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input-field pl-10"
              >
                <option value="all">All Status</option>
                <option value="available">Available</option>
                <option value="booked">Booked</option>
                <option value="sold">Sold</option>
                <option value="blocked">Blocked</option>
              </select>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Properties Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProperties.map((property, index) => (
          <motion.div
            key={property.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            className="card hover:shadow-2xl transition-shadow"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">
                  {property.projectName}
                </h3>
                <p className="text-sm text-gray-600">
                  {property.tower} - {property.apartmentNo}
                </p>
              </div>
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(property.status)}`}>
                {property.status.charAt(0).toUpperCase() + property.status.slice(1)}
              </span>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Floor:</span>
                <span className="font-medium text-gray-800">{property.floor}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Facing:</span>
                <span className="font-medium text-gray-800">{property.facing}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Area:</span>
                <span className="font-medium text-gray-800">{property.saleableArea} sq.ft</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Parking:</span>
                <span className="font-medium text-gray-800">{property.carParkingCount}</span>
              </div>
              <div className="flex justify-between text-sm border-t pt-2">
                <span className="text-gray-600">Base Price:</span>
                <span className="font-semibold text-primary-600">
                  ₹{parseFloat(property.basePricePerSqft).toLocaleString('en-IN')}/sq.ft
                </span>
              </div>
            </div>

            <div className="flex space-x-2">
              <button
                onClick={() => handleEditProperty(property)}
                className="flex-1 btn-secondary flex items-center justify-center space-x-2"
              >
                <Edit className="w-4 h-4" />
                <span>Edit</span>
              </button>
              <button
                onClick={() => handleDeleteProperty(property.id)}
                className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center space-x-2"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {filteredProperties.length === 0 && (
        <div className="text-center py-12">
          <Home className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">No properties found</p>
        </div>
      )}

      {/* Property Form Modal */}
      <PropertyFormModal
        show={showModal}
        onClose={() => setShowModal(false)}
        property={editingProperty}
        onSuccess={fetchProperties}
      />
    </div>
  );
};

// Property Form Modal Component
const PropertyFormModal = ({ show, onClose, property, onSuccess }) => {
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (property) {
      reset({
        ...property,
        // Convert null to empty string for optional fields
        block: property.block || '',
        balconyArea: property.balconyArea || '',
        utilityArea: property.utilityArea || '',
        commonArea: property.commonArea || '',
      });
    } else {
      reset({
        projectName: '',
        tower: '',
        block: '',
        floor: '',
        apartmentNo: '',
        facing: 'North',
        saleableArea: '',
        carpetArea: '',
        balconyArea: '',
        utilityArea: '',
        commonArea: '',
        carParkingCount: 0,
        basePricePerSqft: '',
        floorRiseCharges: 0,
        facingCharges: 0,
        premiumViewCharges: 0,
        amenitiesCharges: 0,
        clubMembership: 0,
        legalCharges: 0,
        status: 'available',
      });
    }
  }, [property, reset, show]);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      // Process data: convert empty strings to null for optional numeric fields
      const processedData = {
        ...data,
        // Optional string fields
        block: data.block?.trim() || null,
        
        // Required numeric fields (ensure they're numbers)
        saleableArea: parseFloat(data.saleableArea),
        carpetArea: parseFloat(data.carpetArea),
        basePricePerSqft: parseFloat(data.basePricePerSqft),
        
        // Optional numeric fields (null if empty)
        balconyArea: data.balconyArea ? parseFloat(data.balconyArea) : null,
        utilityArea: data.utilityArea ? parseFloat(data.utilityArea) : null,
        commonArea: data.commonArea ? parseFloat(data.commonArea) : null,
        
        // Default to 0 if empty
        carParkingCount: parseInt(data.carParkingCount) || 0,
        floorRiseCharges: parseFloat(data.floorRiseCharges) || 0,
        facingCharges: parseFloat(data.facingCharges) || 0,
        premiumViewCharges: parseFloat(data.premiumViewCharges) || 0,
        amenitiesCharges: parseFloat(data.amenitiesCharges) || 0,
        clubMembership: parseFloat(data.clubMembership) || 0,
        legalCharges: parseFloat(data.legalCharges) || 0,
      };

      console.log('Submitting property data:', processedData);

      if (property) {
        await propertyAPI.updateProperty(property.id, processedData);
        toast.success('Property updated successfully');
      } else {
        await propertyAPI.createProperty(processedData);
        toast.success('Property created successfully');
      }
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Property save error:', error);
      const errorMessage = error.response?.data?.details || 
                          error.response?.data?.error || 
                          'Operation failed';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center z-10">
            <h2 className="text-2xl font-bold text-gray-800">
              {property ? 'Edit Property' : 'Add New Property'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-6 h-6 text-gray-600" />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Basic Information</h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Project Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    {...register('projectName', { required: 'Project name is required' })}
                    className="input-field"
                    placeholder="e.g., Prestige Park View"
                  />
                  {errors.projectName && (
                    <p className="text-red-500 text-sm mt-1">{errors.projectName.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tower <span className="text-red-500">*</span>
                  </label>
                  <input
                    {...register('tower', { required: 'Tower is required' })}
                    className="input-field"
                    placeholder="e.g., A or Tower 1"
                  />
                  {errors.tower && (
                    <p className="text-red-500 text-sm mt-1">{errors.tower.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Block (Optional)
                  </label>
                  <input
                    {...register('block')}
                    className="input-field"
                    placeholder="e.g., B1"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Floor <span className="text-red-500">*</span>
                  </label>
                  <input
                    {...register('floor', { required: 'Floor is required' })}
                    className="input-field"
                    placeholder="e.g., 5 or Ground"
                  />
                  {errors.floor && (
                    <p className="text-red-500 text-sm mt-1">{errors.floor.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Apartment No <span className="text-red-500">*</span>
                  </label>
                  <input
                    {...register('apartmentNo', { required: 'Apartment number is required' })}
                    className="input-field"
                    placeholder="e.g., 501"
                  />
                  {errors.apartmentNo && (
                    <p className="text-red-500 text-sm mt-1">{errors.apartmentNo.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Facing <span className="text-red-500">*</span>
                  </label>
                  <select {...register('facing', { required: true })} className="input-field">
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
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Area Details (sq.ft)</h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Saleable Area <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('saleableArea', { 
                      required: 'Saleable area is required',
                      min: { value: 1, message: 'Must be greater than 0' }
                    })}
                    className="input-field"
                    placeholder="1200"
                  />
                  {errors.saleableArea && (
                    <p className="text-red-500 text-sm mt-1">{errors.saleableArea.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Carpet Area <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('carpetArea', { 
                      required: 'Carpet area is required',
                      min: { value: 1, message: 'Must be greater than 0' }
                    })}
                    className="input-field"
                    placeholder="1000"
                  />
                  {errors.carpetArea && (
                    <p className="text-red-500 text-sm mt-1">{errors.carpetArea.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Balcony Area (Optional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('balconyArea')}
                    className="input-field"
                    placeholder="50"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Utility Area (Optional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('utilityArea')}
                    className="input-field"
                    placeholder="20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Common Area (Optional)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('commonArea')}
                    className="input-field"
                    placeholder="100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Car Parking Count
                  </label>
                  <input
                    type="number"
                    {...register('carParkingCount')}
                    className="input-field"
                    placeholder="2"
                    defaultValue={0}
                  />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Pricing (₹)</h3>
              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Base Price per SFT <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('basePricePerSqft', { 
                      required: 'Base price is required',
                      min: { value: 1, message: 'Must be greater than 0' }
                    })}
                    className="input-field"
                    placeholder="5000"
                  />
                  {errors.basePricePerSqft && (
                    <p className="text-red-500 text-sm mt-1">{errors.basePricePerSqft.message}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Floor Rise Charges
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('floorRiseCharges')}
                    className="input-field"
                    placeholder="50000"
                    defaultValue={0}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Facing Charges
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('facingCharges')}
                    className="input-field"
                    placeholder="25000"
                    defaultValue={0}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Premium View Charges
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('premiumViewCharges')}
                    className="input-field"
                    placeholder="100000"
                    defaultValue={0}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Amenities Charges
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('amenitiesCharges')}
                    className="input-field"
                    placeholder="75000"
                    defaultValue={0}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Club Membership
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('clubMembership')}
                    className="input-field"
                    placeholder="50000"
                    defaultValue={0}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Legal Charges
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    {...register('legalCharges')}
                    className="input-field"
                    placeholder="25000"
                    defaultValue={0}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <select {...register('status')} className="input-field">
                    <option value="available">Available</option>
                    <option value="booked">Booked</option>
                    <option value="sold">Sold</option>
                    <option value="blocked">Blocked</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-6 border-t">
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary"
              >
                {loading ? 'Saving...' : property ? 'Update Property' : 'Create Property'}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default PropertyManagement;